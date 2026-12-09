'use client';

import { useActionState, useRef } from 'react';
import { toast } from 'sonner';
import { addMemory } from '../../actions';

export default function MemoryForm({ slug }: { slug: string }) {
  const addMemoryWithSlug = addMemory.bind(null, slug);
  const formRef = useRef<HTMLFormElement>(null);

  const [state, formAction, isPending] = useActionState(async (prevState: any, formData: FormData) => {
    const res = await addMemoryWithSlug(formData);
    if (res?.error) toast.error(res.error);
    if (res?.success) {
      toast.success(res.success);
      formRef.current?.reset();
    }
    return res;
  }, null);

  return (
    <form ref={formRef} action={formAction} className="bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm mb-8">
      <h2 className="text-lg font-semibold text-neutral-900 mb-4">Add a Memory or Tribute</h2>
      
      <div className="space-y-4">
        <input 
          type="text" 
          name="author_name" 
          placeholder="Your name" 
          required 
          className="w-full rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-sm focus:border-neutral-900 focus:outline-none" 
        />
        
        <textarea 
          name="tribute_text" 
          placeholder="Share a memory, a story, or a message..." 
          required 
          rows={3}
          className="w-full rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-sm focus:border-neutral-900 focus:outline-none resize-none" 
        />
        
        <div className="w-full rounded-xl border border-neutral-200 bg-neutral-50 p-2 text-sm">
          <input 
            type="file" 
            name="image" 
            accept="image/*" 
            className="w-full text-xs text-neutral-500 file:mr-4 file:rounded-lg file:border-0 file:bg-white file:px-4 file:py-2 file:text-xs file:font-semibold file:text-neutral-700 hover:file:bg-neutral-100 file:shadow-sm transition-all cursor-pointer" 
          />
        </div>

        <button 
          type="submit" 
          disabled={isPending} 
          className="w-full rounded-xl bg-neutral-900 text-white px-4 py-3 text-sm font-semibold hover:bg-neutral-800 disabled:opacity-50 transition-colors"
        >
          {isPending ? 'Uploading...' : 'Post Memory'}
        </button>
      </div>
    </form>
  );
}