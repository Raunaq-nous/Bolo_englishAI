'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import SpeakBox from '@/components/SpeakBox';
import Pair, { WordLine } from '@/components/Pair';
import Week, { useProgress } from '@/components/Week';
import { PICTURES } from '@/lib/pictures';
import { ORAL_CHALLENGES } from '@/lib/translate-engine';
import { useAccessibility } from '@/components/ui/AccessibilityProvider';

const TALKS = [
  { slug: 'sabzi-mandi', hi: 'सब्ज़ी मंडी', en: 'At the vegetable market', withHi: 'रमेश भैया के साथ', withEn: 'With Ramesh Bhaiya' },
  { slug: 'clinic-visit', hi: 'डॉक्टर के पास', en: 'At the doctor', withHi: 'डॉ. नेहा शर्मा के साथ', withEn: 'With Dr. Neha Sharma' },
  { slug: 'family-chat', hi: 'पोते से बात', en: 'Talking with your grandson', withHi: 'आरव के साथ', withEn: 'With Aarav' },
];

export default function TodayPage() {
  const { t } = useAccessibility();
  const { stats, reload } = useProgress();
  const [day, setDay] = useState(0);
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);

  // One sentence a day, the easy ones first in the list
  useEffect(() => setDay(Math.floor(Date.now() / 86400000) % ORAL_CHALLENGES.length), []);
  const today = useMemo(() => ORAL_CHALLENGES[day], [day]);

  const check = async (text: string) => {
    setBusy(true);
    setSaid(text);
    try {
      await fetch('/api/translate-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'verify', hindiText: today.hindiPrompt, targetEnglish: today.idealEnglish, userAttempt: text }),
      });
      reload();
    } catch {
      // the comparison below works without the server
    } finally {
      setBusy(false);
    }
  };

  const next = () => {
    setSaid('');
    setDay((day + 1) % ORAL_CHALLENGES.length);
  };

  return (
    <div className="stack lg">
      <section className="split">
        <div className="hello">
          <h1>{t('आज एक वाक्य अंग्रेज़ी में बोलिए।', 'Say one sentence in English today.')}</h1>
          <Pair big hush={!said} en={said ? today.idealEnglish : t('अंग्रेज़ी में कैसे कहेंगे?', 'How would you say this?')} hi={today.hindiPrompt} read={said ? today.phoneticHindi : null} />
          {said ? (
            <div className="stack">
              <WordLine target={today.idealEnglish} said={said} />
              <div className="row">
                <button type="button" className="btn" onClick={() => setSaid('')}>{t('फिर से बोलिए', 'Say it again')}</button>
                <button type="button" className="btn plain" onClick={next}>{t('दूसरा वाक्य', 'Another sentence')}</button>
              </div>
            </div>
          ) : (
            <>
              <p className="muted">
                {t('मदद: ', 'Hints: ')}
                {today.hints?.map((h, i) => (
                  <span key={h.word}>{i > 0 && ', '}<strong lang="en">{h.word}</strong> <span lang="hi">({h.hindiMeaning})</span></span>
                ))}
              </p>
              <SpeakBox onSaid={check} busy={busy} prompt={t('दबाकर अंग्रेज़ी में बोलिए', 'Press and say it in English')} />
            </>
          )}
        </div>
        <div className="stack">
          <figure className="face hello">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span className="face"><img src="/pictures/didi.webp" width={1024} height={1024} alt={t('आरती दीदी, आपकी टीचर', 'Aarti Didi, your teacher')} /></span>
          </figure>
          <div>
            <h2>{t('मैं आरती दीदी हूँ।', 'I am Aarti Didi.')}</h2>
            <p className="muted">
              {t('ग़लती से मत डरिए। जो शब्द छूटेगा, मैं दिखा दूँगी, और आप फिर से बोल लेंगे।', 'Do not worry about mistakes. If you miss a word I will show you, and you can say it again.')}
            </p>
            <Link className="link" href="/voice">{t('अपने मन की बात बोलिए', 'Say something of your own')}</Link>
          </div>
        </div>
      </section>

      {stats && (
        <section className="stack">
          <div className="row apart">
            <h2>{t('आपका हफ़्ता', 'Your week')}</h2>
            <Link className="link" href="/dashboard">{t('पूरी प्रगति', 'All my progress')}</Link>
          </div>
          <Week week={stats.week} />
        </section>
      )}

      <section className="stack">
        <h2>{t('इसके बाद', 'After that')}</h2>
        <ul className="list">
          <li>
            <Link className="go" href="/classroom">
              <span className="n">1</span>
              <span>
                <span className="t">{t('शब्द जोड़कर वाक्य बनाइए', 'Put words in order')}</span>
                <span className="d">{t('अंग्रेज़ी में काम का शब्द बीच में आता है।', 'In English the action word comes in the middle.')}</span>
              </span>
              <ArrowRight aria-hidden />
            </Link>
          </li>
          <li>
            <Link className="go" href="/rules">
              <span className="n">2</span>
              <span>
                <span className="t">{t('एक नियम समझिए', 'Learn one rule')}</span>
                <span className="d">{t('कुल 22 नियम हैं। हर एक घर की मिसाल से समझाया है।', 'There are 22, each explained with something from home.')}</span>
              </span>
              <ArrowRight aria-hidden />
            </Link>
          </li>
          <li>
            <Link className="go" href="/scenarios">
              <span className="n">3</span>
              <span>
                <span className="t">{t('किसी से बात कीजिए', 'Talk with someone')}</span>
                <span className="d">{t('मंडी, डॉक्टर, परिवार। असली जगहों की बातें।', 'The market, the doctor, the family. Real places.')}</span>
              </span>
              <ArrowRight aria-hidden />
            </Link>
          </li>
        </ul>
      </section>

      <section className="stack">
        <div className="row apart">
          <h2>{t('किससे बात करेंगे?', 'Who will you talk to?')}</h2>
          <Link className="link" href="/scenarios">{t('सभी बातें', 'All talks')}</Link>
        </div>
        <div className="cards">
          {TALKS.map((s) => (
            <Link key={s.slug} className="card" href={`/scenarios/${s.slug}`}>
              <span className="pic">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={PICTURES[s.slug]} alt="" width={1536} height={1024} loading="lazy" />
              </span>
              <span className="t">{t(s.hi, s.en)}</span>
              <span className="muted">{t(s.withHi, s.withEn)}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
