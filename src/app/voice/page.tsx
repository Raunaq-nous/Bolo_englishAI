'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import SpeakBox from '@/components/SpeakBox';
import Pair from '@/components/Pair';
import { Head, SubTabs } from '@/components/Shell';
import { useAccessibility } from '@/components/ui/AccessibilityProvider';
import type { Heard } from '@/lib/listen';

const TRY = [
  'भैया, ताज़े टमाटर क्या भाव दिए?',
  'डॉक्टर साहब, कल से सिर में दर्द है।',
  'She walk to the temple every day.',
  'Bhaiya, give me one kilo tamatar.',
];

export default function VoicePage() {
  const { t, tell } = useAccessibility();
  const [hear, setHear] = useState<'en-IN' | 'hi-IN'>('en-IN');
  const [busy, setBusy] = useState(false);
  const [talk, setTalk] = useState<Heard[]>([]);

  const send = async (text: string) => {
    setBusy(true);
    try {
      const res = await fetch('/api/translate-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'listen', hindiText: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setTalk((now) => [data.answer, ...now]);
    } catch {
      tell(t('अभी जवाब नहीं आया। थोड़ी देर में फिर बोलिए।', 'No answer just now. Try again in a moment.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SubTabs of="speak" />
      <Head
        hi="कुछ भी बोलिए।"
        en="Say anything."
        subHi="हिंदी में बोलिए तो अंग्रेज़ी बताऊँगी। अंग्रेज़ी में बोलिए तो ग़लती पकड़ूँगी।"
        subEn="Speak Hindi and I will give you the English. Speak English and I will catch the slips."
      />
      <div className="split">
        <div className="stack">
          <div className="chips" role="group" aria-label={t('किस भाषा में बोलेंगे', 'Which language will you speak')} style={{ justifyContent: 'center' }}>
            <button type="button" className="chip" aria-pressed={hear === 'hi-IN'} onClick={() => setHear('hi-IN')}>{t('हिंदी में बोलूँगी/बोलूँगा', 'I will speak Hindi')}</button>
            <button type="button" className="chip" aria-pressed={hear === 'en-IN'} onClick={() => setHear('en-IN')}>{t('अंग्रेज़ी में', 'I will speak English')}</button>
          </div>
          <SpeakBox onSaid={send} listenIn={hear} busy={busy} />
          <div className="stack lg" aria-live="polite">
            {talk.map((a, i) => <Answer key={talk.length - i} a={a} />)}
          </div>
        </div>
        <aside className="stack sm">
          <h2>{t('इनमें से एक से शुरू कीजिए', 'Start with one of these')}</h2>
          <ul className="list">
            {TRY.map((s) => (
              <li key={s}>
                <button type="button" className="go" style={{ gridTemplateColumns: 'minmax(0,1fr)' }} disabled={busy} onClick={() => send(s)}>
                  <span className="t" lang={/[\u0900-\u097F]/.test(s) ? 'hi' : 'en'}>{s}</span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </>
  );
}

function Answer({ a }: { a: Heard }) {
  const { t } = useAccessibility();
  return (
    <article className="stack">
      <p className="muted">{t('आपने कहा: ', 'You said: ')}<span lang={a.kind === 'translated' ? 'hi' : 'en'}>{a.said}</span></p>
      {a.kind === 'unknown' ? (
        <div className="didi">
          <p className="who">{t('आरती दीदी', 'Aarti Didi')}</p>
          <p>{t('यह वाक्य मुझे अभी नहीं आता। इसे छोटे हिस्सों में बोलकर देखिए, या मंडी, डॉक्टर, चाय, स्कूल या बधाई की कोई बात पूछिए।', 'I do not know this sentence yet. Try saying it in smaller parts, or ask me something about the market, the doctor, tea, school or good wishes.')}</p>
        </div>
      ) : (
        <>
          <Pair big en={a.english} hi={a.hindi} read={a.read} />
          <div className="didi">
            <p className="who">{t('आरती दीदी', 'Aarti Didi')}</p>
            {a.kind === 'clear' && <p>{t('मुझे इसमें कोई आम ग़लती नहीं दिखी। अब इसे सुनकर एक बार और बोलिए।', 'I found none of the usual slips. Listen to it and say it once more.')}</p>}
            {a.kind === 'translated' && <p>{t('इससे मिलता हुआ यह वाक्य मुझे आता है। सुनिए, फिर बोलिए।', 'This is the closest sentence I know. Listen, then say it.')}</p>}
            {a.notes.map((n, i) => (
              <p key={i}>
                {t(n.hi, n.en || n.hi)}{' '}
                {n.rule && <Link className="link" style={{ minHeight: 0 }} href={`/grammar?rule=${n.rule}`}>{t('यह नियम देखिए', 'See this rule')}</Link>}
              </p>
            ))}
          </div>
        </>
      )}
    </article>
  );
}
