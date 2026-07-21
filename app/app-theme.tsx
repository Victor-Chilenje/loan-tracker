import React, { createContext, useContext, useEffect, useState } from 'react';
import { Appearance } from 'react-native';

type ThemeChoice = 'light' | 'dark' | 'system';

type AppThemeContextValue = {
  themeChoice: ThemeChoice;
  setThemeChoice: (t: ThemeChoice) => void;
};

const AppThemeContext = createContext<AppThemeContextValue | undefined>(undefined);

export function AppThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeChoice, setThemeChoice] = useState<ThemeChoice>('system');

  // If using 'system', we keep the current system preference available via Appearance
  useEffect(() => {
    const sub = Appearance.addChangeListener(() => {
      // trigger re-render on system change if using system
      setThemeChoice(prev => (prev === 'system' ? 'system' : prev));
    });
    return () => sub.remove();
  }, []);

  return (
    <AppThemeContext.Provider value={{ themeChoice, setThemeChoice }}>{children}</AppThemeContext.Provider>
  );
}

export function useAppTheme() {
  const ctx = useContext(AppThemeContext);
  if (!ctx) throw new Error('useAppTheme must be used within AppThemeProvider');
  return ctx;
}

export function getEffectiveColorScheme(choice: ThemeChoice) {
  if (choice === 'system') return Appearance.getColorScheme() || 'light';
  return choice;
}

export type { ThemeChoice };
