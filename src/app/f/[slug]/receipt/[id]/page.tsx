export const instant = false;
export const dynamic = 'force-dynamic';

import { notFound } from 'next/navigation';
import Link from 'next/link';
import pool from '@/lib/db';
import PrintReceiptButton from './PrintReceiptButton';

async function getReceiptData(slug: string, id: string) {
  const { rows } = await pool.query(
    `select 
       c.id, c.contributor_name, c.amount, c.source, c.created_at, c.is_pledge,
       f.deceased_name, f.account_ref
     from contributions c
     join funerals f on f.id = c.funeral_id
     where f.slug = $1 and c.id = $2`,
    [slug, id]
  );
  return rows[0] ?? null;
}

export default async function ReceiptPage({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  const { slug, id } = await params;
  const data = await getReceiptData(slug, id);
  
  if (!data) notFound();

  const date = new Date(data.created_at).toLocaleDateString('en-KE', {
    day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
  });

  return (
    <main className="min-h-screen bg-neutral-100 py-10 px-5 print:bg-white print:py-0 print:px-0">
      <div className="mx-auto max-w-md bg-white p-8 shadow-sm print:shadow-none border border-neutral-200 print:border-none">
        
        {/* Header */}
        <div className="text-center border-b border-neutral-200 pb-6">
          <h1 className="text-2xl font-serif font-bold text-black">Msiba</h1>
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-500 mt-1">Official Receipt</p>
        </div>

        {/* Details */}
        <div className="mt-6 space-y-4">
          <div>
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Received From</p>
            <p className="text-lg font-medium text-black">{data.contributor_name}</p>
          </div>
          
          <div>
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">In Memory Of</p>
            <p className="text-base text-neutral-800">{data.deceased_name}</p>
          </div>

          <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4 text-center my-6">
            <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1">Amount</p>
            <p className="text-4xl font-mono font-bold text-black">
              KES {Number(data.amount).toLocaleString('en-KE')}
            </p>
            {data.is_pledge && (
              <p className="mt-2 text-xs font-bold text-amber-600 uppercase tracking-widest bg-amber-100 inline-block px-2 py-1 rounded">
                Pledge (Not yet paid)
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Date</p>
              <p className="text-neutral-800">{date}</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Ref / Method</p>
              <p className="text-neutral-800 capitalize">{data.source}</p>
            </div>
            <div className="col-span-2">
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Funeral Reference</p>
              <p className="font-mono text-neutral-800">{data.account_ref}</p>
            </div>
            <div className="col-span-2">
              <p className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">Receipt Number</p>
              <p className="font-mono text-neutral-800 text-xs truncate">{data.id}</p>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-8 pt-6 border-t border-neutral-200 text-center print:hidden">
          <PrintReceiptButton />
          <Link href={`/f/${slug}`} className="text-sm text-neutral-500 hover:underline">
            ← Back to funeral page
          </Link>
        </div>

      </div>
    </main>
  );
}