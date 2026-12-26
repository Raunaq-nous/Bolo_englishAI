'use client';

import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { useAccessibility } from './ui/AccessibilityProvider';

export function pickIndianFemaleVoice(
  voices: SpeechSynthesisVoice[],
  isHindi: boolean,
  requireFemale = true
): SpeechSynthesisVoice | null {
  if (!voices || voices.length === 0) return null;

  const femaleIndianNames = [
    'lekha',
    'veena',
    'heera',
    'kalpana',
    'neerja',
    'swara',
    'sangeeta',
    'kavya',
    'priya',
    'aditi',
    'ananya',
    'geeta',
    'geetika',
    'google हिन्दी',
    'google hi',
  ];

  const maleNames = ['rishi', 'hemant', 'madhur', 'prabhat', 'male', 'guy', 'david', 'mark', 'george'];

  const p1 = voices.find((v) => {
    const name = v.name.toLowerCase();
    const lang = v.lang.toLowerCase();
    const matchesLang = isHindi
      ? lang.startsWith('hi') || name.includes('hindi')
      : lang.startsWith('en-in') || (lang.startsWith('en') && name.includes('india'));
    const isFemale = femaleIndianNames.some((f) => name.includes(f));
    const isMale = maleNames.some((m) => name.includes(m));
    return matchesLang && isFemale && !isMale;
  });
  if (p1) return p1;

  const p2 = voices.find((v) => {
    const name = v.name.toLowerCase();
    const isFemale = femaleIndianNames.some((f) => name.includes(f));
    const isMale = maleNames.some((m) => name.includes(m));
    return isFemale && !isMale;
  });
  if (p2) return p2;

  const p3 = voices.find((v) => {
    const name = v.name.toLowerCase();
    const lang = v.lang.toLowerCase();
    const matchesLang = isHindi ? lang.startsWith('hi') : lang.startsWith('en-in') || name.includes('india');
    const isMale = maleNames.some((m) => name.includes(m));
    return matchesLang && !isMale;
  });
  if (p3) return p3;

  const p4 = voices.find((v) => {
    const name = v.name.toLowerCase();
    const lang = v.lang.toLowerCase();
    return lang.includes('in') || name.includes('india') || name.includes('hindi');
  });
  if (p4) return p4;

  return null;
}

/** The listen button. Reads a sentence aloud in an Indian voice at the learner's chosen speed. */
export default function Say({
  text,
  label,
  lang = 'auto',
}: {
  text: string;
  label?: string;
  lang?: 'hi-IN' | 'en-IN' | 'auto';
}) {
  const { soundSpeed, t, tell } = useAccessibility();
  const [on, setOn] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const read = () => setVoices(synth.getVoices());
    read();
    synth.addEventListener?.('voiceschanged', read);
    return () => synth.removeEventListener?.('voiceschanged', read);
  }, []);

  const speak = () => {
    const synth = window.speechSynthesis;
    if (!synth) {
      tell(t('यह ब्राउज़र आवाज़ नहीं सुना सकता। Chrome या Safari में खोलिए।', 'This browser cannot read aloud. Try Chrome or Safari.'));
      return;
    }
    synth.cancel();
    if (on) {
      setOn(false);
      return;
    }
    const isHindi = lang === 'hi-IN' || (lang === 'auto' && /[\u0900-\u097F]/.test(text));
    const u = new SpeechSynthesisUtterance(text);
    u.rate = soundSpeed;
    u.lang = isHindi ? 'hi-IN' : 'en-IN';
    u.pitch = 1.1;
    const voice = pickIndianFemaleVoice(voices, isHindi, true);
    if (voice) u.voice = voice;
    u.onstart = () => setOn(true);
    u.onend = () => setOn(false);
    u.onerror = () => setOn(false);
    synth.speak(u);
  };

  return (
    <button type="button" className="say" onClick={speak} data-on={on} aria-label={`${t('सुनिए', 'Listen')}: ${text}`}>
      <span className="ico"><Volume2 size={22} aria-hidden /></span>
      {label && <span>{label}</span>}
    </button>
  );
}
