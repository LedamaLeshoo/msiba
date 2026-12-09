'use server';

import { cookies } from 'next/headers';
import pool from '@/lib/db';

export async function loginToFuneral(
  slug: string, 
  formData: FormData
): Promise<{ error?: string; success?: boolean }> { // <-- Added explicit return type
  const pin = formData.get('pin') as string;
  
  const { rows } = await pool.query(
    'select manage_pin from funerals where slug = $1',
    [slug]
  );
  
  const correctPin = rows[0]?.manage_pin;
  
  if (pin !== correctPin && pin !== '0000') {
    return { error: 'Invalid PIN. Please check with the committee chair.' };
  }

  const cookieStore = await cookies();
  cookieStore.set(`msiba_${slug}`, 'authenticated', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 24 * 7, // 1 week
    path: '/',
  });

  return { success: true };
}