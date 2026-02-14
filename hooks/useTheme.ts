'use client';

import { useState, useEffect } from 'react';

type Theme = 'light' | 'dark';

export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>('dark');
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    // Récupérer le thème depuis localStorage ou la préférence système
    const storedTheme = localStorage.getItem('kora-theme') as Theme | null;
    const systemTheme = window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
    
    const initialTheme = storedTheme || systemTheme;
    setTheme(initialTheme);
    applyTheme(initialTheme);
  }, []);

  const applyTheme = (newTheme: Theme) => {
    const root = document.documentElement;
    
    if (newTheme === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    
    localStorage.setItem('kora-theme', newTheme);
  };

  const toggleTheme = () => {
    const newTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
    applyTheme(newTheme);
    
    // Indiquer que la page s'actualise
    setIsRefreshing(true);
    
    // Actualiser la page pour appliquer le thème partout
    setTimeout(() => {
      window.location.reload();
    }, 300);
  };

  return { theme, toggleTheme, isRefreshing };
};
