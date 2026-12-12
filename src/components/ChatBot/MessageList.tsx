'use client';

import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import { Message } from './types';
import TypingIndicator from './TypingIndicator';
import ActionButton from './ActionButton';

interface MessageListProps {
  messages: Message[];
  isTyping: boolean;
}

const MessageList = ({ messages, isTyping }: MessageListProps) => {
  return (
    <>
      {messages.map((message) => (
        <motion.div
          key={message.id}
          initial={{ opacity: 0, y: 10, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.3 }}
          className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-[85%] ${
              message.role === 'user'
                ? 'bg-accent text-accent-contrast'
                : 'bg-surface-2 text-fg-strong'
            } rounded-2xl px-4 py-3`}
          >
            {/* Message content */}
            <div className="prose prose-sm max-w-none text-sm">
              <ReactMarkdown
                components={{
                  p: ({ children }) => (
                    <p className="mb-2 last:mb-0">{children}</p>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-semibold">{children}</strong>
                  ),
                  ul: ({ children }) => (
                    <ul className="mb-2 list-disc space-y-1 pl-4 last:mb-0">
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="mb-2 list-decimal space-y-1 pl-4 last:mb-0">
                      {children}
                    </ol>
                  ),
                  a: ({ href, children }) => (
                    <a
                      href={
                        href && /^(https?:|mailto:|tel:|\/)/.test(href)
                          ? href
                          : undefined
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-accent hover:underline"
                    >
                      {children}
                    </a>
                  ),
                }}
              >
                {message.content}
              </ReactMarkdown>
            </div>

            {/* Action Button */}
            {message.role === 'assistant' && message.action && (
              <ActionButton action={message.action} />
            )}

            {/* Timestamp */}
            <p
              className={`mt-1 text-xs ${
                message.role === 'user' ? 'opacity-70' : 'text-muted'
              }`}
            >
              {new Date(message.timestamp).toLocaleTimeString('en-US', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
          </div>
        </motion.div>
      ))}

      {/* Typing Indicator */}
      {isTyping && <TypingIndicator />}
    </>
  );
};

export default MessageList;
