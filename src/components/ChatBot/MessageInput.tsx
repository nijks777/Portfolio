'use client';

import { useRef, useState, KeyboardEvent } from 'react';
import { SendHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MessageInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

const MAX = 600;

const MessageInput = ({ onSendMessage, disabled }: MessageInputProps) => {
  const [message, setMessage] = useState('');
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const canSend = !disabled && message.trim().length > 0;

  const handleSend = () => {
    if (!canSend) return;
    onSendMessage(message.trim());
    setMessage('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex items-end gap-2">
      <label className="sr-only" htmlFor="chat-input">
        Your question
      </label>
      <textarea
        id="chat-input"
        ref={inputRef}
        value={message}
        maxLength={MAX}
        onChange={(e) => setMessage(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Ask about experience, projects, skills..."
        rows={1}
        className="bg-surface-2 text-fg-strong placeholder:text-muted border-border focus:border-accent max-h-32 min-h-[44px] flex-1 resize-none rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none"
      />
      <button
        type="button"
        onClick={handleSend}
        disabled={!canSend}
        aria-label="Send"
        className={cn(
          'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors',
          canSend
            ? 'bg-accent text-accent-contrast cursor-pointer'
            : 'bg-surface-2 text-muted cursor-not-allowed'
        )}
      >
        <SendHorizontal className="h-5 w-5" />
      </button>
    </div>
  );
};

export default MessageInput;
