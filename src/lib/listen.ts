import { detectHinglish, swapHinglish } from './aarti-engine';
import { translateHindiToEnglish, UNKNOWN_SENTENCE } from './translate-engine';

/**
 * Free talk. The learner says anything, in Hindi or English.
 * Didi only answers from what she really knows: her saved Hindi sentences and a list of common slips.
 * When she does not know, `kind` is 'unknown' and the screen says so.
 */
export interface Heard {
  kind: 'translated' | 'fixed' | 'clear' | 'unknown';
  said: string;
  english: string;
  hindi?: string;
  read?: string;
  notes: { hi: string; en: string; rule?: string }[];
}

type Slip = { find: RegExp; fix: string | ((...m: string[]) => string); hi: string; en: string; rule?: string };

const third = (verb: string) =>
  verb === 'have' ? 'has' : verb === 'do' ? 'does' : verb === 'go' ? 'goes' : /(s|sh|ch|x)$/.test(verb) ? `${verb}es` : /[^aeiou]y$/.test(verb) ? `${verb.slice(0, -1)}ies` : `${verb}s`;

const SLIPS: Slip[] = [
  {
    find: /\bI (is|are)\b/gi,
    fix: 'I am',
    hi: '“I” के साथ हमेशा “am” आता है।',
    en: '“I” always goes with “am”.',
    rule: 'rule-5',
  },
  {
    find: /\b(we|they|you) (is|am)\b/gi,
    fix: (_m, who) => `${who} are`,
    hi: '“We, they, you” के साथ “are” आता है।',
    en: '“We, they, you” go with “are”.',
    rule: 'rule-5',
  },
  {
    find: /\bI am agree\b/gi,
    fix: 'I agree',
    hi: '“Agree” अपने आप में क्रिया है। उसके आगे “am” नहीं लगता।',
    en: '“Agree” is already the action word, so it needs no “am”.',
  },
  {
    // "she walk" but not "does she walk", "let him go", "can he come"
    find: /(?<!\b(?:does|did|do|can|could|will|would|should|must|may|if|let|make|and|or)\s)\b(he|she) (go|walk|eat|drink|work|play|read|write|like|want|need|have|live|speak|cook|make|come|teach|watch|study|help|love|know|sleep|run)\b/gi,
    fix: (_m, who, verb) => `${who} ${third(verb.toLowerCase())}`,
    hi: '“He” या “She” अकेले हैं, इसलिए क्रिया में “s” जुड़ता है।',
    en: '“He” or “she” is one person, so the action word takes an “s”.',
    rule: 'rule-8',
  },
  {
    find: /\b(didn'?t|did not|did (?:he|she|you|they|we|I)) (went|saw|ate|came|gave|took|bought|said|did)\b/gi,
    fix: (_m, did, verb) =>
      `${did} ${({ went: 'go', saw: 'see', ate: 'eat', came: 'come', gave: 'give', took: 'take', bought: 'buy', said: 'say', did: 'do' } as Record<string, string>)[verb.toLowerCase()]}`,
    hi: '“Did” आ गया तो क्रिया अपने पहले रूप में लौट आती है।',
    en: 'After “did”, the action word goes back to its first form.',
    rule: 'rule-13',
  },
  {
    find: /\b(want|need|have) wake\b/gi,
    fix: (_m, v) => `${v} to wake`,
    hi: '“Want” या “need” के बाद “to” आता है।',
    en: '“Want” and “need” are followed by “to”.',
  },
  {
    find: /\bhow much price\b/gi,
    fix: 'what is the price',
    hi: '“How much” और “price” दोनों दाम पूछते हैं। एक ही काफ़ी है।',
    en: '“How much” and “price” both ask the cost. One is enough.',
  },
  {
    find: /\b(two|three|four|five|six|seven|ten) (day|week|month|year|kilo)\b/gi,
    fix: (_m, n, what) => `${n} ${what}s`,
    hi: 'एक से ज़्यादा हो तो “s” जोड़िए।',
    en: 'More than one takes an “s”.',
  },
  {
    find: /\b(kilo|kg|litre|cup|glass|packet)s? (?!of\b|please\b|is\b|are\b|and\b|or\b|for\b|in\b|to\b|from\b|per\b|on\b|with\b)(fresh )?(tomatoes|potatoes|onions|milk|tea|water|sugar|rice|chilies|coriander|coffee)\b/gi,
    fix: (m, measure, fresh, what) => `${m.split(' ')[0]} of ${fresh || ''}${what}`,
    hi: 'नाप और चीज़ के बीच “of” आता है।',
    en: 'Say “of” between the amount and the thing.',
  },
  {
    find: /\ba (apple|egg|umbrella|hour|orange|onion|elephant|old|empty|important)\b/gi,
    fix: (_m, w) => `an ${w}`,
    hi: 'स्वर की आवाज़ से पहले “a” नहीं, “an” आता है।',
    en: 'Before a vowel sound, say “an”, not “a”.',
    rule: 'rule-3',
  },
  {
    find: /^(\s*(?:bhaiya,? |didi,? )?)give me\b(?!.*please)/i,
    fix: (_m, start) => `${start}please give me`,
    hi: 'माँगते समय “please” जोड़िए। सुनने में अच्छा लगता है।',
    en: 'Add “please” when you ask for something. It sounds kinder.',
    rule: 'rule-18',
  },
];

const tidy = (s: string) => {
  const line = s.replace(/\s+/g, ' ').trim().replace(/\bi\b/g, 'I');
  return line.charAt(0).toUpperCase() + line.slice(1);
};

export function listen(said: string): Heard {
  // Hindi, in its own letters or typed in English ones ("mujhe chai chahiye")
  const roman = said.toLowerCase().match(/\b(mujhe|mera|meri|hai|hain|hoon|kya|kaise|kahan|chahiye|nahi|aap|main|karna|ka|ki|ko|dijiye|raha|rahi)\b/g);
  if (/[\u0900-\u097F]/.test(said) || (roman && roman.length >= 2)) {
    const t = translateHindiToEnglish(said);
    if (t.idealEnglish === UNKNOWN_SENTENCE) return { kind: 'unknown', said, english: '', notes: [] };
    return {
      kind: 'translated',
      said,
      english: t.idealEnglish,
      hindi: said,
      read: t.phoneticHindi,
      notes: t.culturalTipHindi ? [{ hi: t.culturalTipHindi, en: '' }] : [],
    };
  }

  let english = said;
  const notes: Heard['notes'] = [];

  if (detectHinglish(said).length) {
    const swapped = swapHinglish(said);
    english = swapped.text;
    for (const w of swapped.words) {
      notes.push({ hi: `“${w.said}” को अंग्रेज़ी में “${w.en}” कहते हैं।`, en: `“${w.said}” is “${w.en}” in English.` });
    }
  }
  for (const slip of SLIPS) {
    const next = english.replace(slip.find, slip.fix as any);
    if (next !== english) {
      english = next;
      notes.push({ hi: slip.hi, en: slip.en, rule: slip.rule });
    }
  }
  return { kind: notes.length ? 'fixed' : 'clear', said, english: tidy(english), notes };
}
