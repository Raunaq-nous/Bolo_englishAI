'use client';

import React from 'react';
import Say from './Say';
import { useAccessibility } from './ui/AccessibilityProvider';

/** The heart of the app: English sits on the line, Hindi hangs from it. */
export default function Pair({
  en,
  hi,
  read,
  big = false,
  listen = true,
  hush = false,
}: {
  en: string;
  hi?: string | null;
  read?: string | null;
  big?: boolean;
  listen?: boolean;
  /** Use while the English is still a question. */
  hush?: boolean;
}) {
  return (
    <div className={`pair${big ? ' big' : ''}`}>
      <p className={`en${hush ? ' hush' : ''}`} lang="en">{en}</p>
      {listen && !hush ? <Say text={en} lang="en-IN" /> : <span />}
      <span className="ln" aria-hidden />
      {hi && <p className="hi" lang="hi">{hi}</p>}
      {read && <p className="read" lang="hi">{read}</p>}
    </div>
  );
}

const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9\s']/g, '').trim();

/** Which words of the target were said. Compares words only: it does not grade an accent. */
export function compareWords(target: string, said: string) {
  const heard = clean(said).split(/\s+/);
  const words = target.split(/\s+/).filter((w) => clean(w));
  return words.map((word) => {
    const at = heard.indexOf(clean(word));
    if (at > -1) heard.splice(at, 1);
    return { word, said: at > -1 };
  });
}

export function WordLine({ target, said }: { target: string; said: string }) {
  const { t } = useAccessibility();
  const words = compareWords(target, said);
  const hit = words.filter((w) => w.said).length;
  const all = hit === words.length;
  return (
    <div className="stack sm">
      <p>
        <strong>
          {all
            ? t('आपने पूरा वाक्य बोला।', 'You said the whole sentence.')
            : t(`आपने ${words.length} में से ${hit} शब्द बोले।`, `You said ${hit} of ${words.length} words.`)}
        </strong>
      </p>
      <p className="words" lang="en">
        {words.map((w, i) => (
          <span key={i} className={w.said ? '' : 'miss'}>
            {w.word}
            {!w.said && <span className="sr" style={SR}>{t(' (छूट गया)', ' (missed)')}</span>}
          </span>
        ))}
      </p>
      {!all && (
        <p className="key">
          <span><i />{t('बोला', 'said')}</span>
          <span><i className="miss" />{t('छूट गया', 'missed')}</span>
        </p>
      )}
    </div>
  );
}

const SR: React.CSSProperties = { position: 'absolute', width: 1, height: 1, overflow: 'hidden', clipPath: 'inset(50%)', whiteSpace: 'nowrap', padding: 0, border: 0 };
