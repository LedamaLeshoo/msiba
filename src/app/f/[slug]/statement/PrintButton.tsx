'use client';

export default function PrintButton() {
  return (
    <button 
      onClick={() => window.print()}
      className="rounded bg-black text-white px-6 py-2 text-sm font-medium hover:bg-neutral-800"
    >
      Print / Save PDF
    </button>
  );
}