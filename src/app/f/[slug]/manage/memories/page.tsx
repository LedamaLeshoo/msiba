export const instant = false;
export const dynamic = 'force-dynamic';

import { notFound } from 'next/navigation';
import { cookies } from 'next/headers';
import pool from '@/lib/db';
import AppNav from '../Nav';
import MemoryForm from './MemoryForm';

async function getMemories(slug: string) {
  const { rows: funeralRows } = await pool.query('select id, deceased_name from funerals where slug = $1', [slug]);
  if (!funeralRows[0]) return null;
  
  const { rows: memories } = await pool.query(
    'select id, author_name, tribute_text, image_url, created_at from memories where funeral_id = $1 order by created_at desc',
    [funeralRows[0].id]
  );
  
  return { funeral: funeralRows[0], memories };
}

export default async function MemoriesPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  const cookieStore = await cookies();
  if (!cookieStore.has(`msiba_${slug}`)) return notFound();

  const data = await getMemories(slug);
  if (!data) notFound();

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900 px-5 pt-8 pb-24 md:pb-8">
      <div className="mx-auto max-w-4xl">
        <AppNav slug={slug} />
        
        <div className="mb-8">
          <h1 className="text-2xl font-serif font-bold">Memorial Wall</h1>
          <p className="text-sm text-neutral-500">A private space to share photos and tributes for {data.funeral.deceased_name}.</p>
        </div>

        <MemoryForm slug={slug} />

        {/* Grid of Memories */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data.memories.length === 0 ? (
            <div className="col-span-full text-center py-12 bg-white rounded-2xl border border-neutral-200 border-dashed">
              <p className="text-sm text-neutral-400">No memories shared yet. Be the first to post.</p>
            </div>
          ) : (
            data.memories.map((memory) => (
              <div key={memory.id} className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm flex flex-col">
                {memory.image_url && (
                  <img 
                    src={memory.image_url} 
                    alt="Memory" 
                    className="w-full h-64 object-cover border-b border-neutral-100"
                  />
                )}
                <div className="p-5 flex-1 flex flex-col">
                  <p className="text-sm text-neutral-800 whitespace-pre-wrap flex-1">
                    "{memory.tribute_text}"
                  </p>
                  <div className="mt-4 pt-4 border-t border-neutral-100 flex justify-between items-center">
                    <p className="text-xs font-semibold text-neutral-900">— {memory.author_name}</p>
                    <p className="text-[10px] text-neutral-400">
                      {new Date(memory.created_at).toLocaleDateString('en-KE', { day: 'numeric', month: 'short' })}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </main>
  );
}