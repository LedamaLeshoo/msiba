export const instant = false;
export const dynamic = 'force-dynamic';

import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import pool from '@/lib/db';
import AppNav from '../Nav';
import ChatForm from './ChatForm';

async function getChatData(slug: string) {
  const { rows: funeralRows } = await pool.query('select id, deceased_name from funerals where slug = $1', [slug]);
  if (!funeralRows[0]) return null;
  
  const { rows: comments } = await pool.query(
    'select id, author_name, message, created_at from comments where funeral_id = $1 order by created_at asc',
    [funeralRows[0].id]
  );
  
  return { funeral: funeralRows[0], comments };
}

export default async function ChatPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  const cookieStore = await cookies();
  if (!cookieStore.has(`msiba_${slug}`)) {
    // If not logged in, send back to dashboard to enter PIN
    return notFound(); 
  }

  const data = await getChatData(slug);
  if (!data) notFound();

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900 px-5 pt-8 pb-24 md:pb-8">
      <div className="mx-auto max-w-3xl">
        <AppNav slug={slug} />
        
        <div className="bg-white rounded-2xl border border-neutral-200 shadow-sm overflow-hidden flex flex-col h-[70vh]">
          <div className="p-4 border-b border-neutral-200 bg-neutral-50/50">
            <h2 className="font-semibold text-lg">Family Discussion</h2>
            <p className="text-xs text-neutral-500">Private chat for the committee and family members.</p>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {data.comments.length === 0 ? (
              <p className="text-center text-sm text-neutral-400 mt-10">No messages yet. Start the conversation.</p>
            ) : (
              data.comments.map((c) => (
                <div key={c.id} className="flex flex-col">
                  <div className="flex items-baseline gap-2">
                    <span className="font-semibold text-sm text-neutral-900">{c.author_name}</span>
                    <span className="text-[10px] text-neutral-400">
                      {new Date(c.created_at).toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <div className="mt-1 bg-neutral-100 rounded-lg rounded-tl-none p-3 text-sm text-neutral-800 self-start max-w-[85%]">
                    {c.message}
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="p-4 border-t border-neutral-200 bg-white">
            <ChatForm slug={slug} />
          </div>
        </div>
      </div>
    </main>
  );
}