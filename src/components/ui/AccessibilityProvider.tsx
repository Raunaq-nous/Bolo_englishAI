'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export type TextSize = 'normal' | 'large' | 'extra-large';
export type Lang = 'hi' | 'en';
export type Theme = 'auto' | 'light' | 'dark';

interface Settings {
  lang: Lang;
  theme: Theme;
  fontSize: TextSize;
  highContrast: boolean;
  soundSpeed: number;
}

const START: Settings = { lang: 'hi', theme: 'auto', fontSize: 'normal', highContrast: false, soundSpeed: 0.85 };
const KEY = 'bolo_settings';

interface Ctx extends Settings {
  set: (change: Partial<Settings>) => void;
  /** Picks the Hindi or the English words for the interface. */
  t: (hi: string, en: string) => string;
  /** Shows a short message at the bottom of the screen. */
  tell: (message: string) => void;
}

const Context = createContext<Ctx | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<Settings>(START);
  const [toast, setToast] = useState('');

  useEffect(() => {
    let next = { ...START };
    try {
      const old = localStorage.getItem('linguaflow_a11y');
      if (old) next = { ...next, ...JSON.parse(old), highContrast: false };
      const saved = localStorage.getItem(KEY);
      if (saved) next = { ...next, ...JSON.parse(saved) };
    } catch {
      // keep the defaults
    }
    const asked = new URLSearchParams(window.location.search).get('ui');
    if (asked === 'en' || asked === 'hi') next.lang = asked;
    setS(next);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const dark = window.matchMedia('(prefers-color-scheme: dark)');
    const paint = () => {
      root.dataset.theme = s.theme === 'auto' ? (dark.matches ? 'dark' : 'light') : s.theme;
      root.dataset.text = s.fontSize;
      root.dataset.contrast = s.highContrast ? 'more' : 'normal';
      root.lang = s.lang;
    };
    paint();
    dark.addEventListener('change', paint);
    return () => dark.removeEventListener('change', paint);
  }, [s]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(''), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const set = useCallback((change: Partial<Settings>) => {
    setS((now) => {
      const next = { ...now, ...change };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        // private window: the setting lasts for this visit
      }
      return next;
    });
  }, []);

  const t = useCallback((hi: string, en: string) => (s.lang === 'hi' ? hi : en), [s.lang]);

  return (
    <Context.Provider value={{ ...s, set, t, tell: setToast }}>
      {children}
      <div aria-live="polite">{toast && <p className="toast">{toast}</p>}</div>
    </Context.Provider>
  );
}

export function useAccessibility() {
  const context = useContext(Context);
  if (!context) throw new Error('useAccessibility must be used within an AccessibilityProvider');
  return context;
}
