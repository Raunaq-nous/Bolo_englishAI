'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sun, BookOpen, Mic, MessageCircle, User, Settings } from 'lucide-react';
import { useAccessibility } from './ui/AccessibilityProvider';

const TABS = [
  { href: '/', hi: 'आज', en: 'Today', icon: Sun, has: ['/'] },
  { href: '/classroom', hi: 'सीखें', en: 'Learn', icon: BookOpen, has: ['/classroom', '/rules', '/grammar', '/learn'] },
  { href: '/voice', hi: 'बोलें', en: 'Speak', icon: Mic, has: ['/voice', '/translate-coach'] },
  { href: '/scenarios', hi: 'बातचीत', en: 'Talk', icon: MessageCircle, has: ['/scenarios', '/roleplay'] },
  { href: '/dashboard', hi: 'मेरा', en: 'Mine', icon: User, has: ['/dashboard', '/vocabulary', '/settings', '/install'] },
];

export function Mark() {
  return (
    <span className="mark">
      <span className="en" lang="en">Bolo</span>
      <span className="ln" />
      <span className="hi" lang="hi">बोलो</span>
    </span>
  );
}

/** The address without a closing slash, so it matches the links whichever way the site is served. */
const usePath = () => usePathname().replace(/index\.html$/, '').replace(/(.)\/$/, '$1');

function useHere() {
  const path = usePath();
  return (tab: (typeof TABS)[number]) =>
    tab.has.some((p) => (p === '/' ? path === '/' : path === p || path.startsWith(`${p}/`))) ? ('page' as const) : undefined;
}

export function TopBar() {
  const { t, lang, set } = useAccessibility();
  const here = useHere();
  return (
    <header className="top">
      <a className="skip" href="#main">{t('सीधे काम पर जाएँ', 'Skip to content')}</a>
      <div className="wrap top-in">
        <Link href="/" className="brand" aria-label="Bolo English"><Mark /></Link>
        <nav className="tabs" aria-label={t('मुख्य', 'Main')}>
          {TABS.map((tab) => (
            <Link key={tab.href} href={tab.href} aria-current={here(tab)}>{t(tab.hi, tab.en)}</Link>
          ))}
        </nav>
        <div className="top-tools">
          <div className="lang" role="group" aria-label={t('ऐप की भाषा', 'App language')}>
            <button type="button" lang="hi" aria-label="हिंदी" aria-pressed={lang === 'hi'} onClick={() => set({ lang: 'hi' })}>अ</button>
            <button type="button" lang="en" aria-label="English" aria-pressed={lang === 'en'} onClick={() => set({ lang: 'en' })}>A</button>
          </div>
          <Link href="/settings" className="icon-btn" aria-label={t('अक्षर, आवाज़ और रंग', 'Text, sound and colour')}><Settings size={22} aria-hidden /></Link>
        </div>
      </div>
    </header>
  );
}

export function BottomBar() {
  const { t } = useAccessibility();
  const here = useHere();
  return (
    <nav className="bottom" aria-label={t('मुख्य', 'Main')}>
      {TABS.map((tab) => (
        <Link key={tab.href} href={tab.href} aria-current={here(tab)}>
          <tab.icon size={24} aria-hidden />
          {t(tab.hi, tab.en)}
        </Link>
      ))}
    </nav>
  );
}

const SECTIONS = {
  learn: [
    { href: '/classroom', hi: 'पहला कदम', en: 'First steps' },
    { href: '/rules', hi: '22 नियम', en: 'The 22 rules' },
    { href: '/learn', hi: 'कहावतें और वाक्य', en: 'Sayings and sentences' },
  ],
  speak: [
    { href: '/voice', hi: 'कुछ भी बोलिए', en: 'Say anything' },
    { href: '/translate-coach', hi: 'हिंदी से अंग्रेज़ी', en: 'Hindi to English' },
  ],
  talk: [
    { href: '/scenarios', hi: 'रोज़ की बातें', en: 'Everyday' },
    { href: '/roleplay', hi: 'विदेश में', en: 'Abroad' },
  ],
  mine: [
    { href: '/dashboard', hi: 'मेरी प्रगति', en: 'My progress' },
    { href: '/vocabulary', hi: 'मेरे शब्द', en: 'My words' },
    { href: '/settings', hi: 'सेटिंग', en: 'Settings' },
  ],
};

export function SubTabs({ of }: { of: keyof typeof SECTIONS }) {
  const { t } = useAccessibility();
  const path = usePath();
  return (
    <nav className="sub" aria-label={t('इस हिस्से में', 'In this section')}>
      {SECTIONS[of].map((s) => (
        <Link key={s.href} href={s.href} aria-current={path === s.href || path.startsWith(`${s.href}/`) || (s.href === '/rules' && path === '/grammar') || (s.href === '/settings' && path === '/install') ? 'page' : undefined}>
          {t(s.hi, s.en)}
        </Link>
      ))}
    </nav>
  );
}

export function Head({ hi, en, subHi, subEn }: { hi: string; en: string; subHi?: string; subEn?: string }) {
  const { t } = useAccessibility();
  return (
    <div className="page-head">
      <h1>{t(hi, en)}</h1>
      {subHi && <p className="lead muted">{t(subHi, subEn || '')}</p>}
    </div>
  );
}

export function Foot() {
  const { t } = useAccessibility();
  return (
    <footer className="wrap foot">
      <p>{t('Bolo English. एक लाइन, दो भाषाएँ।', 'Bolo English. One line, two languages.')}</p>
    </footer>
  );
}
