import Link from 'next/link';
import { createFuneral } from './actions';
import { redirect } from 'next/navigation';

export const instant = false;

export default function Home() {
  
  // Server action to handle joining a funeral by code
  async function joinFuneral(formData: FormData) {
    'use server';
    const code = formData.get('code') as string;
    if (!code) return;
    
    // Clean up the code (remove spaces, lowercase)
    const cleanCode = code.trim().toLowerCase().replace(/\s+/g, '-');
    redirect(`/f/${cleanCode}/manage`);
  }

  return (
    <main className="min-h-screen bg-[#0B0E14] text-white flex flex-col items-center justify-center px-5 py-12 selection:bg-neutral-800">
      <div className="w-full max-w-md">
        
        {/* Header */}
        <div className="text-center mb-10">
          <h1 className="text-5xl font-serif font-bold tracking-tight text-white mb-3">Msiba</h1>
          <p className="text-neutral-400">Protecting the family's money and name.</p>
        </div>

        {/* Join Existing Ledger */}
        <div className="bg-[#151921] border border-neutral-800 rounded-2xl p-6 shadow-2xl mb-6">
          <h2 className="text-lg font-semibold mb-1">Access Family Hub</h2>
          <p className="text-xs text-neutral-500 mb-4">Enter the unique code shared by your committee chair.</p>
          
          <form action={joinFuneral} className="flex flex-col gap-3">
            <input 
              type="text" 
              name="code" 
              placeholder="e.g. otieno-2026" 
              required 
              className="w-full rounded-xl border border-neutral-700 bg-neutral-900 p-3 text-sm focus:border-white focus:outline-none transition-colors"
            />
            <button 
              type="submit" 
              className="w-full rounded-xl bg-white text-black px-4 py-3 text-sm font-semibold hover:bg-neutral-200 transition-colors"
            >
              Go to Dashboard
            </button>
          </form>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-4 mb-6">
          <div className="h-px bg-neutral-800 flex-1"></div>
          <span className="text-xs font-semibold text-neutral-600 uppercase tracking-widest">Or</span>
          <div className="h-px bg-neutral-800 flex-1"></div>
        </div>

        {/* Create New Ledger */}
        <div className="bg-[#151921] border border-neutral-800 rounded-2xl p-6 shadow-2xl">
          <h2 className="text-lg font-semibold mb-1">Start a New Ledger</h2>
          <p className="text-xs text-neutral-500 mb-4">Create a private account for a new funeral.</p>
          
          <form action={createFuneral} className="space-y-4">
            <div>
              <input
                type="text"
                name="name"
                placeholder="Name of the Deceased"
                required
                className="w-full rounded-xl border border-neutral-700 bg-neutral-900 p-3 text-sm focus:border-white focus:outline-none transition-colors"
              />
            </div>
            <div>
              <input
                type="number"
                name="target"
                placeholder="Fundraising Target (KES) - Optional"
                min="0"
                className="w-full rounded-xl border border-neutral-700 bg-neutral-900 p-3 text-sm focus:border-white focus:outline-none transition-colors"
              />
            </div>
            <button
              type="submit"
              className="w-full rounded-xl bg-[#25D366] text-white px-4 py-3 text-sm font-semibold hover:bg-[#20bd5a] transition-colors"
            >
              Create Ledger
            </button>
          </form>
        </div>

        <div className="mt-12 text-center">
          <p className="text-xs text-neutral-600">
            Powered by Msiba • Secure & Private
          </p>
        </div>

      </div>
    </main>
  );
}