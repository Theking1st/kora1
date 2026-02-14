'use client';

import { Moon, Sun } from 'lucide-react';
import { Button } from '../ui/Button';
import { useTheme } from '../../hooks/useTheme';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggleTheme}
      className={`
        transition-all duration-300
        ${theme === 'dark' 
          ? 'text-white/80 hover:text-white hover:bg-white/10' 
          : 'text-gray-800 hover:text-gray-900 hover:bg-gray-100'
        }
      `}
    >
      {theme === 'dark' ? (
        <Sun className="w-5 h-5" />
      ) : (
        <Moon className="w-5 h-5" />
      )}
    </Button>
  );
};

export { ThemeToggle };
