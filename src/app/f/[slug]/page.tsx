export const instant = false;
export const dynamic = 'force-dynamic';

import { notFound } from 'next/navigation';
import pool from '@/lib/db';
import ShareButtons from './ShareButtons';
import PublicPledgeForm from './PublicPledgeForm';

type FuneralRow = {
  id: string;
  deceased_name: string;
  slug: string;
  account_ref: string;
  target_amount: string | null;
  status: string;
  total_raised: string;
  contributor_count: string;
};

async function getFuneral(slug: string): Promise<FuneralRow | null> {
  const { rows } = await pool.query<FuneralRow>(
    `select
       f.id, f.deceased_name, f.slug, f.account_ref, f.target_amount, f.status,
       coalesce(sum(c.amount), 0)::text as total_raised,
       count(c.id)::text as contributor_count
     from funerals f
     left join contributions c on c.funeral_id = f.id
     where f.slug = $1 and f.public_enabled = true
     group by f.id`,
    [slug]
  );
  return rows[0] ?? null;
}

export default async function FuneralPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const funeral = await getFuneral(slug);
  if (!funeral) notFound();

  const raised = Number(funeral.total_raised);
  const target = funeral.target_amount ? Number(funeral.target_amount) : null;
  const percent =
    target && target > 0
      ? Math.min(100, Math.round((raised / target) * 100))
      : null;

  return (
        <main className="min-h-screen bg-neutral-50 text-neutral-900 px-5 py-10 selection:bg-neutral-200">
      <div className="mx-auto max-w-5xl">
        
        {/* Hero Section */}
        <div className="text-center md:text-left">
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">
            In memory of
          </p>
          <h1 className="mt-3 text-4xl md:text-5xl font-serif font-semibold tracking-tight text-neutral-900">
            {funeral.deceased_name}
          </h1>
        </div>

        {/* GoFundMe Style Progress Section */}
        <div className="mt-10 rounded-2xl border border-neutral-200 bg-white p-6 md:p-8 shadow-sm">
          <div className="flex items-baseline gap-2">
            <p className="text-3xl md:text-4xl font-mono font-bold tracking-tight text-neutral-900">
              KES {raised.toLocaleString('en-KE')}
            </p>
            <p className="text-sm font-medium text-neutral-500">
              raised of {target ? `KES ${target.toLocaleString('en-KE')}` : 'Open'} target
            </p>
          </div>
          
          <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-neutral-100 border border-neutral-200/50">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-1000 ease-out"
              style={{ width: `${percent || 0}%` }}
            />
          </div>
          
          <div className="mt-4 flex items-center gap-2 text-sm font-medium text-neutral-600">
            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
            {funeral.contributor_count} contributions made
          </div>
        </div>

        {/* Payment Terminal Card */}
        <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-6 md:p-8 shadow-sm">
          <h2 className="text-lg font-semibold text-neutral-900">How to contribute</h2>
          <p className="mt-1 text-sm text-neutral-500">
            Use M-Pesa to send your contribution securely.
          </p>
          
          <div className="mt-6 grid gap-4">
            <div className="rounded-xl bg-neutral-50 border border-neutral-200 p-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">Account Reference</p>
              <p className="mt-1 text-2xl font-mono font-bold tracking-wider text-neutral-900">
                {funeral.account_ref}
              </p>
            </div>
            
            <div className="rounded-xl bg-neutral-50 border border-neutral-200 p-4">
              <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400">Paybill Number</p>
              <p className="mt-1 text-2xl font-mono font-bold tracking-wider text-neutral-900">
                247247 {/* Placeholder for your actual Paybill */}
              </p>
            </div>
          </div>
        </div>
        {/* Payment Terminal Card */}
        <div className="mt-6 rounded-2xl border border-neutral-200 bg-white p-6 md:p-8 shadow-sm">
          <h2 className="text-lg font-semibold text-neutral-900">How to contribute</h2>
          <p className="mt-1 text-sm text-neutral-500">
            Use M-Pesa to send your contribution securely.
          </p>
          
          <div className="mt-6 grid gap-4">
            {/* ... Paybill and Account Reference inputs ... */}
          </div>
        </div>

        {/* --- ADD THE PUBLIC PLEDGE FORM HERE --- */}
        <PublicPledgeForm slug={funeral.slug} />

        {/* Share Section */}
        <div className="mt-8">
          <ShareButtons 
            slug={funeral.slug} 
            deceasedName={funeral.deceased_name} 
            accountRef={funeral.account_ref} 
          />
        </div>
        {/* Share Section */}
        <div className="mt-8">
          <ShareButtons 
            slug={funeral.slug} 
            deceasedName={funeral.deceased_name} 
            accountRef={funeral.account_ref} 
          />
        </div>

        <div className="mt-12 text-center">
          <p className="text-xs font-medium text-neutral-400">
            Funeral reference: <span className="font-mono">{funeral.slug}</span>
          </p>
        </div>
      </div>
    </main>
  );
}