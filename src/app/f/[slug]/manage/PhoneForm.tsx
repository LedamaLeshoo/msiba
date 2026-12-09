'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { updatePhone } from './settings-action';

export default function PhoneForm({ slug, currentPhone }: { slug: string, currentPhone: string | null }) {
  const [phone, setPhone] = useState(currentPhone || '');
  const [isPending, setIsPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsPending(true);
    const res = await updatePhone(slug, phone);
    if (res.error) toast.error(res.error);
    if (res.success) toast.success(res.success);
    setIsPending(false);
  };

  return (
    <form onSubmit={handleSubmit} className="flex items-center gap-2">
      <input
        type="text"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="e.g. 0712345678"
        className="rounded-lg border border-amber-300/50 bg-white/50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 w-40"
      />
      <button 
        type="submit" 
        disabled={isPending}
        className="rounded-lg bg-amber-600 px-3 py-2 text-xs font-bold text-white hover:bg-amber-700 transition-colors disabled:opacity-50"
      >
        {isPending ? 'Saving...' : 'Save'}
      </button>
    </form>
  );
}