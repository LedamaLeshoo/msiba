export const dynamic = 'force-dynamic';
export const instant = false;

import { notFound, redirect } from 'next/navigation';
import { cookies } from 'next/headers';
import Link from 'next/link';
import pool from '@/lib/db';
import { loginToFuneral } from './auth';
import { ContributionForm, ExpenseForm, FulfillPledgeButton } from './Forms';
import AppNav from './Nav';
import PhoneForm from './PhoneForm';

type Funeral = { id: string; deceased_name: string; slug: string; manage_pin: string | null; treasurer_phone: string | null; };
type Contribution = { id: string; contributor_name: string; amount: string; source: string; created_at: string; is_pledge: boolean; };
type Expense = { id: string; category: string; description: string; amount: string; receipt_url: string | null; };

async function getFuneralData(slug: string) {
  const { rows: funeralRows } = await pool.query<Funeral>(
    'select id, deceased_name, slug, manage_pin, treasurer_phone from funerals where slug = $1', [slug]
  );
  if (!funeralRows[0]) return null;
  const funeralId = funeralRows[0].id;

  const { rows: contributions } = await pool.query<Contribution>(
    'select id, contributor_name, amount, source, created_at, is_pledge from contributions where funeral_id = $1 order by created_at desc', [funeralId]
  );
  const { rows: expenses } = await pool.query<Expense>(
    'select id, category, description, amount, receipt_url from expenses where funeral_id = $1 order by created_at desc', [funeralId]
  );

  return { funeral: funeralRows[0], contributions, expenses };
}

export default async function ManageFuneralPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cookieStore = await cookies();
  const isAuthenticated = cookieStore.has(`msiba_${slug}`);

  const data = await getFuneralData(slug);
  if (!data) notFound();
  const { funeral, contributions, expenses } = data;

  // Login Screen
  if (!isAuthenticated) {
    const loginWithSlug = loginToFuneral.bind(null, slug);
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center px-5">
        <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-8 shadow-2xl shadow-indigo-900/5">
          <div className="mx-auto w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6">
            <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 text-center mb-2">Committee Access</h1>
          <p className="text-sm text-slate-500 text-center mb-8">Enter the 4-digit PIN to manage this ledger.</p>
          <form action={async (formData) => {
            'use server';
            const res = await loginWithSlug(formData);
            if (res?.error) throw new Error(res.error);
            redirect(`/f/${slug}/manage`);
          }} className="space-y-5">
            <input type="text" name="pin" placeholder="••••" maxLength={4} required className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center text-3xl tracking-[0.5em] font-mono text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-600/10 transition-all" />
            <button type="submit" className="w-full rounded-2xl bg-indigo-600 text-white px-4 py-3.5 text-sm font-semibold shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 hover:shadow-xl transition-all">Unlock Dashboard</button>
          </form>
        </div>
      </main>
    );
  }

  const totalIn = contributions.filter(c => !c.is_pledge).reduce((sum, c) => sum + Number(c.amount), 0);
  const totalPledged = contributions.filter(c => c.is_pledge).reduce((sum, c) => sum + Number(c.amount), 0);
  const totalOut = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const balance = totalIn - totalOut;

  return (
    <main className="min-h-screen bg-[#F4F7FB] text-slate-900 px-4 py-6 md:px-8 pb-28 md:pb-8 font-sans">
      <div className="mx-auto max-w-5xl">
        <AppNav slug={slug} />

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mt-6 mb-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-500 mb-1">Committee Dashboard</p>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">{funeral.deceased_name}</h1>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a href={`/api/f/${slug}/export`} className="rounded-xl bg-white border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 hover:text-indigo-600 transition-all flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>Export CSV
            </a>
            <Link href={`/f/${slug}/statement`} className="rounded-xl bg-white border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 hover:text-indigo-600 transition-all">Statement</Link>
          </div>
        </div>

        {/* --- VERDICT ROW (Hero Gradient Card) --- */}
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-indigo-950 via-slate-900 to-indigo-900 p-8 md:p-10 shadow-2xl shadow-indigo-900/20 text-white">
          {/* Decorative background glows */}
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-72 h-72 rounded-full bg-purple-500/20 blur-3xl"></div>

          <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-end gap-8">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-indigo-300 mb-2">Current Balance</p>
              <p className="text-5xl md:text-6xl font-mono font-bold tracking-tighter text-white drop-shadow-md">
                KES {balance.toLocaleString('en-KE')}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 pb-2">
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span>
                <span className="text-xs font-medium text-indigo-100">Paid</span>
                <span className="font-mono text-sm font-bold text-white ml-1">{totalIn.toLocaleString('en-KE')}</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
                <span className="flex h-2 w-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"></span>
                <span className="text-xs font-medium text-indigo-100">Pledged</span>
                <span className="font-mono text-sm font-bold text-white ml-1">{totalPledged.toLocaleString('en-KE')}</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-2 rounded-xl border border-white/10">
                <span className="flex h-2 w-2 rounded-full bg-rose-400 shadow-[0_0_8px_rgba(251,113,133,0.8)]"></span>
                <span className="text-xs font-medium text-indigo-100">Spent</span>
                <span className="font-mono text-sm font-bold text-white ml-1">{totalOut.toLocaleString('en-KE')}</span>
              </div>
            </div>
          </div>
        </div>

        {/* --- PIN DISPLAY & SMS SETTINGS --- */}
        <div className="mt-6 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200/60 p-5 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="p-2 bg-amber-100 rounded-xl">
              <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>
            </div>
            <div>
              <p className="text-xs font-bold text-amber-800 uppercase tracking-wider">Committee PIN</p>
              <p className="font-mono text-xl font-bold text-amber-900 tracking-widest">{funeral.manage_pin || '0000'}</p>
            </div>
          </div>

          <div className="w-full sm:w-auto flex flex-col sm:items-end">
            <p className="text-xs font-bold text-amber-800 uppercase tracking-wider mb-2">Treasurer SMS Alerts</p>
            <PhoneForm slug={slug} currentPhone={funeral.treasurer_phone} />
          </div>
        </div>

        {/* Forms Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-7 shadow-xl shadow-slate-200/40">
            <h2 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
              <span className="bg-emerald-100 text-emerald-600 p-1.5 rounded-lg"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg></span>
              Log Contribution
            </h2>
            <ContributionForm slug={slug} />
          </div>
          <div className="rounded-[2rem] border border-slate-200/80 bg-white p-7 shadow-xl shadow-slate-200/40">
            <h2 className="text-lg font-bold text-slate-900 mb-5 flex items-center gap-2">
              <span className="bg-rose-100 text-rose-600 p-1.5 rounded-lg"><svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" /></svg></span>
              Log Expense
            </h2>
            <ExpenseForm slug={slug} />
          </div>
        </div>

        {/* Lists Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
          {/* Contributions */}
          <div className="rounded-[2rem] border border-slate-200/80 bg-white shadow-xl shadow-slate-200/40 overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Contributions</h2>
              <span className="text-xs font-semibold text-slate-500 bg-white border border-slate-200 px-2.5 py-1 rounded-lg">{contributions.length} total</span>
            </div>
            <div className="flex-1 overflow-y-auto max-h-[500px]">
              {contributions.length === 0 ? (
                <p className="p-8 text-sm text-slate-500 text-center">No contributions yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {contributions.map((c) => (
                    <li key={c.id} className={`flex justify-between items-center p-5 transition-colors hover:bg-slate-50 ${c.is_pledge ? 'bg-amber-50/30' : ''}`}>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-slate-900 text-sm">{c.contributor_name}</p>
                          {c.is_pledge && <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-800 px-2 py-0.5 rounded-md">Pledge</span>}
                        </div>
                        <p className="text-[11px] font-medium text-slate-500 mt-1 uppercase tracking-wide">{c.source} • {new Date(c.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <p className={`font-mono text-sm font-bold ${c.is_pledge ? 'text-amber-600' : 'text-emerald-600'}`}>
                          {c.is_pledge ? '' : '+'}{Number(c.amount).toLocaleString('en-KE')}
                        </p>
                        {c.is_pledge && <FulfillPledgeButton slug={slug} id={c.id} />}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Expenses */}
          <div className="rounded-[2rem] border border-slate-200/80 bg-white shadow-xl shadow-slate-200/40 overflow-hidden flex flex-col">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Expenses</h2>
              <span className="text-xs font-semibold text-slate-500 bg-white border border-slate-200 px-2.5 py-1 rounded-lg">{expenses.length} total</span>
            </div>
            <div className="flex-1 overflow-y-auto max-h-[500px]">
              {expenses.length === 0 ? (
                <p className="p-8 text-sm text-slate-500 text-center">No expenses yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {expenses.map((e) => (
                    <li key={e.id} className="flex justify-between items-center p-5 hover:bg-slate-50 transition-colors">
                      <div>
                        <p className="font-semibold text-slate-900 text-sm capitalize">{e.category}</p>
                        <p className="text-xs text-slate-500 mt-1">{e.description}</p>
                        {e.receipt_url && (
                          <a href={e.receipt_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 hover:text-indigo-700 mt-2 transition-colors">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                            View Receipt
                          </a>
                        )}
                      </div>
                      <p className="font-mono text-sm font-bold text-rose-600">
                        -{Number(e.amount).toLocaleString('en-KE')}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
