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
  const userPin = formData.get('pin') as string; // <-- Capturing the user's PIN
  
  if (!name || name.trim() === '') return;

  const target = targetStr ? Number(targetStr) : null;
  
  // Use the user's PIN if valid, otherwise generate a random one
  const managePin = (userPin && userPin.length === 4) ? userPin : generatePin();
  
  // Create a URL-friendly slug
  const randomSuffix = Math.random().toString(36).substring(2, 6);
  const baseSlug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const slug = `${baseSlug}-${randomSuffix}`;
  
  const accountRef = `MSIBA-${generateRef()}`;

  // Insert the new funeral into the database
  const { rows } = await pool.query(
    'insert into funerals (deceased_name, slug, account_ref, target_amount, manage_pin) values ($1, $2, $3, $4, $5) returning slug',
    [name.trim(), slug, accountRef, target, managePin]
  );

  const newSlug = rows[0].slug;

  // AUTO-LOGIN: Set the authentication cookie so they bypass the login screen immediately
  const cookieStore = await cookies();
  cookieStore.set(`msiba_${newSlug}`, 'authenticated', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // 1 week
    path: '/',
  });

  revalidatePath('/');
  redirect(`/f/${newSlug}/manage`);
}