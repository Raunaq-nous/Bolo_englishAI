'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import Week, { useProgress } from '@/components/Week';
import { SubTabs } from '@/components/Shell';
import { useAccessibility } from '@/components/ui/AccessibilityProvider';

const PATH = [
  { href: '/classroom', hi: 'पहला कदम', en: 'First steps', dHi: 'शब्दों का क्रम, और is, am, are, was, were।', dEn: 'Word order, and is, am, are, was, were.' },
  { href: '/scenarios', hi: 'आसान बातें', en: 'Easy talks', dHi: 'मंडी और परिवार से छोटी बातें।', dEn: 'Short talks at the market and with family.' },
  { href: '/translate-coach', hi: 'अपने वाक्य', en: 'Your own sentences', dHi: 'डॉक्टर, संदेश, और विनम्र सवाल।', dEn: 'The doctor, messages and polite questions.' },
  { href: '/learn', hi: 'कहावतें और लंबे वाक्य', en: 'Sayings and longer sentences', dHi: 'स्कूल की मीटिंग, सफ़र और फ़ोन की बातें।', dEn: 'School meetings, travel and phone calls.' },
];

export default function MinePage() {
  const { t } = useAccessibility();
  const { stats, recent, state } = useProgress();
  if (state === 'loading') return <p className="wait">{t('आ रहा है…', 'Loading…')}</p>;
  return (
    <>
      <SubTabs of="mine" />
      {!stats ? (
        <div className="stack narrow">
          <h1>{t('प्रगति अभी नहीं दिखी।', 'Your progress did not load.')}</h1>
          <p>{t('थोड़ी देर में पेज फिर से खोलिए। आपका अभ्यास सुरक्षित है।', 'Open the page again in a moment. Your practice is safe.')}</p>
        </div>
      ) : (
        <div className="stack lg">
          <section className="stack">
            <h1>{stats.isTrial ? t('यह एक नमूना है।', 'This is a sample.') : t(`${stats.userName} जी, नमस्ते।`, `Hello, ${stats.userName}.`)}</h1>
            {stats.isTrial && (
              <div className="note stack sm">
                <p>{t('अभी आप शांति देवी के नाम से देख रहे हैं। यह सबके लिए खुला नमूना है, इसलिए यहाँ निजी बात मत लिखिए।', 'You are looking at Shanti Devi, a sample learner shared by everyone. Please do not write anything private here.')}</p>
                <div className="row">
                  <Link className="btn" href="/register">{t('अपना खाता बनाइए', 'Make your own')}</Link>
                  <Link className="btn plain" href="/login">{t('खाता है', 'I have one')}</Link>
                </div>
              </div>
            )}
            <Week week={stats.week} />
          </section>
          <section className="stack">
            <h2>{t('अब तक', 'So far')}</h2>
            <dl className="facts">
              <div><dt>{t('लगातार दिन', 'Days in a row')}</dt><dd>{stats.streakCount}</dd></div>
              <div><dt>{t('बातचीत शुरू की', 'Talks started')}</dt><dd>{stats.totalSessions}</dd></div>
              <div><dt>{t('सहेजे हुए शब्द', 'Words saved')}</dt><dd>{stats.totalVocabCount}</dd></div>
              <div><dt>{t('अंक', 'Points')}</dt><dd>{stats.totalPoints}</dd></div>
            </dl>
          </section>
          <section className="stack">
            <h2>{t('आगे का रास्ता', 'The way ahead')}</h2>
            <ol className="list">
              {PATH.map((p, i) => (
                <li key={p.href}>
                  <Link className="go" href={p.href}>
                    <span className="n">{i + 1}</span>
                    <span><span className="t">{t(p.hi, p.en)}</span><span className="d">{t(p.dHi, p.dEn)}</span></span>
                    <ArrowRight aria-hidden />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
          {recent.length > 0 && (
            <section className="stack">
              <h2>{t('पिछली बातें', 'Your last talks')}</h2>
              <ul className="list">
                {recent.map((r: any) => (
                  <li key={r.id}>
                    <Link className="go" style={{ gridTemplateColumns: 'minmax(0,1fr) auto' }} href={`/scenarios/${r.scenario?.slug || r.scenarioId}`}>
                      <span>
                        <span className="t">{t(r.scenario?.titleHindi, r.scenario?.title)}</span>
                        <span className="d">{t(`${r._count?.messages || 0} वाक्य`, `${r._count?.messages || 0} lines`)}</span>
                      </span>
                      <ArrowRight aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </>
  );
}
