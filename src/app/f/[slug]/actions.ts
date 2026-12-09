'use server';

import { revalidatePath } from 'next/cache';
import pool from '@/lib/db';
import cloudinary from '@/lib/cloudinary';
import { z } from 'zod';
import IntaSend from 'intasend-node';
import { sendSms } from '@/lib/sms';
import OpenAI from 'openai';

import OpenAI from 'openai';

// Initialize the AI client, prioritizing OpenRouter for free DeepSeek
let aiClient: OpenAI | null = null;
let aiModel = '';

if (process.env.OPENROUTER_API_KEY) {
  console.log('Using OpenRouter for AI');
  aiClient = new OpenAI({
    baseURL: process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1',
    apiKey: process.env.OPENROUTER_API_KEY,
  });
  aiModel = process.env.OPENROUTER_MODEL || 'deepseek/deepseek-v4-flash:free';
} else if (process.env.OPENAI_API_KEY) {
  console.log('Using OpenAI for AI');
  aiClient = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
  aiModel = 'gpt-4o-mini';
} else {
  console.log('No AI API key found. Using fallback template.');
}

export async function generateObituary(slug: string, formData: FormData) {
  const birthYear = formData.get('birth_year') as string;
  const profession = formData.get('profession') as string;
  const family = formData.get('family') as string;
  const hobbies = formData.get('hobbies') as string;

  if (!profession || !family) return { error: 'Please fill in the key details.' };

  const prompt = `Write a dignified, 3-paragraph obituary for a Kenyan funeral.
  Name: ${slug.replace(/-/g, ' ')}
  Birth Year: ${birthYear}
  Profession: ${profession}
  Family: ${family}
  Hobbies/Character: ${hobbies}
  Make it respectful, celebratory, and culturally appropriate for a Kenyan audience.`;

  let generatedText = '';

  try {
    if (aiClient) {
      const response = await aiClient.chat.completions.create({
        model: aiModel,
        messages: [{ role: 'user', content: prompt }],
      });
      generatedText = response.choices[0].message.content || '';
    } else {
      // Fallback template if no API key is provided
      generatedText = `The family of the late ${slug.replace(/-/g, ' ')} announces the passing on of their beloved. Born in ${birthYear}, they dedicated their life to their work as a ${profession}. They were a pillar of strength to their family (${family}).\n\nThey will be remembered for their love of ${hobbies}. The family appreciates the overwhelming support received during this difficult time.`;
    }

    await pool.query(
      'update funerals set biography = $1 where slug = $2',
      [generatedText, slug]
    );

    revalidatePath(`/f/${slug}/manage/obituary`);
    return { success: 'Obituary generated successfully!' };
  } catch (error: any) {
    console.error('--- OBITUARY ERROR DETAILS ---');
    console.error(error);
    
    const errorMessage = error.message || error.detail || 'Unknown error occurred.';
    return { error: `Error: ${errorMessage}` };
  }
}

// --- INTASEND SETUP ---
// The third argument is the 'test' mode boolean. 
// If you are using Sandbox keys, this MUST be true. If Live keys, false.
const intasend = new IntaSend(
  process.env.INTASEND_PUBLISHABLE_KEY!,
  process.env.INTASEND_SECRET_KEY!,
  true 
);

// --- ZOD SCHEMAS ---
const contributionSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
  is_pledge: z.boolean(),
});

const expenseSchema = z.object({
  category: z.string().min(1, 'Please select a category'),
  description: z.string().min(3, 'Description is too short'),
  amount: z.coerce.number().positive('Amount must be greater than 0'),
});

const memorySchema = z.object({
  author_name: z.string().min(2, 'Name is required'),
  tribute_text: z.string().min(3, 'Tribute cannot be empty'),
});

// --- FINANCIAL ACTIONS ---

export async function addContribution(slug: string, formData: FormData) {
  const parsed = contributionSchema.safeParse({
    name: formData.get('name'),
    amount: formData.get('amount'),
    is_pledge: formData.get('is_pledge') === 'on',
  });

  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { name, amount, is_pledge } = parsed.data;

  const { rows } = await pool.query('select id, deceased_name, treasurer_phone from funerals where slug = $1', [slug]);
  if (!rows[0]) return { error: 'Funeral not found' };

  const { rows: insertRows } = await pool.query(
    'insert into contributions (funeral_id, contributor_name, amount, source, is_pledge) values ($1, $2, $3, $4, $5) returning id',
    [rows[0].id, name, amount, 'manual', is_pledge]
  );

  // Send SMS to Treasurer
  if (rows[0].treasurer_phone && !is_pledge) {
    const msg = `Msiba Alert: ${name} added KES ${amount.toLocaleString('en-KE')} to ${rows[0].deceased_name}'s fund.`;
    await sendSms(rows[0].treasurer_phone, msg);
  }

  revalidatePath(`/f/${slug}`);
  revalidatePath(`/f/${slug}/manage`);
  return { 
    success: is_pledge ? 'Pledge recorded!' : 'Contribution added successfully!', 
    id: insertRows[0].id 
  };
}

export async function makePublicPledge(slug: string, formData: FormData) {
  const name = formData.get('name') as string;
  const amountStr = formData.get('amount') as string;
  const amount = Number(amountStr);

  if (!name || name.trim() === '' || isNaN(amount) || amount <= 0) {
    return { error: 'Please enter a valid name and amount.' };
  }

  const { rows } = await pool.query('select id, deceased_name from funerals where slug = $1', [slug]);
  if (!rows[0]) return { error: 'Funeral not found' };

  const { rows: insertRows } = await pool.query(
    'insert into contributions (funeral_id, contributor_name, amount, source, is_pledge) values ($1, $2, $3, $4, $5) returning id',
    [rows[0].id, name.trim(), amount, 'public_pledge', true]
  );

  revalidatePath(`/f/${slug}`);
  revalidatePath(`/f/${slug}/manage`);
  return { success: 'Thank you! Your pledge has been recorded.', id: insertRows[0].id };
}

export async function fulfillPledge(slug: string, contributionId: string) {
  await pool.query(
    'update contributions set is_pledge = false, source = $1 where id = $2',
    ['fulfilled', contributionId]
  );
  
  revalidatePath(`/f/${slug}`);
  revalidatePath(`/f/${slug}/manage`);
  return { success: 'Pledge marked as paid!' };
}

export async function addExpense(slug: string, formData: FormData) {
  const parsed = expenseSchema.safeParse({
    category: formData.get('category'),
    description: formData.get('description'),
    amount: formData.get('amount'),
  });

  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { category, description, amount } = parsed.data;
  const receiptFile = formData.get('receipt') as File | null;

  const { rows } = await pool.query('select id from funerals where slug = $1', [slug]);
  if (!rows[0]) return { error: 'Funeral not found' };
  const funeralId = rows[0].id;

  let receiptUrl = null;

  if (receiptFile && receiptFile.size > 0) {
    try {
      const arrayBuffer = await receiptFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const uploadResult = await new Promise<any>((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: 'msiba_receipts' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        ).end(buffer);
      });
      receiptUrl = uploadResult.secure_url;
    } catch (error) {
      console.error("Cloudinary error:", error);
      return { error: 'Failed to upload receipt.' };
    }
  }

  await pool.query(
    'insert into expenses (funeral_id, category, description, amount, receipt_url) values ($1, $2, $3, $4, $5)',
    [funeralId, category, description, amount, receiptUrl]
  );

  revalidatePath(`/f/${slug}`);
  revalidatePath(`/f/${slug}/manage`);
  return { success: 'Expense logged successfully!' };
}

// --- COMMUNITY ACTIONS ---

export async function addComment(slug: string, formData: FormData) {
  const authorName = formData.get('author_name') as string;
  const message = formData.get('message') as string;

  if (!authorName || !message) return { error: 'Name and message are required.' };

  const { rows } = await pool.query('select id from funerals where slug = $1', [slug]);
  if (!rows[0]) return { error: 'Funeral not found' };

  await pool.query(
    'insert into comments (funeral_id, author_name, message) values ($1, $2, $3)',
    [rows[0].id, authorName.trim(), message.trim()]
  );

  revalidatePath(`/f/${slug}/manage/chat`);
  return { success: true };
}

export async function addMemory(slug: string, formData: FormData) {
  const parsed = memorySchema.safeParse({
    author_name: formData.get('author_name'),
    tribute_text: formData.get('tribute_text'),
  });

  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const { author_name, tribute_text } = parsed.data;
  const imageFile = formData.get('image') as File | null;

  const { rows } = await pool.query('select id from funerals where slug = $1', [slug]);
  if (!rows[0]) return { error: 'Funeral not found' };
  const funeralId = rows[0].id;

  let imageUrl = null;

  if (imageFile && imageFile.size > 0) {
    try {
      const arrayBuffer = await imageFile.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      const uploadResult = await new Promise<any>((resolve, reject) => {
        cloudinary.uploader.upload_stream(
          { folder: 'msiba_memories' },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          }
        ).end(buffer);
      });
      imageUrl = uploadResult.secure_url;
    } catch (error) {
      console.error("Cloudinary error:", error);
      return { error: 'Failed to upload image.' };
    }
  }

  await pool.query(
    'insert into memories (funeral_id, author_name, tribute_text, image_url) values ($1, $2, $3, $4)',
    [funeralId, author_name, tribute_text, imageUrl]
  );

  revalidatePath(`/f/${slug}/manage/memories`);
  return { success: 'Memory added successfully!' };
}

// --- INTASEND STK PUSH PAYMENT ACTION ---

export async function createPaymentSession(slug: string, formData: FormData) {
  const name = formData.get('name') as string;
  const amountStr = formData.get('amount') as string;
  const email = formData.get('email') as string || 'contributor@msiba.com';
  
  // 1. Force amount to be a whole number (no decimals)
  const amount = Math.round(Number(amountStr));

  if (!name || isNaN(amount) || amount <= 0) {
    return { error: 'Please enter a valid name and amount.' };
  }

  const { rows } = await pool.query('select id, deceased_name from funerals where slug = $1', [slug]);
  if (!rows[0]) return { error: 'Funeral not found' };

  try {
    const collection = intasend.collection();
    
    // 2. Keep the api_ref very short (max 30 characters)
    // We take the first 8 characters of the UUID and add a timestamp
    const shortId = rows[0].id.substring(0, 8);
    const shortRef = `MS-${shortId}-${Date.now()}`;

    const response = await collection.charge({
      first_name: name.split(' ')[0] || 'Contributor',
      last_name: name.split(' ').slice(1).join(' ') || 'Family',
      email: email,
      host: 'http://localhost:3000', // Change this to your Vercel URL when deployed
      amount: amount,
      currency: 'KES',
      api_ref: shortRef,
    });

    return { success: true, url: response.url };
  } catch (error: any) {
    // 3. This will now print the EXACT reason IntaSend rejected it in your terminal
    console.error('--- INTASEND ERROR DETAILS ---');
    if (error.response && error.response.data) {
      console.error(JSON.stringify(error.response.data, null, 2));
    } else {
      console.error(error.message || error);
    }
    return { error: 'Failed to initialize payment. Please try again.' };
  }
}