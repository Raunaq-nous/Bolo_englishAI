'use client';

import React, { useState } from 'react';
import SpeakBox from '@/components/SpeakBox';
import Pair from '@/components/Pair';
import { Head, SubTabs } from '@/components/Shell';
import { useAccessibility } from '@/components/ui/AccessibilityProvider';

const PLACES = [
  {
    id: 'doctor_consultation', hi: 'विदेश में डॉक्टर', en: 'The doctor abroad', who: 'Dr. Adams', whoHi: 'डॉ. एडम्स',
    first: 'Good morning! Please take a seat. What symptoms have you been experiencing recently?',
    firstHi: 'सुप्रभात! बैठिए। पिछले दिनों आपको क्या तकलीफ़ रही है?',
    ideas: ['Good morning Doctor. I have had a mild ache in my shoulder for the past two days.', 'It started two days ago.'],
  },
  {
    id: 'supermarket_checkout', hi: 'सुपरमार्केट में पैसे देना', en: 'Paying at the supermarket', who: 'Sarah', whoHi: 'सारा',
    first: 'Hello there! Your total is $22.50 today. Would you like to pay with card or cash?',
    firstHi: 'नमस्ते! आज आपका कुल 22.50 डॉलर हुआ। कार्ड से देंगे या नकद?',
    ideas: ['I will pay by card, please. Could I also have a printed receipt?', 'Cash, please.'],
  },
  {
    id: 'lobby_greeting', hi: 'पड़ोसी से दुआ-सलाम', en: 'Greeting a neighbour', who: 'Mrs. Gable', whoHi: 'मिसेज़ गेबल',
    first: 'Good morning! It is so lovely to see you downstairs. How is your morning going?',
    firstHi: 'सुप्रभात! आपको नीचे देखकर अच्छा लगा। सुबह कैसी चल रही है?',
    ideas: ['Good morning Mrs. Gable! I am doing well, thank you. How are you today?'],
  },
];

type Turn = { me: boolean; text: string; hi?: string; tip?: string };

export default function AbroadPage() {
  const { t, tell } = useAccessibility();
  const [at, setAt] = useState(0);
  const p = PLACES[at];
  const [talk, setTalk] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const all: Turn[] = [{ me: false, text: p.first, hi: p.firstHi }, ...talk];

  const send = async (text: string) => {
    setBusy(true);
    try {
      const res = await fetch('/api/roleplay/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenarioId: p.id, character: p.who, message: text, history: all.map((m) => ({ role: m.me ? 'user' : 'assistant', text: m.text })) }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setTalk((now) => [...now, { me: true, text, tip: d.supportiveCoaching }, { me: false, text: d.reply }]);
    } catch {
      tell(t('बात नहीं पहुँची। थोड़ा रुककर फिर बोलिए।', 'That did not go through. Wait a moment and say it again.'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <SubTabs of="talk" />
      <Head hi="विदेश में भी बात हो जाएगी।" en="You can talk abroad too." subHi="बच्चों के पास विदेश जाएँ तो ये तीन बातें सबसे पहले काम आएँगी।" subEn="Three talks you will need first when you visit family overseas." />
      <div className="split">
        <section className="talk">
          <div className="chips" role="group" aria-label={t('जगह चुनिए', 'Pick a place')}>
            {PLACES.map((x, i) => <button key={x.id} type="button" className="chip" aria-pressed={i === at} onClick={() => { setAt(i); setTalk([]); }}>{t(x.hi, x.en)}</button>)}
          </div>
          {all.map((m, i) =>
            m.me ? (
              <div key={i} className="turn me">
                <p className="words-said" lang="en">{m.text}</p>
                {m.tip && <div className="didi"><p className="who">{t('आरती दीदी', 'Aarti Didi')}</p><p lang="en">{m.tip}</p></div>}
              </div>
            ) : (
              <div key={i} className="turn"><p className="who">{t(p.whoHi, p.who)}</p><Pair en={m.text} hi={m.hi} /></div>
            )
          )}
          <SpeakBox compact onSaid={send} busy={busy} prompt={t('अब आपकी बारी। दबाकर बोलिए', 'Your turn. Press and speak')} />
          {talk.length > 0 && <button type="button" className="btn plain" style={{ justifySelf: 'start' }} onClick={() => setTalk([])}>{t('शुरू से कीजिए', 'Start over')}</button>}
        </section>
        <aside className="stack">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <span className="pic"><img src="/pictures/abroad.webp" alt="" width={1536} height={1024} /></span>
          <div>
            <h2>{t('क्या बोलूँ?', 'What could I say?')}</h2>
            <ul className="list" style={{ marginTop: '0.75rem' }}>
              {p.ideas.map((x) => <li key={x}><button type="button" className="go" style={{ gridTemplateColumns: 'minmax(0,1fr)' }} disabled={busy} onClick={() => send(x)}><span className="t" lang="en">{x}</span></button></li>)}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
