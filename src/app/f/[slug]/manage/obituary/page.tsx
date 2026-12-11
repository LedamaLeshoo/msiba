export const instant = false;
export const dynamic = 'force-dynamic';

import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import Link from 'next/link';
import pool from '@/lib/db';
import AppNav from '../Nav';
import ObituaryForm from './ObituaryForm';

async function getObituaryData(slug: string) {
  const { rows } = await pool.query('select id, deceased_name, biography from funerals where slug = $1', [slug]);
  return rows[0] ?? null;
}

export default async function ObituaryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cookieStore = await cookies();
  if (!cookieStore.has(`msiba_${slug}`)) return notFound();

  const funeral = await getObituaryData(slug);
  if (!funeral) notFound();

  return (
    <main className="min-h-screen bg-[#F4F7FB] text-slate-900 px-4 py-6 md:px-8 pb-28 md:pb-8 font-sans">
      <div className="mx-auto max-w-4xl">
        <AppNav slug={slug} />
        
        <div className="mt-6 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Obituary & Program</h1>
            <p className="text-slate-500 text-sm mt-1">Draft the life history of {funeral.deceased_name}.</p>
          </div>
          {funeral.biography && (
            <Link href={`/f/${slug}/program`} target="_blank" className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-slate-800 transition-colors flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" /></svg>
              Print Funeral Program
            </Link>
          )}
        </div>

        <ObituaryForm slug={slug} />

        {funeral.biography && (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm">
            <h2 className="text-xs font-bold uppercase tracking-widest text-indigo-500 mb-6 text-center">Life History</h2>
            <div className="prose prose-slate max-w-none">
              {funeral.biography.split('\n').map((paragraph: string, i: number) => (
                <p key={i} className="mb-4 text-slate-700 leading-relaxed text-center font-serif text-lg">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}