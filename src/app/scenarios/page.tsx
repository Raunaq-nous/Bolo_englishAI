'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Levels from '@/components/Levels';
import { Head, SubTabs } from '@/components/Shell';
import { useAccessibility } from '@/components/ui/AccessibilityProvider';
import { PICTURES } from '@/lib/pictures';
import { FALLBACK_SCENARIOS } from '@/lib/scenarios';
import { levelName, Level } from '@/lib/curriculum';

export default function TalksPage() {
  const { t } = useAccessibility();
  const [all, setAll] = useState<any[]>(FALLBACK_SCENARIOS);
  const [level, setLevel] = useState<Level>('all');
  useEffect(() => {
    fetch('/api/scenarios')
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => d.scenarios?.length && setAll(d.scenarios))
      .catch(() => {});
  }, []);
  const shown = all.filter((s) => level === 'all' || s.difficulty.toLowerCase() === level);
  return (
    <>
      <SubTabs of="talk" />
      <Head hi="आज किससे बात करेंगे?" en="Who will you talk to today?" subHi="वे अंग्रेज़ी में बोलेंगे। आप जितना आए उतना बोलिए, हिंदी के शब्द भी चलेंगे।" subEn="They speak English. Say as much as you can. Hindi words are fine too." />
      <div style={{ marginBottom: '2.5rem' }}><Levels value={level} onPick={setLevel} has={all.map((s) => s.difficulty)} /></div>
      <div className="cards">
        {shown.map((s) => (
          <Link key={s.slug} className="card" href={`/scenarios/${s.slug}`}>
            <span className="pic">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {PICTURES[s.slug] && <img src={PICTURES[s.slug]} alt="" width={1536} height={1024} />}
            </span>
            <span className="t">{t(s.titleHindi, s.title)}</span>
            <span>{t(s.characterNameHindi || s.characterName, s.characterName)}</span>
            <span className="muted">{t(s.descriptionHindi, s.description)}</span>
            <span className="muted small">{t(levelName(s.difficulty).hi, levelName(s.difficulty).en)}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
