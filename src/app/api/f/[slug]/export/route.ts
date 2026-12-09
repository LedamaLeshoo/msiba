import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    // 1. Fetch funeral details
    const { rows: funeralRows } = await pool.query(
      'select id, deceased_name, account_ref from funerals where slug = $1',
      [slug]
    );
    
    if (!funeralRows[0]) {
      return new NextResponse('Funeral not found', { status: 404 });
    }
    
    const funeral = funeralRows[0];

    // 2. Fetch contributions
    const { rows: contributions } = await pool.query(
      'select contributor_name, amount, source, is_pledge, created_at from contributions where funeral_id = $1 order by created_at asc',
      [funeral.id]
    );

    // 3. Fetch expenses
    const { rows: expenses } = await pool.query(
      'select category, description, amount, created_at from expenses where funeral_id = $1 order by created_at asc',
      [funeral.id]
    );

    // 4. Build the CSV string safely
    let csv = `Msiba Financial Ledger\n`;
    csv += `In Memory of: "${funeral.deceased_name}"\n`;
    csv += `Account Ref: ${funeral.account_ref}\n`;
    csv += `Exported On: ${new Date().toLocaleString('en-KE')}\n\n`;

    csv += `CONTRIBUTIONS & PLEDGES\n`;
    csv += `Date,Contributor Name,Amount (KES),Type,Source\n`;
    
    contributions.forEach(c => {
      const date = new Date(c.created_at).toLocaleDateString('en-KE');
      const type = c.is_pledge ? 'Pledge' : 'Paid';
      // Wrap names in quotes to handle commas in names
      csv += `"${date}","${c.contributor_name.replace(/"/g, '""')}",${c.amount},"${type}","${c.source}"\n`;
    });

    csv += `\nEXPENSES\n`;
    csv += `Date,Category,Description,Amount (KES)\n`;
    
    expenses.forEach(e => {
      const date = new Date(e.created_at).toLocaleDateString('en-KE');
      csv += `"${date}","${e.category}","${e.description.replace(/"/g, '""')}",${e.amount}\n`;
    });

    // 5. Return as a downloadable file using Blob
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    
    return new NextResponse(blob, {
      status: 200,
      headers: {
        'Content-Disposition': `attachment; filename="msiba-ledger-${slug}.csv"`,
      },
    });

  } catch (error) {
    console.error('CSV Export Error:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}