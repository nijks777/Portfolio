'use client';

import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { RotateCcw, Sparkles, X } from 'lucide-react';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import PresetMessages from './PresetMessages';
import { Message } from './types';

interface ChatWindowProps {
  ownerName: string;
  aiEnabled: boolean;
  messages: Message[];
  isTyping: boolean;
  onSendMessage: (message: string) => void;
  onClose: () => void;
  onClearHistory: () => void;
}

const ChatWindow = ({
  ownerName,
  aiEnabled,
  messages,
  isTyping,
  onSendMessage,
  onClose,
  onClearHistory,
}: ChatWindowProps) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  return (
    <motion.div
      role="dialog"
      aria-label={`Ask about ${ownerName}`}
      initial={{ opacity: 0, y: 20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.97 }}
      transition={{ duration: 0.2 }}
      className="border-border bg-surface fixed right-3 bottom-20 left-3 z-40 flex h-[min(620px,calc(100dvh-7rem))] flex-col overflow-hidden rounded-2xl border shadow-2xl sm:right-6 sm:bottom-24 sm:left-auto sm:w-[400px]"
    >
      <div className="border-border flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="bg-accent-soft text-accent flex h-9 w-9 items-center justify-center rounded-full">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-fg-strong text-sm font-semibold">
              Ask about {ownerName}
            </h3>
            <p className="text-muted text-xs">
              {aiEnabled
                ? 'Answers come from this portfolio and resume'
                : 'Most asked questions'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {messages.length > 0 && (
            <button
              onClick={onClearHistory}
              className="text-muted hover:text-fg-strong hover:bg-surface-hover cursor-pointer rounded-lg p-2 transition-colors"
              aria-label="Start over"
              title="Start over"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          )}
          <button
            onClick={onClose}
            className="text-muted hover:text-fg-strong hover:bg-surface-hover cursor-pointer rounded-lg p-2 transition-colors"
            aria-label="Close chat"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto p-4" aria-live="polite">
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <h4 className="text-fg-strong mb-1 text-base font-semibold">
              Hi, what would you like to know?
            </h4>
            <p className="text-muted mb-5 max-w-xs text-sm">
              Pick a question{aiEnabled ? ' or type your own below' : ''}.
            </p>
            <PresetMessages onSelectMessage={onSendMessage} />
          </div>
        ) : (
          <>
            <MessageList messages={messages} isTyping={isTyping} />
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {aiEnabled && (
        <div className="border-border border-t p-3">
          <MessageInput onSendMessage={onSendMessage} disabled={isTyping} />
        </div>
      )}
    </motion.div>
  );
};

export default ChatWindow;
