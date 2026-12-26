'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import SpeakBox from '@/components/SpeakBox';
import Pair, { WordLine, compareWords } from '@/components/Pair';
import { Head, SubTabs } from '@/components/Shell';
import { useAccessibility } from '@/components/ui/AccessibilityProvider';
import { SVO_CHALLENGES, AUXILIARY_DRILLS, LEVEL_0_LESSONS } from '@/lib/level0-curriculum';

type Step = 'build' | 'pick' | 'say' | 'read';

const record = (body: unknown) =>
  fetch('/api/grammar/evaluate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }).catch(() => {});

export default function FirstStepsPage() {
  const { t } = useAccessibility();
  const [step, setStep] = useState<Step>('build');
  return (
    <>
      <SubTabs of="learn" />
      <Head
        hi="पहला कदम"
        en="First steps"
        subHi="हिंदी में काम का शब्द आख़िर में आता है। अंग्रेज़ी में बीच में।"
        subEn="In Hindi the action word comes last. In English it comes in the middle."
      />
      <div className="chips" role="group" aria-label={t('अभ्यास चुनिए', 'Pick a practice')} style={{ marginBottom: '2rem' }}>
        {([
          ['build', '1. वाक्य बनाइए', '1. Put words in order'],
          ['pick', '2. is, am, are चुनिए', '2. Pick is, am or are'],
          ['say', '3. बोलकर दोहराइए', '3. Say it aloud'],
          ['read', 'नियम पढ़िए', 'Read the rules'],
        ] as [Step, string, string][]).map(([id, hi, en]) => (
          <button key={id} type="button" className="chip" aria-pressed={step === id} onClick={() => setStep(id)}>{t(hi, en)}</button>
        ))}
      </div>
      {step === 'build' && <Build done={() => setStep('pick')} />}
      {step === 'pick' && <Pick done={() => setStep('say')} />}
      {step === 'say' && <SayIt />}
      {step === 'read' && <Read />}
    </>
  );
}

function Count({ at, of, move }: { at: number; of: number; move: (n: number) => void }) {
  const { t } = useAccessibility();
  return (
    <div className="row apart">
      <p className="muted">{t(`वाक्य ${at + 1}, कुल ${of}`, `Sentence ${at + 1} of ${of}`)}</p>
      <div className="row">
        <button type="button" className="btn plain" onClick={() => move(-1)}>{t('पिछला', 'Back')}</button>
        <button type="button" className="btn plain" onClick={() => move(1)}>{t('अगला', 'Next')}</button>
      </div>
    </div>
  );
}

const ROLE: Record<string, { hi: string; en: string }> = {
  subject: { hi: 'कौन', en: 'who' },
  verb: { hi: 'काम', en: 'action' },
  auxiliary: { hi: 'मददगार', en: 'helper' },
  object: { hi: 'क्या', en: 'what' },
};

function Build({ done }: { done: () => void }) {
  const { t } = useAccessibility();
  const [at, setAt] = useState(0);
  const x = SVO_CHALLENGES[at];
  const [placed, setPlaced] = useState<string[]>([]);
  const [result, setResult] = useState<'' | 'right' | 'wrong'>('');
  const [heard, setHeard] = useState('');
  const move = (by: number) => { setAt((n) => (n + by + SVO_CHALLENGES.length) % SVO_CHALLENGES.length); clear(); };
  const clear = () => { setPlaced([]); setResult(''); setHeard(''); };
  const token = (id: string) => x.tokens.find((k) => k.id === id)!;

  const judge = (sentence: string) => {
    const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\bhe\b/g, 'she').trim();
    const ok = plain(sentence) === plain(x.targetSentence);
    setResult(ok ? 'right' : 'wrong');
    if (ok) record({ action: 'evaluate_svo', exerciseId: x.id, constructedSentence: sentence, targetSentence: x.targetSentence });
  };
  const put = (id: string) => {
    const next = [...placed, id];
    setPlaced(next);
    if (next.length === x.tokens.length) judge(next.map((i) => token(i).text).join(' '));
    else setResult('');
  };
  const spoken = (text: string) => {
    setHeard(text);
    const missed = compareWords(x.targetSentence, text).filter((w) => !w.said).length;
    if (missed <= (x.targetSentence.split(' ').length > 3 ? 1 : 0)) {
      const order = ['subject', 'auxiliary', 'verb', 'object'];
      setPlaced([...x.tokens].sort((a, b) => order.indexOf(a.role) - order.indexOf(b.role)).map((k) => k.id));
      judge(x.targetSentence);
    } else setResult('wrong');
  };

  return (
    <div className="stack narrow">
      <Count at={at} of={SVO_CHALLENGES.length} move={move} />
      {result === 'right' ? (
        <Pair big en={x.targetSentence} hi={x.hindiSentence} read={x.phoneticHindi} />
      ) : (
        <>
          <div>
            <div className="slot" aria-label={t('आपका वाक्य', 'Your sentence')}>
              {placed.length === 0 && <span className="muted">{t('नीचे से शब्द दबाइए', 'Press the words below')}</span>}
              {placed.map((id) => (
                <button key={id} type="button" className="tile" lang="en" onClick={() => { setPlaced(placed.filter((p) => p !== id)); setResult(''); }} aria-label={`${token(id).text}, ${t('हटाइए', 'remove')}`}>
                  {token(id).text}
                </button>
              ))}
            </div>
            <p className="lead" lang="hi" style={{ paddingTop: '0.5rem' }}>{x.hindiSentence}</p>
          </div>
          <div className="row">
            {x.tokens.filter((k) => !placed.includes(k.id)).map((k) => (
              <button key={k.id} type="button" className="tile" lang="en" onClick={() => put(k.id)}>
                {k.text}
                <small lang={t('hi', 'en')}>{t(ROLE[k.role].hi, ROLE[k.role].en)}</small>
              </button>
            ))}
          </div>
        </>
      )}
      <div aria-live="polite">
        {result && (
          <div className="didi">
            <p className="who">{t('आरती दीदी', 'Aarti Didi')}</p>
            {heard && <p>{t('मैंने सुना: ', 'I heard: ')}<span lang="en">{heard}</span></p>}
            <p>{result === 'right' ? t('बिल्कुल ठीक।', 'That is right.') : t('क्रम थोड़ा बदलिए।', 'Change the order a little.')}</p>
            <p lang="hi">{result === 'right' ? x.ruleExplanationHindi : x.hintHindi}</p>
          </div>
        )}
      </div>
      {result === 'right' ? (
        <div className="row">
          <button type="button" className="btn" onClick={() => (at === SVO_CHALLENGES.length - 1 ? done() : move(1))}>{at === SVO_CHALLENGES.length - 1 ? t('दूसरा कदम', 'Step 2') : t('अगला वाक्य', 'Next sentence')}</button>
          <button type="button" className="btn plain" onClick={clear}>{t('फिर से बनाइए', 'Do it again')}</button>
        </div>
      ) : (
        <>
          {result === 'wrong' && <button type="button" className="btn plain" style={{ justifySelf: 'start' }} onClick={clear}>{t('फिर से शुरू कीजिए', 'Start again')}</button>}
          <SpeakBox compact typing={false} onSaid={spoken} prompt={t('या पूरा वाक्य बोल दीजिए', 'Or say the whole sentence')} />
        </>
      )}
    </div>
  );
}

function Pick({ done }: { done: () => void }) {
  const { t } = useAccessibility();
  const [at, setAt] = useState(0);
  const d = AUXILIARY_DRILLS[at];
  const [chose, setChose] = useState('');
  const right = chose === d.targetWord;
  const move = (by: number) => { setAt((n) => (n + by + AUXILIARY_DRILLS.length) % AUXILIARY_DRILLS.length); setChose(''); };
  const choose = (word: string) => {
    setChose(word);
    if (word === d.targetWord) record({ action: 'evaluate_auxiliary', drillId: d.id, chosenWord: word, targetWord: d.targetWord });
  };
  const spoken = (text: string) => {
    const words = text.toLowerCase().replace(/[^a-z ]/g, '').split(/\s+/);
    choose(d.options.find((o) => words.includes(o)) || text);
  };
  return (
    <div className="stack narrow">
      <Count at={at} of={AUXILIARY_DRILLS.length} move={move} />
      <Pair big listen={right} en={right ? d.sentencePrompt.replace('___', d.targetWord) : d.sentencePrompt.replace('___', '____')} hi={d.sentenceHindi} />
      <div className="opts">
        {d.options.map((o) => (
          <button key={o} type="button" className="opt" lang="en" disabled={right} data-is={chose === o ? (right ? 'right' : 'wrong') : right && o === d.targetWord ? 'right' : undefined} onClick={() => choose(o)}>{o}</button>
        ))}
      </div>
      <div aria-live="polite">
        {chose && (
          <div className="didi">
            <p className="who">{t('आरती दीदी', 'Aarti Didi')}</p>
            <p>{right ? t('बिल्कुल ठीक।', 'That is right.') : t(`“${chose}” यहाँ नहीं बैठता।`, `“${chose}” does not fit here.`)}</p>
            <p lang="hi">{d.explanationHindi}</p>
          </div>
        )}
      </div>
      {right ? (
        <button type="button" className="btn" style={{ justifySelf: 'start' }} onClick={() => (at === AUXILIARY_DRILLS.length - 1 ? done() : move(1))}>{at === AUXILIARY_DRILLS.length - 1 ? t('तीसरा कदम', 'Step 3') : t('अगला वाक्य', 'Next sentence')}</button>
      ) : (
        <SpeakBox compact typing={false} onSaid={spoken} prompt={t('या सही शब्द बोलिए', 'Or say the right word')} />
      )}
    </div>
  );
}

function SayIt() {
  const { t } = useAccessibility();
  const [at, setAt] = useState(0);
  const x = SVO_CHALLENGES[at];
  const [said, setSaid] = useState('');
  const move = (by: number) => { setAt((n) => (n + by + SVO_CHALLENGES.length) % SVO_CHALLENGES.length); setSaid(''); };
  return (
    <div className="stack narrow">
      <Count at={at} of={SVO_CHALLENGES.length} move={move} />
      <Pair big en={x.targetSentence} hi={x.hindiSentence} read={x.phoneticHindi} />
      {said ? (
        <>
          <WordLine target={x.targetSentence} said={said} />
          <div className="row">
            <button type="button" className="btn" onClick={() => setSaid('')}>{t('फिर से बोलिए', 'Say it again')}</button>
            <button type="button" className="btn plain" onClick={() => move(1)}>{t('अगला वाक्य', 'Next sentence')}</button>
          </div>
        </>
      ) : (
        <SpeakBox onSaid={(text) => { setSaid(text); record({ action: 'evaluate_voice', targetSentence: x.targetSentence, userSpoken: text }); }} prompt={t('पहले सुनिए, फिर दबाकर बोलिए', 'Listen first, then press and speak')} />
      )}
      <p><Link className="link" href="/scenarios">{t('अब किसी से बात कीजिए', 'Now talk with someone')}</Link></p>
    </div>
  );
}

function Read() {
  const { t } = useAccessibility();
  return (
    <div className="stack lg narrow">
      {LEVEL_0_LESSONS.map((l) => (
        <section key={l.id} className="stack">
          <div>
            <h2>{t(l.titleHindi, l.title)}</h2>
            <p className="muted">{t(l.summaryHindi, l.summary)}</p>
          </div>
          <p className="formula">{t(l.formulaHindi, l.formula)}</p>
          {l.rules.map((r, i) => (
            <div key={i} className="stack sm">
              <p>{t(r.ruleHindi, r.ruleEnglish)}</p>
              <Example text={r.example} read={r.exampleHindi} />
            </div>
          ))}
        </section>
      ))}
    </div>
  );
}

/** Lesson examples are stored as "I am ready. (मैं तैयार हूँ।)" with the sound after a dot. */
function Example({ text, read }: { text: string; read: string }) {
  const [, en, hi] = text.match(/^(.*?)\s*\(([^)]*[\u0900-\u097F][^)]*)\)\s*$/) || [null, text, null];
  const sound = read.includes('•') ? read.split('•').pop()!.trim() : read;
  return <Pair en={en || text} hi={hi || sound} read={hi ? sound : null} />;
}
