'use client';

import { useActionState, useState } from 'react';
import { toast } from 'sonner';
import { makePublicPledge, createPaymentSession } from './actions';
import Link from 'next/link';

export default function PublicPledgeForm({ slug }: { slug: string }) {
  const [activeTab, setActiveTab] = useState<'pay' | 'pledge'>('pay');
  const [stkSuccess, setStkSuccess] = useState(false);

  // Pledge Form Action
  const makePledgeWithSlug = makePublicPledge.bind(null, slug);
  const [pledgeState, pledgeAction, isPledgePending] = useActionState(async (prevState: any, formData: FormData) => {
    const res = await makePledgeWithSlug(formData);
    if (res?.error) toast.error(res.error);
    if (res?.success) toast.success(res.success);
    return res;
  }, null);

  // Payment Form Action
  const payWithSlug = createPaymentSession.bind(null, slug);
  const [payState, payAction, isPayPending] = useActionState(async (prevState: any, formData: FormData) => {
    const res = await payWithSlug(formData);
    if (res?.error) toast.error(res.error);
    if (res?.success) setStkSuccess(true);
    return res;
  }, null);

  if (stkSuccess) {
    return (
      <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50 p-6 text-center">
        <h3 className="text-lg font-semibold text-indigo-900 mb-2">Check Your Phone!</h3>
        <p className="text-sm text-indigo-700 mb-4">We have sent an M-Pesa prompt to your phone. Enter your PIN to complete the payment.</p>
        <button onClick={() => setStkSuccess(false)} className="text-xs text-indigo-600 underline">Didn't receive it? Try again</button>
      </div>
    );
  }

  if (pledgeState?.success && pledgeState?.id) {
    return (
      <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-6 text-center">
        <h3 className="text-lg font-semibold text-emerald-900 mb-2">Pledge Received!</h3>
        <p className="text-sm text-emerald-700 mb-6">Thank you for your generous pledge.</p>
        <Link href={`/f/${slug}/receipt/${pledgeState.id}`} className="inline-block w-full rounded-lg bg-emerald-600 text-white px-4 py-3 text-sm font-semibold hover:bg-emerald-700 transition-colors">
          View & Download Receipt
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 overflow-hidden">
      {/* Tabs */}
      <div className="flex border-b border-slate-200">
        <button 
          onClick={() => setActiveTab('pay')} 
          className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'pay' ? 'bg-white text-indigo-600 border-b-2 border-indigo-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Pay Now (M-Pesa)
        </button>
        <button 
          onClick={() => setActiveTab('pledge')} 
          className={`flex-1 py-3 text-sm font-semibold transition-colors ${activeTab === 'pledge' ? 'bg-white text-amber-600 border-b-2 border-amber-600' : 'text-slate-500 hover:text-slate-700'}`}
        >
          Pledge Later
        </button>
      </div>

      <div className="p-5">
        {activeTab === 'pay' ? (
          <form action={payAction} className="flex flex-col gap-3">
            <p className="text-xs text-slate-500 mb-2">Pay securely via M-Pesa. You will receive a prompt on your phone.</p>
            <input type="text" name="name" placeholder="Your full name" required className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm focus:border-indigo-600 focus:outline-none" />
            <input type="tel" name="phone" placeholder="Safaricom number (e.g. 0712345678)" required className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm focus:border-indigo-600 focus:outline-none" />
            <input type="email" name="email" placeholder="Email (for receipt)" className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm focus:border-indigo-600 focus:outline-none" />
            <input type="number" name="amount" placeholder="Amount (KES)" min="1" required className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm font-mono focus:border-indigo-600 focus:outline-none" />
            <button type="submit" disabled={isPayPending} className="mt-2 w-full rounded-lg bg-indigo-600 text-white px-4 py-3 text-sm font-semibold hover:bg-indigo-700 disabled:opacity-50 transition-colors">
              {isPayPending ? 'Sending Prompt...' : 'Pay via M-Pesa'}
            </button>
          </form>
        ) : (
          <form action={pledgeAction} className="flex flex-col gap-3">
            <p className="text-xs text-slate-500 mb-2">Record your pledge and the committee will follow up.</p>
            <input type="text" name="name" placeholder="Your name (and location)" required className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm focus:border-amber-600 focus:outline-none" />
            <input type="number" name="amount" placeholder="Amount (KES)" min="1" required className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm font-mono focus:border-amber-600 focus:outline-none" />
            <button type="submit" disabled={isPledgePending} className="mt-2 w-full rounded-lg bg-amber-600 text-white px-4 py-3 text-sm font-semibold hover:bg-amber-700 disabled:opacity-50 transition-colors">
              {isPledgePending ? 'Submitting...' : 'Submit Pledge'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}