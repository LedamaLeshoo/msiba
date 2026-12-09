'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { customAlphabet } from 'nanoid';
import pool from '@/lib/db';

// Generates a 4-character code like "7F3A"
const generateRef = customAlphabet('1234567890ABCDEF', 4);
const generatePin = customAlphabet('1234567890', 4);

export async function createFuneral(formData: FormData) {
  const name = formData.get('name') as string;
  const targetStr = formData.get('target') as string;
  
  if (!name || name.trim() === '') return;

  const target = targetStr ? Number(targetStr) : null;
  
  // Create a URL-friendly slug: e.g. "mwalimu-joseph-otieno-x8f2"
  const randomSuffix = Math.random().toString(36).substring(2, 6);
  const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const slug = `${baseSlug}-${randomSuffix}`;
  
  // Create the M-Pesa account reference
  const accountRef = `MSIBA-${generateRef()}`;

  const managePin = generatePin();
  
  // Insert into DB
  const { rows } = await pool.query(
    'insert into funerals (deceased_name, slug, account_ref, target_amount, manage_pin) values ($1, $2, $3, $4, $5) returning slug',
    [name.trim(), slug, accountRef, target, managePin]
  );

  const newSlug = rows[0].slug;

  // Refresh the homepage data and redirect to the new dashboard
  revalidatePath('/');
  redirect(`/f/${newSlug}/manage`);
}