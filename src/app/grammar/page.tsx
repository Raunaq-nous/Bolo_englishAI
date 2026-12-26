'use client';

import React, { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import SpeakBox from '@/components/SpeakBox';
import Pair, { WordLine } from '@/components/Pair';
import Say from '@/components/Say';
import { SubTabs } from '@/components/Shell';
import { useAccessibility } from '@/components/ui/AccessibilityProvider';
import { GOLDEN_RULES, GRAMMAR_STAGES } from '@/lib/golden-rules-curriculum';
import type { GoldenRule } from '@/lib/golden-rules-curriculum';

type Part = 'rule' | 'practice' | 'use';

export default function GrammarPage() {
  return (
    <>
      <SubTabs of="learn" />
      <Suspense fallback={null}><One /></Suspense>
    </>
  );
}

function One() {
  const { t } = useAccessibility();
  const router = useRouter();
  const asked = useSearchParams().get('rule');
  const at = Math.max(0, GOLDEN_RULES.findIndex((r) => r.id === asked));
  const rule = GOLDEN_RULES[at];
  const stage = GRAMMAR_STAGES.find((s) => s.stageNumber === rule.stageNumber)!;
  const [part, setPart] = useState<Part>('rule');
  useEffect(() => setPart('rule'), [rule.id]);
  const go = (i: number) => router.push(`/grammar?rule=${GOLDEN_RULES[i].id}`);

  return (
    <div className="split side">
      <aside className="stack sm">
        <Link className="link" href="/rules">{t('सभी 22 नियम', 'All 22 rules')}</Link>
        <p><strong>{t(stage.titleHindi, stage.titleEnglish)}</strong></p>
        <div className="chips">
          {stage.ruleIds.map((id) => {
            const r = GOLDEN_RULES.find((x) => x.id === id)!;
            return <Link key={id} className="chip" href={`/grammar?rule=${id}`} aria-current={r.id === rule.id ? 'page' : undefined} aria-label={`${r.number}. ${t(r.titleHindi, r.titleEnglish)}`}>{r.number}</Link>;
          })}
        </div>
        <p className="muted small">{t('किताब: ', 'From: ')}{rule.referenceBook}</p>
      </aside>
      <article className="stack">
        <p className="muted">{t(`नियम ${rule.number}, कुल 22`, `Rule ${rule.number} of 22`)}</p>
        <h1 style={{ fontSize: 'clamp(1.8rem, 1.3rem + 1.8vw, 2.7rem)' }}>{t(rule.titleHindi, rule.titleEnglish)}</h1>
        <div className="chips" role="group">
          {([['rule', 'समझिए', 'Understand'], ['practice', 'अभ्यास', 'Practise'], ['use', 'बातचीत में', 'In a talk']] as [Part, string, string][]).map(([id, hi, en]) => (
            <button key={id} type="button" className="chip" aria-pressed={part === id} onClick={() => setPart(id)}>{t(hi, en)}</button>
          ))}
        </div>
        {part === 'rule' && <Understand rule={rule} next={() => setPart('practice')} />}
        {part === 'practice' && <Practise key={rule.id} rule={rule} done={() => setPart('use')} />}
        {part === 'use' && <Use rule={rule} />}
        <div className="row apart" style={{ marginTop: '1rem' }}>
          <button type="button" className="btn plain" disabled={at === 0} onClick={() => go(at - 1)}>{t('पिछला नियम', 'Rule before')}</button>
          <button type="button" className="btn plain" disabled={at === GOLDEN_RULES.length - 1} onClick={() => go(at + 1)}>{t('अगला नियम', 'Next rule')}</button>
        </div>
      </article>
    </div>
  );
}

function Understand({ rule, next }: { rule: GoldenRule; next: () => void }) {
  const { t } = useAccessibility();
  return (
    <>
      <p className="lead" lang="hi" style={{ maxWidth: '46ch' }}>{rule.childAnalogyHindi}</p>
      <div className="formula"><p>{rule.visualFormula}</p><p className="muted" lang="hi" style={{ fontWeight: 400 }}>{rule.visualFormulaHindi}</p></div>
      <p lang="hi">{rule.explanationHindi}</p>
      <Say text={rule.aartiDidiAudioSpeech} lang="hi-IN" label={t('दीदी से सुनिए', 'Hear Didi explain')} />
      <div className="stack sm">
        <h2>{t('ऐसे बोलिए', 'Say it like this')}</h2>
        <Pair big en={rule.correctExample} />
        <p className="muted">{t('ऐसे नहीं: ', 'Not like this: ')}<span lang="en">{rule.wrongExample}</span></p>
        <p lang="hi">{rule.whyWrongHindi}</p>
      </div>
      <button type="button" className="btn" style={{ justifySelf: 'start' }} onClick={next}>{t('अब अभ्यास कीजिए', 'Now practise')}</button>
    </>
  );
}

function Practise({ rule, done }: { rule: GoldenRule; done: () => void }) {
  const { t, tell } = useAccessibility();
  const [n, setN] = useState(0);
  const q = rule.practiceQuestions[n];
  const [chose, setChose] = useState('');
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const [r, setR] = useState<{ isCorrect: boolean; feedbackHindi: string } | null>(null);
  const last = n === rule.practiceQuestions.length - 1;
  const clear = () => { setChose(''); setSaid(''); setR(null); };

  const check = async (text: string, spoken: boolean) => {
    clear();
    if (spoken) setSaid(text);
    else setChose(text);
    setBusy(true);
    try {
      const res = await fetch('/api/grammar/rules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'evaluate_practice', ruleId: rule.id, questionId: q.id, selectedAnswer: spoken ? null : text, spokenTranscript: spoken ? text : null }),
      });
      const d = await res.json();
      if (!d.success) throw new Error();
      setR(d);
    } catch {
      tell(t('अभी जाँच नहीं हुई। फिर से कोशिश कीजिए।', 'Could not check that. Try again.'));
    } finally {
      setBusy(false);
    }
  };
  const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

  return (
    <>
      <p className="muted">{t(`सवाल ${n + 1}, कुल ${rule.practiceQuestions.length}`, `Question ${n + 1} of ${rule.practiceQuestions.length}`)}</p>
      <Pair big listen={false} hush={!r?.isCorrect} en={r?.isCorrect ? q.targetEnglish : q.questionPrompt} hi={q.questionHindi} />
      <div className="opts">
        {q.options.map((o) => (
          <button key={o} type="button" className="opt" lang="en" disabled={busy || r?.isCorrect} data-is={r?.isCorrect && same(o, q.correctAnswer) ? 'right' : chose === o && r && !r.isCorrect ? 'wrong' : undefined} onClick={() => check(o, false)}>{o}</button>
        ))}
      </div>
      {said && q.type === 'speech_translation' && r && <WordLine target={q.targetEnglish} said={said} />}
      <div aria-live="polite">
        {r && <div className="didi"><p className="who">{t('आरती दीदी', 'Aarti Didi')}</p><p lang="hi">{r.isCorrect ? `${t('बिल्कुल ठीक।', 'That is right.')} ${q.explanationHindi}` : r.feedbackHindi}</p></div>}
      </div>
      {r?.isCorrect ? (
        <button type="button" className="btn" style={{ justifySelf: 'start' }} onClick={() => { if (last) done(); else { setN(n + 1); clear(); } }}>{last ? t('बातचीत में देखिए', 'See it in a talk') : t('अगला सवाल', 'Next question')}</button>
      ) : (
        q.type === 'speech_translation' && <SpeakBox compact onSaid={(x) => check(x, true)} busy={busy} prompt={t('या बोलकर बताइए', 'Or say it')} />
      )}
    </>
  );
}

function Use({ rule }: { rule: GoldenRule }) {
  const { t } = useAccessibility();
  const b = rule.conversationalBenefit;
  return (
    <>
      <h2>{t(b.situationTitleHindi, b.situationTitle)}</h2>
      <p lang="hi">{b.whyItMattersHindi}</p>
      <div className="stack">
        {b.dialogueSnippet.map((d, i) => (
          <div key={i}>
            <p className="muted small">{t(d.speakerHindi, d.speaker)}</p>
            <Pair en={d.text} hi={d.hindi} read={d.phoneticHindi} />
          </div>
        ))}
      </div>
      <p className="note" lang="hi">{b.practicalTipHindi}</p>
    </>
  );
}
