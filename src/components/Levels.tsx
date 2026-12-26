'use client';

import { LEVELS, Level } from '@/lib/curriculum';
import { useAccessibility } from './ui/AccessibilityProvider';

/** Shows only the levels that have something in them. */
export default function Levels({ value, onPick, has }: { value: Level; onPick: (level: Level) => void; has: (string | null | undefined)[] }) {
  const { t } = useAccessibility();
  const there = new Set(has.map((h) => (h || 'beginner').toLowerCase()));
  return (
    <div className="chips" role="group" aria-label={t('कितना कठिन', 'How hard')}>
      {LEVELS.filter((l) => l.id === 'all' || there.has(l.id)).map((l) => (
        <button key={l.id} type="button" className="chip" aria-pressed={value === l.id} onClick={() => onPick(l.id)}>
          {t(l.hi, l.en)}
        </button>
      ))}
    </div>
  );
}
