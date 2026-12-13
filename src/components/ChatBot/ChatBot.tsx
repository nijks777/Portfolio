'use client';

import { useRef, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import ChatIcon from './ChatIcon';
import ChatWindow from './ChatWindow';
import { Message } from './types';
import { presetResponses } from './presetResponses';

interface ChatBotProps {
  /** First name shown in the chat header. */
  ownerName: string;
  /** Live experience, e.g. "2 years 10 months", for the written answers. */
  experience: string;
  /** True when the server has an AI key, so free-text questions work. */
  aiEnabled: boolean;
}

const newId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const ChatBot = ({ ownerName, experience, aiEnabled }: ChatBotProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const pending = useRef<AbortController | null>(null);

  const reply = (content: string, action?: Message['action']) =>
    setMessages((prev) => [
      ...prev,
      {
        id: newId(),
        role: 'assistant',
        content,
        timestamp: new Date().toISOString(),
        action,
      },
    ]);

  const handleSendMessage = async (content: string) => {
    if (isTyping) return;
    const userMessage: Message = {
      id: newId(),
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };
    const history = [...messages, userMessage];
    setMessages(history);
    setIsTyping(true);

    const found = presetResponses[content];
    const preset = found && {
      ...found,
      content: found.content.replaceAll('{experience}', experience),
    };
    const action = preset?.action as Message['action'];

    // Without an AI key the widget answers only the preset questions.
    if (!aiEnabled) {
      setTimeout(() => {
        reply(
          preset
            ? preset.content
            : 'I can only answer the suggested questions here. For anything else, the contact page is the fastest way to reach me.',
          action
        );
        setIsTyping(false);
      }, 500);
      return;
    }

    const controller = new AbortController();
    pending.current = controller;
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          messages: history.map(({ role, content }) => ({ role, content })),
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        reply?: string;
        error?: string;
      };
      if (res.ok && data.reply) {
        reply(data.reply, action);
      } else if (preset) {
        // Fall back to the written answer if the AI is unavailable.
        reply(preset.content, action);
      } else {
        reply(
          data.error ??
            'The assistant is unavailable right now. Please try the contact page.'
        );
      }
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        reply(
          preset?.content ??
            'Something went wrong reaching the assistant. Please try again.',
          action
        );
      }
    } finally {
      if (pending.current === controller) pending.current = null;
      setIsTyping(false);
    }
  };

  const reset = () => {
    pending.current?.abort();
    pending.current = null;
    setIsTyping(false);
    setMessages([]);
  };

  const handleClose = () => {
    setIsOpen(false);
    // Start fresh next time so the suggested questions show again.
    reset();
  };

  return (
    <>
      <ChatIcon isOpen={isOpen} onClick={() => (isOpen ? handleClose() : setIsOpen(true))} />
      <AnimatePresence>
        {isOpen && (
          <ChatWindow
            ownerName={ownerName}
            aiEnabled={aiEnabled}
            messages={messages}
            isTyping={isTyping}
            onSendMessage={handleSendMessage}
            onClose={handleClose}
            onClearHistory={reset}
          />
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatBot;
