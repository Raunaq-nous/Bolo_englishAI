export type Level = 'all' | 'level_0' | 'beginner' | 'intermediate' | 'advanced';

export const LEVELS: { id: Level; hi: string; en: string }[] = [
  { id: 'all', hi: 'सब', en: 'All' },
  { id: 'level_0', hi: 'पहला कदम', en: 'First steps' },
  { id: 'beginner', hi: 'आसान', en: 'Easy' },
  { id: 'intermediate', hi: 'थोड़ा आगे', en: 'Next' },
  { id: 'advanced', hi: 'कठिन', en: 'Harder' },
];

export function levelName(id?: string | null) {
  return LEVELS.find((l) => l.id === (id || 'beginner').toLowerCase()) || LEVELS[2];
}
