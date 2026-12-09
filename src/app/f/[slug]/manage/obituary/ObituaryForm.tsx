'use client';

import { useActionState } from 'react';
import { toast } from 'sonner';
import { generateObituary } from '../../actions';

export default function ObituaryForm({ slug }: { slug: string }) {
  const generateWithSlug = generateObituary.bind(null, slug);

  const [state, formAction, isPending] = useActionState(async (prevState: any, formData: FormData) => {
    const res = await generateWithSlug(formData);
    if (res?.error) toast.error(res.error);
    if (res?.success) toast.success(res.success);
    return res;
  }, null);

  return (
    <form action={formAction} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm mb-8">
      <h2 className="text-lg font-bold text-slate-900 mb-4">Generate with AI</h2>
      <p className="text-sm text-slate-500 mb-6">Fill in the details below and our AI will write a beautiful obituary for the program.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        <input type="text" name="birth_year" placeholder="Year of Birth (e.g. 1950)" required className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-indigo-600 focus:outline-none" />
        <input type="text" name="profession" placeholder="Profession (e.g. Teacher, Farmer)" required className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-indigo-600 focus:outline-none" />
      </div>
      
      <textarea name="family" placeholder="Survived by (e.g. Wife Mary, 5 children, 10 grandchildren)" required rows={2} className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-indigo-600 focus:outline-none mb-4 resize-none" />
      
      <textarea name="hobbies" placeholder="Character & Hobbies (e.g. Loved farming, active in church, known for his humor)" required rows={2} className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm focus:border-indigo-600 focus:outline-none mb-4 resize-none" />

      <button type="submit" disabled={isPending} className="w-full rounded-xl bg-indigo-600 text-white px-4 py-3 text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors flex justify-center items-center gap-2">
        {isPending ? 'Generating...' : (
          <>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            Generate Obituary
          </>
        )}
      </button>
    </form>
  );
}