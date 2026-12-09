'use client';

import { useActionState, useState } from 'react';
import { toast } from 'sonner';
import { addContribution, addExpense, fulfillPledge } from '../actions';

export function ContributionForm({ slug }: { slug: string }) {
  const addContributionWithSlug = addContribution.bind(null, slug);
  const [formKey, setFormKey] = useState(0);

  const [state, formAction, isPending] = useActionState(async (prevState: any, formData: FormData) => {
    const res = await addContributionWithSlug(formData);
    if (res?.error) toast.error(res.error);
    if (res?.success) toast.success(res.success);
    return res;
  }, null);

  if (state?.success && state?.id) {
    return (
      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/50 p-6 text-center">
        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 mb-3">
          <svg className="h-5 w-5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
        </div>
        <p className="text-sm font-semibold text-emerald-900 mb-4">{state.success}</p>
        <a 
          href={`/f/${slug}/receipt/${state.id}`} 
          target="_blank"
          className="block w-full rounded-xl bg-emerald-600 text-white px-4 py-2.5 text-sm font-semibold hover:bg-emerald-700 transition-colors mb-3 shadow-sm"
        >
          View & Share Receipt
        </a>
        <button 
          onClick={() => {
            setFormKey(prev => prev + 1);
            window.location.reload();
          }} 
          className="text-xs font-medium text-emerald-700 underline hover:text-emerald-900"
        >
          Add another contribution
        </button>
      </div>
    );
  }

  return (
    <form key={formKey} action={formAction} className="flex flex-col gap-4">
      <input type="text" name="name" placeholder="Contributor name" required className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 transition-all" />
      <input type="number" name="amount" placeholder="Amount (KES)" min="1" required className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-mono focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 transition-all" />
      
      <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/50 cursor-pointer hover:bg-slate-50 transition-colors">
        <input type="checkbox" name="is_pledge" className="w-4 h-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600" />
        <span className="text-sm font-medium text-slate-700">This is a pledge (not yet paid)</span>
      </label>

      <button type="submit" disabled={isPending} className="mt-2 w-full rounded-xl bg-indigo-600 text-white px-4 py-3 text-sm font-semibold shadow-md shadow-indigo-600/20 hover:bg-indigo-700 hover:shadow-lg disabled:opacity-50 transition-all">
        {isPending ? 'Adding...' : 'Add Contribution'}
      </button>
    </form>
  );
}

export function ExpenseForm({ slug }: { slug: string }) {
  const addExpenseWithSlug = addExpense.bind(null, slug);

  const [state, formAction, isPending] = useActionState(async (prevState: any, formData: FormData) => {
    const res = await addExpenseWithSlug(formData);
    if (res?.error) toast.error(res.error);
    if (res?.success) toast.success(res.success);
    return res;
  }, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <select name="category" required className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 transition-all">
        <option value="">Select category...</option>
        <option value="morgue">Morgue</option>
        <option value="transport">Transport</option>
        <option value="food">Food & Catering</option>
        <option value="tents">Tents & Chairs</option>
        <option value="printing">Program Printing</option>
        <option value="permits">Permits & Fees</option>
        <option value="other">Other</option>
      </select>
      <input type="text" name="description" placeholder="Description (e.g., Lee Funeral Home)" required className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 transition-all" />
      <input type="number" name="amount" placeholder="Amount (KES)" required className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm font-mono focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-600/20 transition-all" />
      
      <div className="w-full rounded-xl border border-slate-200 bg-slate-50/50 p-2 text-sm">
        <input type="file" name="receipt" accept="image/*" className="w-full text-xs text-slate-500 file:mr-4 file:rounded-lg file:border-0 file:bg-white file:px-4 file:py-2 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-100 file:shadow-sm transition-all cursor-pointer" />
      </div>
      
      <button type="submit" disabled={isPending} className="mt-2 w-full rounded-xl bg-slate-900 text-white px-4 py-3 text-sm font-semibold shadow-md shadow-slate-900/20 hover:bg-slate-800 hover:shadow-lg disabled:opacity-50 transition-all">
        {isPending ? 'Adding...' : 'Add Expense'}
      </button>
    </form>
  );
}

export function FulfillPledgeButton({ slug, id }: { slug: string, id: string }) {
  const [isPending, startTransition] = require('react').useTransition();

  const handleFulfill = () => {
    startTransition(async () => {
      const res = await fulfillPledge(slug, id);
      if (res.success) toast.success(res.success);
    });
  };

  return (
    <button 
      onClick={handleFulfill}
      disabled={isPending}
      className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2.5 py-1.5 rounded-lg hover:bg-emerald-200 transition-colors disabled:opacity-50"
    >
      {isPending ? '...' : 'Mark Paid'}
    </button>
  );
}