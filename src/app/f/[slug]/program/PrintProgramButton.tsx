'use client';

export default function PrintProgramButton() {
  return (
    <button onClick={() => window.print()} className="rounded-xl bg-slate-900 text-white px-8 py-3 text-sm font-bold hover:bg-slate-800 transition-colors shadow-lg">
      Print / Save as PDF
    </button>
  );
}