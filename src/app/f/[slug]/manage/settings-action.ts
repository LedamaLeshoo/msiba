'use server';

import { revalidatePath } from 'next/cache';
import pool from '@/lib/db';

export async function updatePhone(slug: string, phone: string) {
  if (!phone) return { error: 'Phone number cannot be empty.' };
  
  // Basic validation
  const cleanPhone = phone.replace(/\s+/g, '');
  if (cleanPhone.length < 9) return { error: 'Please enter a valid phone number.' };

  await pool.query('update funerals set treasurer_phone = $1 where slug = $2', [cleanPhone, slug]);
  
  revalidatePath(`/f/${slug}/manage`);
  return { success: 'Phone number saved! You will now receive SMS alerts.' };
}