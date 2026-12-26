'use client';

import React, { useEffect, useState } from 'react';
import SpeakBox from '@/components/SpeakBox';
import Pair, { WordLine } from '@/components/Pair';
import Say from '@/components/Say';
import Levels from '@/components/Levels';
import SaveWord from '@/components/SaveWord';
import { Head, SubTabs } from '@/components/Shell';
import { useAccessibility } from '@/components/ui/AccessibilityProvider';
import { ORAL_CHALLENGES, UNKNOWN_SENTENCE } from '@/lib/translate-engine';
import type { TranslationResult, VerificationResult } from '@/lib/translate-engine';
import { REPEAT_DRILLS } from '@/lib/learning-hub';
import type { Level } from '@/lib/curriculum';

type Mode = 'ask' | 'repeat' | 'own';

const SAMPLES = [
  'मुझे कल सुबह जल्दी उठना है क्योंकि बच्चों का स्कूल है',
  'कृपया क्या आप थोड़ा धीरे बोल सकते हैं?',
  'डॉक्टर साहब, मेरे सिर में दो दिन से तेज दर्द हो रहा है',
  'भैया, ताज़ा टमाटर क्या भाव दिया?',
  'एक अदरक वाली चाय जिसमें चीनी बहुत कम हो',
  'आपकी नई नौकरी पर बहुत-बहुत बधाई',
];

const post = async (url: string, body: unknown) => {
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
};

export default function HindiToEnglishPage() {
  const { t } = useAccessibility();
  const [mode, setMode] = useState<Mode>('ask');
  useEffect(() => {
    const m = new URLSearchParams(window.location.search).get('mode');
    if (m === 'repeat' || m === 'own') setMode(m);
  }, []);
  return (
    <>
      <SubTabs of="speak" />
      <Head hi="हिंदी से अंग्रेज़ी" en="Hindi to English" />
      <div className="chips" role="group" aria-label={t('कैसे सीखेंगे', 'How to practise')} style={{ marginBottom: '2rem' }}>
        {([
          ['ask', 'दीदी पूछें', 'Didi asks me'],
          ['repeat', 'सुनकर दोहराऊँ', 'Listen and repeat'],
          ['own', 'मेरा अपना वाक्य', 'My own sentence'],
        ] as [Mode, string, string][]).map(([id, hi, en]) => (
          <button key={id} type="button" className="chip" aria-pressed={mode === id} onClick={() => setMode(id)}>{t(hi, en)}</button>
        ))}
      </div>
      {mode === 'ask' && <Ask />}
      {mode === 'repeat' && <Repeat />}
      {mode === 'own' && <Own />}
    </>
  );
}

function useSet<T extends { level: string }>(all: T[]) {
  const [level, pick] = useState<Level>('all');
  const [at, setAt] = useState(0);
  const list = level === 'all' ? all : all.filter((x) => x.level === level);
  return {
    level,
    setLevel: (l: Level) => { pick(l); setAt(0); },
    item: list[at % list.length],
    at: at % list.length,
    of: list.length,
    move: (by: number) => setAt((n) => (n + by + list.length) % list.length),
  };
}

function Steps({ s, reset }: { s: { at: number; of: number; move: (n: number) => void }; reset: () => void }) {
  const { t } = useAccessibility();
  return (
    <div className="row apart">
      <p className="muted">{t(`वाक्य ${s.at + 1}, कुल ${s.of}`, `Sentence ${s.at + 1} of ${s.of}`)}</p>
      <div className="row">
        <button type="button" className="btn plain" onClick={() => { s.move(-1); reset(); }}>{t('पिछला', 'Back')}</button>
        <button type="button" className="btn plain" onClick={() => { s.move(1); reset(); }}>{t('अगला', 'Next')}</button>
      </div>
    </div>
  );
}

/** Didi's notes on a try: what to add, in words, never a mark out of 100. */
function Notes({ v }: { v: VerificationResult }) {
  const { t } = useAccessibility();
  return (
    <div className="didi">
      <p className="who">{t('आरती दीदी', 'Aarti Didi')}</p>
      <p lang="hi">{v.encouragingMessageHindi}</p>
      {v.mistakes.map((m) => (
        <div key={m.id}>
          <p><strong lang="en">{m.suggestedPart}</strong></p>
          <p lang="hi">{m.explanationHindi}</p>
        </div>
      ))}
    </div>
  );
}

function Ask() {
  const { t, tell } = useAccessibility();
  const s = useSet(ORAL_CHALLENGES);
  const c = s.item;
  const [said, setSaid] = useState('');
  const [v, setV] = useState<VerificationResult | null>(null);
  const [busy, setBusy] = useState(false);
  const reset = () => { setSaid(''); setV(null); };

  const check = async (text: string) => {
    setBusy(true);
    try {
      const d = await post('/api/translate-coach', { action: 'verify', hindiText: c.hindiPrompt, targetEnglish: c.idealEnglish, userAttempt: text });
      setV(d.verification);
    } catch {
      tell(t('दीदी की टिप्पणी अभी नहीं आई, पर आपका वाक्य नीचे है।', 'Didi’s notes did not load, but your sentence is below.'));
    } finally {
      setSaid(text);
      setBusy(false);
    }
  };

  return (
    <div className="stack narrow">
      <Levels value={s.level} onPick={(l) => { s.setLevel(l); reset(); }} has={ORAL_CHALLENGES.map((x) => x.level)} />
      <Steps s={s} reset={reset} />
      <Pair big hush={!said} en={said ? c.idealEnglish : t('अंग्रेज़ी में कैसे कहेंगे?', 'How would you say this?')} hi={c.hindiPrompt} read={said ? c.phoneticHindi : null} />
      <Say text={c.didiSpeechHindi} lang="hi-IN" label={t('दीदी से सवाल सुनिए', 'Hear Didi ask')} />
      {!said ? (
        <>
          <p className="muted">
            {t('मदद: ', 'Hints: ')}
            {c.hints?.map((h, i) => <span key={h.word}>{i > 0 && ', '}<strong lang="en">{h.word}</strong> <span lang="hi">({h.hindiMeaning})</span></span>)}
          </p>
          <SpeakBox onSaid={check} busy={busy} prompt={t('दबाकर अंग्रेज़ी में बोलिए', 'Press and say it in English')} />
        </>
      ) : (
        <>
          <WordLine target={c.idealEnglish} said={said} />
          {v && <Notes v={v} />}
          <p className="note" lang="hi">{c.culturalTipHindi}</p>
          <div className="row">
            <button type="button" className="btn" onClick={reset}>{t('फिर से बोलिए', 'Say it again')}</button>
            <button type="button" className="btn plain" onClick={() => { s.move(1); reset(); }}>{t('अगला वाक्य', 'Next sentence')}</button>
          </div>
        </>
      )}
    </div>
  );
}

function Repeat() {
  const { t } = useAccessibility();
  const s = useSet(REPEAT_DRILLS);
  const d = s.item;
  const [said, setSaid] = useState('');
  const reset = () => setSaid('');
  const check = (text: string) => {
    setSaid(text);
    post('/api/learn', { action: 'evaluate_repeat', drillId: d.id, targetEnglish: d.targetEnglish, userSpoken: text }).catch(() => {});
  };
  return (
    <div className="stack narrow">
      <Levels value={s.level} onPick={(l) => { s.setLevel(l); reset(); }} has={REPEAT_DRILLS.map((x) => x.level)} />
      <Steps s={s} reset={reset} />
      <Pair big en={d.targetEnglish} hi={d.hindiMeaning} read={d.phoneticHindi} />
      {said ? (
        <>
          <WordLine target={d.targetEnglish} said={said} />
          <div className="row">
            <button type="button" className="btn" onClick={reset}>{t('फिर से बोलिए', 'Say it again')}</button>
            <button type="button" className="btn plain" onClick={() => { s.move(1); reset(); }}>{t('अगला वाक्य', 'Next sentence')}</button>
          </div>
        </>
      ) : (
        <SpeakBox onSaid={check} prompt={t('पहले सुनिए, फिर दबाकर बोलिए', 'Listen first, then press and speak')} />
      )}
    </div>
  );
}

function Own() {
  const { t, tell } = useAccessibility();
  const [busy, setBusy] = useState(false);
  const [tr, setTr] = useState<TranslationResult | null>(null);
  const [said, setSaid] = useState('');
  const [v, setV] = useState<VerificationResult | null>(null);

  const translate = async (text: string) => {
    setBusy(true);
    setSaid('');
    setV(null);
    try {
      setTr((await post('/api/translate-coach', { action: 'translate', hindiText: text })).translation);
    } catch {
      tell(t('अभी जवाब नहीं आया। फिर से कोशिश कीजिए।', 'No answer just now. Try again.'));
    } finally {
      setBusy(false);
    }
  };
  const check = async (text: string) => {
    if (!tr) return;
    setBusy(true);
    try {
      setV((await post('/api/translate-coach', { action: 'verify', hindiText: tr.hindiText, targetEnglish: tr.idealEnglish, userAttempt: text })).verification);
    } catch {
      // the word comparison still shows
    } finally {
      setSaid(text);
      setBusy(false);
    }
  };
  const known = tr && tr.idealEnglish !== UNKNOWN_SENTENCE;

  return (
    <div className="stack narrow">
      {!tr && (
        <>
          <SpeakBox listenIn="hi-IN" onSaid={translate} busy={busy} prompt={t('अपनी बात हिंदी में बोलिए', 'Say it in Hindi')} placeholder={t('या हिंदी में लिखिए', 'Or type it in Hindi')} />
          <h2>{t('या इनमें से चुनिए', 'Or pick one')}</h2>
          <ul className="list">
            {SAMPLES.map((x) => (
              <li key={x}><button type="button" className="go" style={{ gridTemplateColumns: 'minmax(0,1fr)' }} onClick={() => translate(x)} disabled={busy}><span className="t" lang="hi">{x}</span></button></li>
            ))}
          </ul>
        </>
      )}
      {tr && !known && (
        <div className="didi">
          <p className="who">{t('आरती दीदी', 'Aarti Didi')}</p>
          <p lang="hi">“{tr.hindiText}”</p>
          <p>{t('यह वाक्य मुझे अभी नहीं आता। छोटे हिस्सों में बोलकर देखिए, या मंडी, डॉक्टर, चाय, स्कूल या बधाई की कोई बात पूछिए।', 'I do not know this sentence yet. Try smaller parts, or ask about the market, the doctor, tea, school or good wishes.')}</p>
        </div>
      )}
      {tr && known && (
        <>
          <Pair big en={tr.idealEnglish} hi={tr.hindiText} read={tr.phoneticHindi} />
          <p className="muted">{t('इससे मिलता हुआ यह वाक्य दीदी को आता है।', 'This is the closest sentence Didi knows.')}</p>
          {said ? (
            <>
              <WordLine target={tr.idealEnglish} said={said} />
              {v && <Notes v={v} />}
              <button type="button" className="btn" style={{ justifySelf: 'start' }} onClick={() => { setSaid(''); setV(null); }}>{t('फिर से बोलिए', 'Say it again')}</button>
            </>
          ) : (
            <SpeakBox compact onSaid={check} busy={busy} prompt={t('अब आप अंग्रेज़ी में बोलिए', 'Now you say it in English')} />
          )}
          {!!tr.alternatives?.length && (
            <section className="stack sm">
              <h2>{t('ऐसे भी कह सकते हैं', 'You can also say')}</h2>
              {tr.alternatives.map((a) => <Pair key={a} en={a} />)}
            </section>
          )}
          <section className="stack sm">
            <h2>{t('काम के शब्द', 'Useful words')}</h2>
            {tr.vocabulary.map((w) => (
              <div key={w.word} className="stack sm">
                <Pair en={w.word} hi={w.hindiMeaning} read={w.phonetic} />
                <SaveWord word={w.word} meaning={w.hindiMeaning} phonetic={w.phonetic} category="Voice Coach" />
              </div>
            ))}
          </section>
          {tr.culturalTipHindi && <p className="note" lang="hi">{tr.culturalTipHindi}</p>}
        </>
      )}
      {tr && <button type="button" className="btn plain" style={{ justifySelf: 'start' }} onClick={() => { setTr(null); setSaid(''); setV(null); }}>{t('दूसरा वाक्य पूछिए', 'Ask another sentence')}</button>}
    </div>
  );
}
