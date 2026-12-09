
import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { revalidatePath } from 'next/cache';
import { sendSms } from '@/lib/sms';

export async function POST(req: Request) {
  try {
    // 1. Read the JSON data sent by Safaricom
    const body = await req.json();
    console.log('Received M-Pesa Webhook:', body);

    // Safaricom sends data in this format:
    // BillRefNumber: "MSIBA-7F3A" (This is the account reference)
    // TransID: "QGH7X8Y9Z1" (The M-Pesa receipt number)
    // TransAmount: "1000.00"
    // FirstName: "John"
    
    const { BillRefNumber, TransID, TransAmount, FirstName, LastName } = body;

    if (!BillRefNumber || !TransID || !TransAmount) {
      return NextResponse.json({ error: 'Missing required M-Pesa fields' }, { status: 400 });
    }

    // 2. Find the funeral using the Account Reference
    const { rows: funeralRows } = await pool.query(
      'select id, slug, deceased_name, treasurer_phone from funerals where account_ref = $1',
      [BillRefNumber]
    );

    const funeral = funeralRows[0];

    // If they typed the wrong account reference, we can't match it
    if (!funeral) {
      console.error(`No funeral found for Account Ref: ${BillRefNumber}`);
      return NextResponse.json({ message: 'Account reference not found' }, { status: 404 });
    }

    // 3. Insert the contribution into the database
    const contributorName = `${FirstName || ''} ${LastName || ''}`.trim() || 'M-Pesa User';
    
    await pool.query(
      `insert into contributions 
       (funeral_id, contributor_name, amount, source, mpesa_receipt) 
       values ($1, $2, $3, $4, $5)`,
      [funeral.id, contributorName, Number(TransAmount), 'daraja', TransID]
    );

    // Send SMS notification
    if (funeral.treasurer_phone) {
      const msg = `M-PESA RECEIVED: KES ${TransAmount} from ${contributorName} for ${funeral.deceased_name}. Receipt: ${TransID}`;
      await sendSms(funeral.treasurer_phone, msg);
    }

    console.log(`Successfully recorded KES ${TransAmount} for ${BillRefNumber}`);

    // 4. Instantly update the dashboard and public page
    revalidatePath(`/f/${funeral.slug}`);
    revalidatePath(`/f/${funeral.slug}/manage`);

    // Safaricom expects this specific response to know we received it
    return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' }, { status: 200 });

  } catch (error) {
    console.error('Webhook Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
