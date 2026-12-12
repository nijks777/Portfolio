'use client';

import { motion } from 'framer-motion';
import { MessageCircle, X } from 'lucide-react';

interface ChatIconProps {
  isOpen: boolean;
  onClick: () => void;
}

const ChatIcon = ({ isOpen, onClick }: ChatIconProps) => {
  return (
    <motion.button
      onClick={onClick}
      aria-label={isOpen ? 'Close chat' : 'Ask about my work'}
      className="bg-accent text-accent-contrast fixed right-4 bottom-4 z-50 flex h-14 w-14 cursor-pointer items-center justify-center rounded-full shadow-lg ring-accent-soft ring-4 transition-shadow hover:shadow-xl sm:right-6 sm:bottom-6"
      whileHover={{ scale: 1.06 }}
      whileTap={{ scale: 0.95 }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
    >
      <motion.span
        key={isOpen ? 'close' : 'open'}
        initial={{ rotate: -90, opacity: 0 }}
        animate={{ rotate: 0, opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {isOpen ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </motion.span>
    </motion.button>
  );
};

export default ChatIcon;
