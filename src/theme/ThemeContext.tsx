// src/theme/ThemeContext.tsx
import React, { createContext, useContext, useState } from 'react';

export interface ThemeColors {
  background: string;
  surface: string;
  surfaceElevated: string;
  primary: string;
  primaryLight: string;
  primaryDark: string;
  text: string;
  card: string;
  textSecondary: string;
  border: string;
  danger: string;
  success: string;
  warning: string;
}

const lightColors: ThemeColors = {
  background: '#F5F3FF',
  surface: '#FFFFFF',
  surfaceElevated: '#EDE9FE',
  primary: '#7C3AED',
  primaryLight: '#A78BFA',
  primaryDark: '#5B21B6',
  text: '#1E1B4B',
  textSecondary: '#6B7280',
  border: '#DDD6FE',
  danger: '#EF4444',
  success: '#10B981',
  warning: '#F59E0B',
  card: '#FFFFFF',
};

const darkColors: ThemeColors = {
  background: '#0F0A1F',
  surface: '#1A1333',
  surfaceElevated: '#261C47',
  primary: '#8B5CF6',
  primaryLight: '#C4B5FD',
  primaryDark: '#6D28D9',
  text: '#F3F4F6',
  textSecondary: '#9CA3AF',
  border: '#3B2D6B',
  danger: '#F87171',
  success: '#34D399',
  warning: '#FBBF24',
  card: '#1E1B2E',
};

interface ThemeContextType {
  isDark: boolean;
  colors: ThemeColors;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  isDark: true,
  colors: darkColors,
  toggleTheme: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isDark, setIsDark] = useState(true);
  const toggleTheme = () => setIsDark((prev) => !prev);
  const colors = isDark ? darkColors : lightColors;

  return (
    <ThemeContext.Provider value={{ isDark, colors, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
