'use client';

import ChatWindow from '@/components/ChatWindow';
import Link from 'next/link';

interface ChatClientProps {
  userId: string;
  partnerId: string;
  partnerName: string;
}

export default function ChatClient({
  userId,
  partnerId,
  partnerName,
}: ChatClientProps) {
  return (
    <div className="flex flex-1 flex-col">
      <div className="border-b border-rose-light/30 bg-white/70 px-4 py-3 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-lg text-warm-muted hover:text-rose-dark">
            ←
          </Link>
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            <span className="text-sm font-semibold text-warm-brown">
              {partnerName}
            </span>
          </div>
        </div>
      </div>
      <ChatWindow userId={userId} partnerId={partnerId} />
    </div>
  );
}
