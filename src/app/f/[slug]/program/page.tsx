import { notFound } from 'next/navigation';
import { connection } from 'next/server';
import pool from '@/lib/db';
import PrintProgramButton from './PrintProgramButton';

async function getProgramData(slug: string) {
  // This tells Next.js 16 to skip static generation and fetch at request time
  await connection(); 

  const { rows } = await pool.query(
    'select deceased_name, biography, created_at from funerals where slug = $1',
    [slug]
  );
  return rows[0] ?? null;
}

export default async function ProgramPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const data = await getProgramData(slug);
  if (!data) notFound();

  return (
    <main className="min-h-screen bg-neutral-100 py-10 px-5 print:bg-white print:py-0 print:px-0">
      <div className="mx-auto max-w-3xl bg-white p-12 md:p-16 shadow-2xl print:shadow-none min-h-[1000px] flex flex-col">
        
        {/* Header */}
        <div className="text-center border-b-4 border-double border-slate-900 pb-8 mb-8">
          <p className="text-sm font-bold uppercase tracking-[0.3em] text-slate-500 mb-4">Celebrating the Life of</p>
          <h1 className="text-5xl font-serif font-black text-slate-900 uppercase tracking-tight">{data.deceased_name}</h1>
          <p className="mt-4 font-serif italic text-slate-600">Sunrise: {new Date(data.created_at).getFullYear()} — Sunset: {new Date().getFullYear()}</p>
        </div>

        {/* Body */}
        <div className="flex-1">
          <h2 className="text-xl font-bold uppercase tracking-widest text-center mb-6 text-slate-900">Life History</h2>
          <div className="prose prose-slate max-w-none text-justify">
            {data.biography ? data.biography.split('\n').map((paragraph: string, i: number) => (
              <p key={i} className="mb-4 text-slate-800 leading-loose font-serif text-base">
                {paragraph}
              </p>
            )) : (
              <p className="text-center italic text-slate-500">Obituary not yet generated.</p>
            )}
          </div>

          <div className="mt-12">
            <h2 className="text-xl font-bold uppercase tracking-widest text-center mb-6 text-slate-900">Order of Service</h2>
            <div className="space-y-4 font-serif text-slate-800">
              <div className="flex gap-4 border-b border-slate-200 pb-2">
                <span className="font-bold w-24 shrink-0">10:00 AM</span>
                <span>Arrival and Registration</span>
              </div>
              <div className="flex gap-4 border-b border-slate-200 pb-2">
                <span className="font-bold w-24 shrink-0">10:30 AM</span>
                <span>Opening Prayers & Hymns</span>
              </div>
              <div className="flex gap-4 border-b border-slate-200 pb-2">
                <span className="font-bold w-24 shrink-0">11:00 AM</span>
                <span>Tributes from Family and Friends</span>
              </div>
              <div className="flex gap-4 border-b border-slate-200 pb-2">
                <span className="font-bold w-24 shrink-0">12:00 PM</span>
                <span>Sermon and Eulogy</span>
              </div>
              <div className="flex gap-4 pb-2">
                <span className="font-bold w-24 shrink-0">1:00 PM</span>
                <span>Vote of Thanks and Closing</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-6 border-t border-slate-300 text-center text-xs text-slate-500 font-serif italic print:hidden flex flex-col items-center gap-4">
          <p>Generated securely by Msiba.</p>
          <PrintProgramButton />
        </div>
      </div>
    </main>
  );
}