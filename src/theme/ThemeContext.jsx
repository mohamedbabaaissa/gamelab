import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import * as settingsService from '../services/settingsService';
import { DEFAULT_ACCENT, isHex, applyAccent } from './color';

const ThemeContext = createContext(null);

const read = (key) => { try { return localStorage.getItem(key); } catch { return null; } };
const write = (key, value) => { try { localStorage.setItem(key, value); } catch { /* ignore */ } };

const systemDark = () => typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => {
    const saved = read('gl_theme');
    return saved === 'dark' || saved === 'light' ? saved : systemDark() ? 'dark' : 'light';
  });
  // The admin panel is always light: the dark theme is for customers.
  const forceLight = useLocation().pathname.startsWith('/admin');

  useEffect(() => {
    const root = document.documentElement;
    if (mode === 'dark' && !forceLight) root.setAttribute('data-theme', 'dark');
    else root.removeAttribute('data-theme');
  }, [mode, forceLight]);

  // Accent colour chosen by the store owner (same for every visitor).
  useEffect(() => {
    let alive = true;
    settingsService.getPublicStorefront()
      .then((s) => {
        if (!alive) return;
        const hex = isHex(s?.accentColor) ? s.accentColor : DEFAULT_ACCENT;
        applyAccent(hex);
      })
      .catch(() => { /* keep whatever the page already has */ });
    return () => { alive = false; };
  }, []);

  const toggle = useCallback(() => {
    setMode((m) => {
      const next = m === 'dark' ? 'light' : 'dark';
      write('gl_theme', next);
      return next;
    });
  }, []);

  const value = useMemo(() => ({ mode, isDark: mode === 'dark' && !forceLight, toggle }), [mode, forceLight, toggle]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
