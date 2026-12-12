'use client';

import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

interface ActionButtonProps {
  action: 'contact' | 'view-resume' | 'projects';
}

const ActionButton = ({ action }: ActionButtonProps) => {
  const router = useRouter();

  const handleClick = () => {
    if (action === 'contact') {
      router.push('/contact');
    } else if (action === 'view-resume') {
      router.push('/resume');
    } else if (action === 'projects') {
      router.push('/projects');
    }
  };

  const buttonConfig = {
    contact: {
      label: 'Contact Me',
      icon: '📧',
    },
    'view-resume': {
      label: 'View Resume',
      icon: '📄',
    },
    projects: {
      label: 'View Projects',
      icon: '🚀',
    },
  };

  const config = buttonConfig[action];

  return (
    <motion.button
      onClick={handleClick}
      className="border-border-strong text-fg-strong hover:border-accent hover:text-accent mt-3 flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
    >
      <span>{config.icon}</span>
      <span>{config.label}</span>
      <svg
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 5l7 7-7 7"
        />
      </svg>
    </motion.button>
  );
};

export default ActionButton;
