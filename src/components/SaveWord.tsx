'use client';

import React, { useState } from 'react';
import { Bookmark, Check } from 'lucide-react';
import { useAccessibility } from './ui/AccessibilityProvider';

/** Keeps a word or sentence in "My words". */
export default function SaveWord({ word, meaning, phonetic, example, category = 'Everyday' }: { word: string; meaning: string; phonetic?: string; example?: string; category?: string }) {
  const { t, tell } = useAccessibility();
  const [saved, setSaved] = useState(false);
  const save = async () => {
    try {
      const res = await fetch('/api/vocabulary', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ word, hindiMeaning: meaning, phonetic: phonetic || undefined, exampleSentence: example, category }),
      });
      if (!res.ok) throw new Error();
      setSaved(true);
    } catch {
      tell(t('शब्द अभी नहीं जुड़ा। फिर से कोशिश कीजिए।', 'The word was not saved. Try again.'));
    }
  };
  return (
    <button type="button" className="link" style={{ justifySelf: 'start', gap: '0.4rem' }} onClick={save} disabled={saved}>
      {saved ? <Check size={20} aria-hidden /> : <Bookmark size={20} aria-hidden />}
      {saved ? t('मेरे शब्दों में जुड़ गया', 'Saved to my words') : t('मेरे शब्दों में जोड़िए', 'Save to my words')}
    </button>
  );
}
