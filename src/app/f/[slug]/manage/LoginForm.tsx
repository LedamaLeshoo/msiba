'use client';

import { useActionState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { loginToFuneral } from './auth';

type AuthState = { error?: string; success?: boolean } | null;

export default function LoginForm({ slug }: { slug: string }) {
  const router = useRouter();
  const loginWithSlug = loginToFuneral.bind(null, slug);

  const [state, formAction, isPending] = useActionState<AuthState, FormData>(
    async (prevState, formData) => {
      const res = await loginWithSlug(formData);
      if (res?.error) {
        toast.error(res.error);
      } else if (res?.success) {
        toast.success('Access granted!');
        router.refresh(); // Refresh the page to show the dashboard
      }
      return res;
    }, 
    null
  );

  return (
    <form action={formAction} className="space-y-5">
      <input
        type="text"
        name="pin"
        placeholder="••••"
        maxLength={4}
        required
        className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center text-3xl tracking-[0.5em] font-mono text-slate-900 focus:border-indigo-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-indigo-600/10 transition-all"
      />
      <button
        type="submit"
        disabled={isPending}
        className="w-full rounded-2xl bg-indigo-600 text-white px-4 py-3.5 text-sm font-semibold shadow-lg shadow-indigo-600/20 hover:bg-indigo-700 hover:shadow-xl transition-all disabled:opacity-50"
      >
        {isPending ? 'Verifying...' : 'Unlock Dashboard'}
      </button>
    </form>
  );
}