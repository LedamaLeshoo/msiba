'use client';

import { useState, useEffect } from 'react';

export default function ShareButtons({ 
  slug, 
  deceasedName, 
  accountRef 
}: { 
  slug: string; 
  deceasedName: string; 
  accountRef: string; 
}) {
  const [copied, setCopied] = useState(false);
  const [origin, setOrigin] = useState('');

  // Safely get the URL only after the component loads in the browser
  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  // We construct the message the committee member will send
  const message = `In memory of ${deceasedName}. We are raising funds for the funeral. You can view the live progress and contribute via M-Pesa account ${accountRef} at this link: ${origin}/f/${slug}`;
  
  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(`${origin}/f/${slug}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mt-6 flex flex-col sm:flex-row gap-3 print:hidden">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-1 flex items-center justify-center rounded-lg bg-[#25D366] px-4 py-3 text-sm font-semibold text-white hover:bg-[#20bd5a] transition-colors"
      >
        Share on WhatsApp
      </a>
      <button
        onClick={copyToClipboard}
        className="flex-1 flex items-center justify-center rounded-lg border border-neutral-300 bg-white px-4 py-3 text-sm font-semibold text-ink hover:bg-neutral-50 transition-colors"
      >
        {copied ? 'Link Copied!' : 'Copy Link'}
      </button>
    </div>
  );
}