'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import Pair from '@/components/Pair';
import Levels from '@/components/Levels';
import { Head, SubTabs } from '@/components/Shell';
import { authHeader } from '@/components/Week';
import { useAccessibility } from '@/components/ui/AccessibilityProvider';
import type { Level } from '@/lib/curriculum';

interface Word {
  id: string;
  word: string;
  hindiMeaning: string;
  phonetic?: string | null;
  exampleSentence?: string | null;
  category: string;
  difficulty?: string;
}

const KINDS: Record<string, [string, string]> = {
  All: ['सब', 'All'],
  Everyday: ['रोज़', 'Everyday'],
  Market: ['बाज़ार', 'Market'],
  Health: ['सेहत', 'Health'],
  Family: ['परिवार', 'Family'],
  Polite: ['विनम्र', 'Polite'],
};
const EMPTY = { word: '', hindiMeaning: '', phonetic: '', exampleSentence: '', category: 'Everyday', difficulty: 'BEGINNER' };

export default function MyWordsPage() {
  const { t, tell } = useAccessibility();
  const [words, setWords] = useState<Word[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [level, setLevel] = useState<Level>('all');
  const [kind, setKind] = useState('All');
  const [find, setFind] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState('');

  const load = useCallback(() => {
    setFailed(false);
    fetch('/api/vocabulary', { headers: authHeader() })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setWords(d.vocabulary || []))
      .catch(() => setFailed(true));
  }, []);
  useEffect(load, [load]);

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch('/api/vocabulary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...authHeader() },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error();
      setForm(EMPTY);
      load();
      tell(t('शब्द जुड़ गया।', 'Word saved.'));
    } catch {
      tell(t('शब्द नहीं जुड़ा। फिर से कोशिश कीजिए।', 'The word was not saved. Try again.'));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    try {
      const res = await fetch(`/api/vocabulary?id=${encodeURIComponent(id)}`, { method: 'DELETE', headers: authHeader() });
      if (!res.ok) throw new Error();
      setWords((now) => (now || []).filter((w) => w.id !== id));
    } catch {
      tell(t('शब्द नहीं हटा। फिर से कोशिश कीजिए।', 'The word was not removed. Try again.'));
    }
    setSure('');
  };

  const q = find.trim().toLowerCase();
  const shown = (words || []).filter(
    (w) =>
      (level === 'all' || (w.difficulty || 'BEGINNER').toLowerCase() === level) &&
      (kind === 'All' || w.category.toLowerCase().includes(kind.toLowerCase())) &&
      (!q || `${w.word} ${w.hindiMeaning} ${w.exampleSentence || ''}`.toLowerCase().includes(q))
  );
  const change = (key: keyof typeof EMPTY) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setForm({ ...form, [key]: e.target.value });

  return (
    <>
      <SubTabs of="mine" />
      <Head hi="मेरे शब्द" en="My words" subHi="जो शब्द आपने सहेजे, सब यहाँ हैं। रोज़ दो-तीन बोलकर दोहराइए।" subEn="Every word you kept. Say two or three aloud each day." />
      <div className="split">
        <section className="stack">
          <label className="field">
            <span>{t('शब्द खोजिए', 'Find a word')}</span>
            <input type="search" value={find} onChange={(e) => setFind(e.target.value)} />
          </label>
          <div className="chips" role="group" aria-label={t('किस बारे में', 'What about')}>
            {Object.entries(KINDS).map(([id, [hi, en]]) => (
              <button key={id} type="button" className="chip" aria-pressed={kind === id} onClick={() => setKind(id)}>{t(hi, en)}</button>
            ))}
          </div>
          {words && <Levels value={level} onPick={setLevel} has={words.map((w) => w.difficulty)} />}
          {failed && (
            <div className="note stack sm">
              <p>{t('आपके शब्द अभी नहीं खुले।', 'Your words did not load.')}</p>
              <button type="button" className="btn plain" style={{ justifySelf: 'start' }} onClick={load}>{t('फिर से खोलिए', 'Try again')}</button>
            </div>
          )}
          {!words && !failed && <p className="muted">{t('आ रहे हैं…', 'Loading…')}</p>}
          {words && !shown.length && <p>{words.length ? t('ऐसा कोई शब्द नहीं मिला।', 'No word matches.') : t('अभी कोई शब्द नहीं है। पहला शब्द जोड़िए।', 'No words yet. Add your first.')}</p>}
          <div className="stack lg">
            {shown.map((w) => (
              <article key={w.id} className="stack sm">
                <Pair en={w.word} hi={w.hindiMeaning} read={w.phonetic} />
                {w.exampleSentence && <p className="muted" lang="en">{w.exampleSentence}</p>}
                {sure === w.id ? (
                  <div className="row">
                    <span>{t('यह शब्द हटा दें?', 'Remove this word?')}</span>
                    <button type="button" className="btn" onClick={() => remove(w.id)}>{t('हटाइए', 'Remove')}</button>
                    <button type="button" className="btn plain" onClick={() => setSure('')}>{t('रहने दीजिए', 'Keep it')}</button>
                  </div>
                ) : (
                  <button type="button" className="link" style={{ justifySelf: 'start', gap: '0.4rem' }} aria-label={`${t('हटाइए', 'Remove')}: ${w.word}`} onClick={() => setSure(w.id)}>
                    <Trash2 size={20} aria-hidden />{t('हटाइए', 'Remove')}
                  </button>
                )}
              </article>
            ))}
          </div>
        </section>
        <aside>
          <form className="stack" onSubmit={add}>
            <h2>{t('नया शब्द जोड़िए', 'Add a word')}</h2>
            <label className="field"><span>{t('अंग्रेज़ी में', 'In English')}</span><input lang="en" required value={form.word} onChange={change('word')} /></label>
            <label className="field"><span>{t('हिंदी में मतलब', 'What it means in Hindi')}</span><input lang="hi" required value={form.hindiMeaning} onChange={change('hindiMeaning')} /></label>
            <label className="field"><span>{t('कैसे बोलते हैं (चाहें तो)', 'How it sounds (if you like)')}</span><input value={form.phonetic} onChange={change('phonetic')} /></label>
            <label className="field"><span>{t('एक वाक्य (चाहें तो)', 'A sentence (if you like)')}</span><input value={form.exampleSentence} onChange={change('exampleSentence')} /></label>
            <label className="field">
              <span>{t('किस बारे में', 'What about')}</span>
              <select value={form.category} onChange={change('category')}>
                {Object.entries(KINDS).filter(([id]) => id !== 'All').map(([id, [hi, en]]) => <option key={id} value={id}>{t(hi, en)}</option>)}
              </select>
            </label>
            <label className="field">
              <span>{t('कितना कठिन', 'How hard')}</span>
              <select value={form.difficulty} onChange={change('difficulty')}>
                <option value="BEGINNER">{t('आसान', 'Easy')}</option>
                <option value="INTERMEDIATE">{t('थोड़ा आगे', 'Next')}</option>
                <option value="ADVANCED">{t('कठिन', 'Harder')}</option>
              </select>
            </label>
            <button type="submit" className="btn" disabled={busy}>{t('शब्द जोड़िए', 'Save word')}</button>
          </form>
        </aside>
      </div>
    </>
  );
}
