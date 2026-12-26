'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import SpeakBox from '@/components/SpeakBox';
import Pair from '@/components/Pair';
import SaveWord from '@/components/SaveWord';
import { SubTabs } from '@/components/Shell';
import { useAccessibility } from '@/components/ui/AccessibilityProvider';
import { authHeader } from '@/components/Week';
import { PICTURES } from '@/lib/pictures';

interface Msg {
  id: string;
  sender: 'USER' | 'AI';
  text: string;
  hindiTranslation?: string | null;
  correctedSentence?: string | null;
  explanationHindi?: string | null;
}

const IDEAS: Record<string, string[]> = {
  'sabzi-mandi': ['Bhaiya, give me 1 kg fresh tamatar please.', 'Can you give me some fresh dhaniya with this?', 'Can I pay by UPI?'],
  'clinic-visit': ['Doctor, I have had pain in my knee for three days.', 'Should I take this medicine before or after food?', 'Thank you Doctor, I will take rest.'],
  'whatsapp-relatives': ['Congratulations Priya, we are very happy for you.', 'When will you start your new job?'],
  'cafe-airport': ['One ginger tea with less sugar, please.', 'Where can I sit?'],
  'family-chat': ['Come wash your hands, beta. Snacks are ready.', 'How was your school today?'],
};

export default function TalkPage() {
  const { t, lang, tell } = useAccessibility();
  const { id } = useParams<{ id: string }>();
  const [s, setS] = useState<any>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'missing'>('loading');
  const [sessionId, setSessionId] = useState('');
  const [talk, setTalk] = useState<Msg[]>([]);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [busy, setBusy] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const spoke = useRef(false);

  useEffect(() => {
    fetch(`/api/scenarios/${id}`, { headers: authHeader() })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setS(d.scenario);
        setSessionId(d.session?.id || '');
        setTalk(d.messages || []);
        setState('ready');
      })
      .catch(() => setState('missing'));
  }, [id]);
  useEffect(() => {
    if (spoke.current) end.current?.scrollIntoView({ block: 'end' });
  }, [talk]);

  const send = async (text: string) => {
    if (!sessionId || busy) return;
    spoke.current = true;
    setBusy(true);
    try {
      const res = await fetch('/api/chat/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify({ sessionId, scenarioSlug: s.slug, characterName: s.characterName, userMessage: text }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setTalk((now) => [...now, d.userMessage, d.aiMessage]);
    } catch {
      tell(t('बात नहीं पहुँची। थोड़ा रुककर फिर बोलिए।', 'That did not go through. Wait a moment and say it again.'));
    } finally {
      setBusy(false);
    }
  };

  if (state === 'loading') return <p className="wait">{t('आ रहे हैं…', 'Coming…')}</p>;
  if (state === 'missing')
    return (
      <div className="wait stack">
        <h1>{t('यह बातचीत नहीं मिली।', 'This talk was not found.')}</h1>
        <p><Link className="btn" href="/scenarios">{t('सभी बातें देखिए', 'See all talks')}</Link></p>
      </div>
    );

  const name = t(s.characterNameHindi || s.characterName, s.characterName);
  return (
    <>
      <SubTabs of="talk" />
      <div className="split">
        <section className="talk">
          <h1 style={{ fontSize: 'clamp(1.7rem, 1.3rem + 1.6vw, 2.5rem)' }}>{t(s.titleHindi, s.title)}</h1>
          {talk.map((m) =>
            m.sender === 'USER' ? (
              <div key={m.id} className="turn me">
                <p className="words-said" lang="en">{m.text}</p>
                {m.correctedSentence && m.correctedSentence !== m.text && (
                  <div className="didi">
                    <p className="who">{t('आरती दीदी: ऐसे भी कह सकते हैं', 'Aarti Didi: you can also say')}</p>
                    <Pair en={m.correctedSentence} />
                    {m.explanationHindi && <p lang="hi">{m.explanationHindi}</p>}
                    <SaveWord word={m.correctedSentence} meaning={m.explanationHindi || s.titleHindi} category={s.title} />
                  </div>
                )}
              </div>
            ) : (
              <div key={m.id} className="turn">
                <p className="who">{name}</p>
                <Pair en={m.text} hi={open[m.id] ? m.hindiTranslation : null} />
                {m.hindiTranslation && (
                  <button type="button" className="link" style={{ justifySelf: 'start' }} aria-expanded={!!open[m.id]} onClick={() => setOpen((o) => ({ ...o, [m.id]: !o[m.id] }))}>
                    {open[m.id] ? t('हिंदी छिपाइए', 'Hide the Hindi') : t('हिंदी में देखिए', 'Show the Hindi')}
                  </button>
                )}
              </div>
            )
          )}
          {busy && <p className="muted" role="status">{t(`${name} सोच रहे हैं…`, `${name} is thinking…`)}</p>}
          <SpeakBox compact onSaid={send} busy={busy} prompt={t('अब आपकी बारी। दबाकर बोलिए', 'Your turn. Press and speak')} />
          <div ref={end} />
        </section>
        <aside className="stack">
          <span className="pic">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {PICTURES[s.slug] && <img src={PICTURES[s.slug]} alt="" width={1536} height={1024} />}
          </span>
          <p className="muted">{t(s.descriptionHindi, s.description)}</p>
          <div>
            <h2>{t('क्या बोलूँ?', 'What could I say?')}</h2>
            <ul className="list" style={{ marginTop: '0.75rem' }}>
              {(IDEAS[s.slug] || []).map((x) => (
                <li key={x}><button type="button" className="go" style={{ gridTemplateColumns: 'minmax(0,1fr)' }} disabled={busy} onClick={() => send(x)}><span className="t" lang="en">{x}</span></button></li>
              ))}
            </ul>
          </div>
          {lang === 'en' && <p className="muted small">The person answers from a set of written replies, so an unusual question may get a general answer.</p>}
          {lang === 'hi' && <p className="muted small">जवाब पहले से लिखे हुए हैं, इसलिए अनोखे सवाल पर जवाब सीधा न भी हो।</p>}
        </aside>
      </div>
    </>
  );
}
