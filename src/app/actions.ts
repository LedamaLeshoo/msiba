'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { customAlphabet } from 'nanoid';
import { cookies } from 'next/headers';
import pool from '@/lib/db';

const generateRef = customAlphabet('1234567890ABCDEF', 4);
const generatePin = customAlphabet('1234567890', 4);

export async function createFuneral(formData: FormData) {
  const name = formData.get('name') as string;
  const targetStr = formData.get('target') as string;
  
  if (!name || name.trim() === '') return;

  const target = targetStr ? Number(targetStr) : null;
  
  // Create a URL-friendly slug
  const randomSuffix = Math.random().toString(36).substring(2, 6);
  const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const slug = `${baseSlug}-${randomSuffix}`;
  
  const accountRef = `MSIBA-${generateRef()}`;
  const managePin = generatePin();

  // Insert the new funeral into the database
  const { rows } = await pool.query(
    'insert into funerals (deceased_name, slug, account_ref, target_amount, manage_pin) values ($1, $2, $3, $4, $5) returning slug',
    [name.trim(), slug, accountRef, target, managePin]
  );

  const newSlug = rows[0].slug;

  // AUTO-LOGIN: Set the authentication cookie
  const cookieStore = await cookies();
  cookieStore.set(`msiba_${newSlug}`, 'authenticated', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // 1 week
    path: '/',
  });

  // Refresh the homepage to show the new ledger in the list (if you had one)
  revalidatePath('/');
  
  // Redirect straight to the dashboard
  redirect(`/f/${newSlug}/manage`);
}