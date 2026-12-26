'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Pair from '@/components/Pair';
import Say from '@/components/Say';
import Levels from '@/components/Levels';
import SaveWord from '@/components/SaveWord';
import { Head, SubTabs } from '@/components/Shell';
import { useAccessibility } from '@/components/ui/AccessibilityProvider';
import { levelName, Level } from '@/lib/curriculum';
import { CONVERSATION_TEMPLATES, GRAMMAR_TOPICS, IDIOMS_AND_PHRASES } from '@/lib/learning-hub';
import type { GrammarTopic } from '@/lib/learning-hub';

type Kind = 'sayings' | 'ready' | 'mixups';

const ABOUT: Record<string, { hi: string; en: string }> = {
  All: { hi: 'सब', en: 'All' },
  Everyday: { hi: 'रोज़', en: 'Everyday' },
  Health: { hi: 'सेहत', en: 'Health' },
  Polite: { hi: 'विनम्र', en: 'Polite' },
  'Work & School': { hi: 'काम और स्कूल', en: 'Work and school' },
  Emotions: { hi: 'मन की बात', en: 'Feelings' },
};

export default function LearnPage() {
  const { t } = useAccessibility();
  const [kind, setKind] = useState<Kind>('sayings');
  const [level, setLevel] = useState<Level>('all');
  const pick = <T extends { level: string }>(all: T[]) => (level === 'all' ? all : all.filter((x) => x.level === level));
  const source = kind === 'sayings' ? IDIOMS_AND_PHRASES : kind === 'ready' ? CONVERSATION_TEMPLATES : GRAMMAR_TOPICS;
  return (
    <>
      <SubTabs of="learn" />
      <Head hi="कहावतें और तैयार वाक्य" en="Sayings and ready sentences" subHi="सुनिए, बोलिए, और जो काम का लगे उसे अपने शब्दों में रख लीजिए।" subEn="Listen, say them, and keep the ones you will use." />
      <div className="stack" style={{ marginBottom: '2.5rem' }}>
        <div className="sub" role="tablist" style={{ marginBottom: 0 }}>
          {([['sayings', 'कहावतें', 'Sayings'], ['ready', 'तैयार वाक्य', 'Ready sentences'], ['mixups', 'आम उलझनें', 'Common mix-ups']] as [Kind, string, string][]).map(([id, hi, en]) => (
            <button key={id} type="button" role="tab" aria-selected={kind === id} onClick={() => { setKind(id); setLevel('all'); }}>{t(hi, en)}</button>
          ))}
        </div>
        <Levels value={level} onPick={setLevel} has={(source as { level: string }[]).map((x) => x.level)} />
      </div>
      {kind === 'sayings' && <Sayings list={pick(IDIOMS_AND_PHRASES)} />}
      {kind === 'ready' && <Ready list={pick(CONVERSATION_TEMPLATES)} />}
      {kind === 'mixups' && <Mixups list={pick(GRAMMAR_TOPICS)} />}
      <p style={{ marginTop: '3rem' }}><Link className="link" href="/translate-coach?mode=repeat">{t('सुनकर दोहराने का अभ्यास', 'Practise by listening and repeating')}</Link></p>
    </>
  );
}

function Sayings({ list }: { list: typeof IDIOMS_AND_PHRASES }) {
  const { t } = useAccessibility();
  const [about, setAbout] = useState('All');
  const shown = list.filter((i) => about === 'All' || i.category === about);
  return (
    <div className="stack lg narrow">
      <div className="chips" role="group" aria-label={t('किस बारे में', 'What about')}>
        {Object.entries(ABOUT).map(([id, n]) => <button key={id} type="button" className="chip" aria-pressed={about === id} onClick={() => setAbout(id)}>{t(n.hi, n.en)}</button>)}
      </div>
      {shown.map((i) => (
        <article key={i.id} className="stack sm">
          <Pair big en={i.phrase} hi={i.meaningHindi} read={i.phoneticHindi} />
          <Pair en={i.exampleEnglish} hi={i.exampleHindi} />
          <SaveWord word={i.phrase} meaning={i.meaningHindi} phonetic={i.phoneticHindi} example={i.exampleEnglish} category="Idioms & Phrases" />
        </article>
      ))}
      {!shown.length && <p>{t('इस चुनाव में कुछ नहीं है। दूसरा विषय चुनिए।', 'Nothing here. Pick another subject.')}</p>}
    </div>
  );
}

function Ready({ list }: { list: typeof CONVERSATION_TEMPLATES }) {
  const { t, lang } = useAccessibility();
  const [id, setId] = useState('');
  const now = list.find((x) => x.id === id) || list[0];
  if (!now) return null;
  return (
    <div className="split side">
      <ul className="list">
        {list.map((x) => (
          <li key={x.id}>
            <button type="button" className="go" style={{ gridTemplateColumns: 'minmax(0,1fr)' }} aria-pressed={x.id === now.id} onClick={() => setId(x.id)}>
              <span className="t" style={x.id === now.id ? { color: 'var(--rani)' } : undefined}>{t(x.situationHindi, x.situation)}</span>
              <span className="d">{t(levelName(x.level).hi, levelName(x.level).en)}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="stack">
        <h2>{t(now.situationHindi, now.situation)}</h2>
        {now.phrases.map((p) => (
          <div key={p.english} className="stack sm">
            <Pair en={p.english} hi={p.hindi} read={p.phoneticHindi} />
            {p.tipHindi && lang === 'hi' && <p className="note">{p.tipHindi}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}

function Mixups({ list }: { list: GrammarTopic[] }) {
  return <div className="stack lg narrow">{list.map((g) => <Mixup key={g.id} g={g} />)}</div>;
}

function Mixup({ g }: { g: GrammarTopic }) {
  const { t } = useAccessibility();
  const [chose, setChose] = useState<number | null>(null);
  const answer = (i: number) => {
    setChose(i);
    fetch('/api/learn', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'submit_quiz', topicId: g.id, isCorrect: i === g.quiz.correctIndex }) }).catch(() => {});
  };
  return (
    <article className="stack">
      <h2>{t(g.titleHindi, g.title)}</h2>
      <p lang="hi">{g.ruleSummaryHindi}</p>
      <p className="formula" lang="en">{g.simpleFormula}</p>
      <div>
        <Pair en={g.correctExample} />
        <p className="muted" style={{ paddingTop: '0.4rem' }}>{t('ऐसे नहीं: ', 'Not like this: ')}<span lang="en">{g.wrongExample}</span></p>
      </div>
      <p lang="hi">{g.explanationHindi}</p>
      <Say text={g.explanationHindi} lang="hi-IN" label={t('दीदी से सुनिए', 'Hear Didi explain')} />
      <p className="note" lang="hi">{g.practicalTipHindi}</p>
      <p lang="hi"><strong>{g.quiz.questionHindi}</strong></p>
      <div className="opts">
        {g.quiz.options.map((o, i) => (
          <button key={o} type="button" className="opt" lang="en" disabled={chose !== null} data-is={chose === null ? undefined : i === g.quiz.correctIndex ? 'right' : i === chose ? 'wrong' : undefined} onClick={() => answer(i)}>{o}</button>
        ))}
      </div>
      <div aria-live="polite">
        {chose !== null && <div className="didi"><p className="who">{t('आरती दीदी', 'Aarti Didi')}</p><p lang="hi">{g.quiz.explanationHindi}</p></div>}
      </div>
    </article>
  );
}
