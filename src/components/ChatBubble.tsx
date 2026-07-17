'use client';

import { motion } from 'framer-motion';
import { formatRelativeTime } from '@/lib/timezone';

interface ChatBubbleProps {
  content: string;
  time: string;
  isMine: boolean;
  readAt: string | null;
}

export default function ChatBubble({
  content,
  time,
  isMine,
  readAt,
}: ChatBubbleProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
          isMine
            ? 'rounded-br-sm bg-gradient-to-br from-rose to-rose-dark text-white'
            : 'rounded-bl-sm border border-rose-light/40 bg-white text-warm-brown'
        }`}
      >
        <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">
          {content}
        </p>
        <div
          className={`mt-1 flex items-center gap-1 ${
            isMine ? 'justify-end' : 'justify-start'
          }`}
        >
          <span className={`text-[10px] ${isMine ? 'text-white/60' : 'text-warm-muted/50'}`}>
            {formatRelativeTime(time)}
          </span>
          {isMine && (
            <span className={`text-[10px] ${readAt ? 'text-white/90' : 'text-white/40'}`}>
              {readAt ? '✓✓' : '✓'}
            </span>
          )}
        </div>
      </div>
    </motion.div>
  );
}
