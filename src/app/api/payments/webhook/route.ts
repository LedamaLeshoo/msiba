import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { sendSms } from '@/lib/sms';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    console.log('IntaSend Webhook:', body);

    // IntaSend sends the state and the invoice details
    if (body.state === 'COMPLETE' && body.provider === 'CARD' || body.provider === 'M-PESA') {
      const apiRef = body.api_ref; // This is the unique reference we sent
      const amount = body.value;
      const providerRef = body.provider_ref; // M-Pesa receipt or Card txn ID
      const method = body.provider;

      // 1. Extract the funeral ID from the api_ref (e.g., MSIBA-<uuid>-<timestamp>)
      const funeralId = apiRef.split('-')[1];

      // 2. Find the funeral to get the slug and treasurer's phone
      const { rows: funeralRows } = await pool.query(
        'select id, slug, deceased_name, treasurer_phone from funerals where id = $1',
        [funeralId]
      );

      if (!funeralRows[0]) return NextResponse.json({ error: 'Funeral not found' }, { status: 404 });
      const funeral = funeralRows[0];

      // 3. Insert the contribution
      await pool.query(
        'insert into contributions (funeral_id, contributor_name, amount, source, is_pledge, payment_method, gateway_reference) values ($1, $2, $3, $4, $5, $6, $7)',
        [funeral.id, 'Online Contributor', amount, 'gateway', false, method, providerRef]
      );

      // 4. Send SMS Alert to Treasurer
      if (funeral.treasurer_phone) {
        const msg = `MSIBA ALERT: KES ${amount} received via ${method} for ${funeral.deceased_name}. Ref: ${providerRef}`;
        await sendSms(funeral.treasurer_phone, msg);
      }

      // 5. Update the UI
      revalidatePath(`/f/${funeral.slug}`);
      revalidatePath(`/f/${funeral.slug}/manage`);
      
      return NextResponse.json({ status: 'success' });
    }

    return NextResponse.json({ status: 'ignored' });
  } catch (error) {
    console.error('Webhook Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}