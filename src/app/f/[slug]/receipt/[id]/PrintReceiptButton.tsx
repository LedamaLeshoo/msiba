'use client';

export default function PrintReceiptButton() {
  return (
    <button 
      onClick={() => window.print()} 
      className="w-full rounded-lg bg-black text-white px-4 py-3 text-sm font-semibold hover:bg-neutral-800 transition-colors mb-4"
    >
      Print / Save as PDF
    </button>
  );
}