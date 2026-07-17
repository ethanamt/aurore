'use client';

import { useEffect, useRef, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import ChatBubble from './ChatBubble';
import type { Message } from '@/types/database.types';

interface ChatWindowProps {
  userId: string;
  partnerId: string;
}

export default function ChatWindow({ userId, partnerId }: ChatWindowProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const supabase = createClient();

    void (async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .or(
          `and(sender_id.eq.${userId},recipient_id.eq.${partnerId}),and(sender_id.eq.${partnerId},recipient_id.eq.${userId})`,
        )
        .order('created_at', { ascending: true })
        .limit(100);

      if (data) setMessages(data);
      scrollToBottom();
    })();

    const channel = supabase
      .channel('chat-messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `recipient_id=eq.${userId}`,
        },
        (payload) => {
          const m = payload.new as Message;
          setMessages((prev) => [...prev, m]);
          scrollToBottom();
          void supabase
            .from('messages')
            .update({ read_at: new Date().toISOString() })
            .eq('id', m.id)
            .is('read_at', null);
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `sender_id=eq.${userId}`,
        },
        (payload) => {
          const m = payload.new as Message;
          setMessages((prev) => [...prev, m]);
          scrollToBottom();
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages',
          filter: `sender_id=eq.${userId}`,
        },
        (payload) => {
          const m = payload.new as Message;
          setMessages((prev) =>
            prev.map((msg) => (msg.id === m.id ? m : msg)),
          );
        },
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [userId, partnerId]);

  function scrollToBottom() {
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  }

  async function handleSend() {
    const text = input.trim();
    if (!text || sending) return;
    setSending(true);

    try {
      await fetch('/api/messages/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: text, recipient_id: partnerId }),
      });
      setInput('');
      scrollToBottom();
    } catch (e) {
      console.error('Failed to send message', e);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
        {messages.length === 0 && (
          <div className="py-12 text-center">
            <p className="text-sm text-warm-muted/50">
              Envoyez votre premier message 💌
            </p>
          </div>
        )}
        {messages.map((msg) => (
          <ChatBubble
            key={msg.id}
            content={msg.content}
            time={msg.created_at}
            isMine={msg.sender_id === userId}
            readAt={msg.read_at}
          />
        ))}
        <div ref={bottomRef} />
      </div>

      <div className="border-t border-rose-light/30 bg-white/80 px-4 pb-[max(env(safe-area-inset-bottom,8px),8px)] pt-3 backdrop-blur-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={140}
            placeholder="Écris un message…"
            className="flex-1 rounded-xl border border-rose-light/50 bg-white px-4 py-2.5 text-sm text-warm-brown placeholder-warm-muted/30 outline-none transition-colors focus:border-rose"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="rounded-xl bg-gradient-to-r from-rose to-rose-dark px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-90 disabled:opacity-40"
          >
            Envoyer
          </button>
        </form>
      </div>
    </div>
  );
}
