'use client';

import { useRef } from 'react';
import { addComment } from '../../actions';
import { toast } from 'sonner';

export default function ChatForm({ slug }: { slug: string }) {
  const formRef = useRef<HTMLFormElement>(null);

  async function clientAction(formData: FormData) {
    const res = await addComment(slug, formData);
    if (res.error) {
      toast.error(res.error);
    } else {
      formRef.current?.reset(); // Clear the input instantly
    }
  }

  return (
    <form ref={formRef} action={clientAction} className="flex gap-2">
      <input 
        type="text" 
        name="author_name" 
        placeholder="Your name" 
        required 
        className="w-1/3 rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-sm focus:border-neutral-900 focus:outline-none" 
      />
      <input 
        type="text" 
        name="message" 
        placeholder="Type a message..." 
        required 
        className="flex-1 rounded-xl border border-neutral-200 bg-neutral-50 p-3 text-sm focus:border-neutral-900 focus:outline-none" 
      />
      <button type="submit" className="rounded-xl bg-neutral-900 text-white px-6 py-3 text-sm font-semibold hover:bg-neutral-800">
        Send
      </button>
    </form>
  );
}