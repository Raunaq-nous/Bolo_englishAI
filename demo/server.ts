/**
 * Stands in for the server in the copy anyone can try from the portfolio.
 * It runs the same lessons, rules and replies, and keeps everything in memory: closing the tab forgets it.
 */
import { listen } from '@/lib/listen';
import { translateHindiToEnglish, analyzeEnglishMistakes } from '@/lib/translate-engine';
import { GOLDEN_RULES } from '@/lib/golden-rules-curriculum';
import { checkRuleAnswer } from '@/lib/rule-check';
import { replyAbroad } from '@/lib/abroad';
import { generateAartiCoaching } from '@/lib/aarti-engine';
import { scenarios, words as startWords } from './sample';

let words = [...startWords] as any[];
let points = 640;
let n = 0;
const today = [2];
const talks: Record<string, any[]> = {};
const day = (back: number) => new Date(Date.now() - back * 864e5 + 5.5 * 36e5).toISOString().slice(0, 10);
const did = (p: number) => { points += p; today[0]++; };
const id = () => `d${++n}`;

function answer(url: URL, method: string, b: any): [number, any] {
  const path = url.pathname.slice(url.pathname.indexOf('/api/') + 5).replace(/\/$/, '');
  if (path === 'progress') {
    const week = [3, 5, 0, 4, 6, 5].map((count, i) => ({ date: day(6 - i), count })).concat({ date: day(0), count: today[0] });
    return [200, { stats: { userName: 'Shanti Devi', streakCount: 7, totalPoints: points, totalSessions: Object.keys(talks).length || 1, totalVocabCount: words.length, totalMessagesExchanged: 0, isTrial: true, week, todayCount: today[0] }, recentSessions: [{ id: 'r1', scenario: scenarios[0], _count: { messages: 5 } }] }];
  }
  if (path === 'scenarios') return [200, { scenarios }];
  if (path.startsWith('scenarios/')) {
    const s = scenarios.find((x: any) => x.slug === path.slice(10));
    if (!s) return [404, {}];
    talks[s.slug] ||= [{ id: id(), sender: 'AI', text: s.starterAudioText, hindiTranslation: s.starterAudioHindi }];
    return [200, { scenario: s, session: { id: s.slug }, messages: talks[s.slug] }];
  }
  if (path === 'chat/respond') {
    const c = generateAartiCoaching({ scenarioSlug: b.scenarioSlug, characterName: b.characterName, userText: b.userMessage });
    const userMessage = { id: id(), sender: 'USER', text: b.userMessage, correctedSentence: c.correction, explanationHindi: c.explanationHindi };
    const aiMessage = { id: id(), sender: 'AI', text: c.reply, hindiTranslation: c.hindiTranslation };
    talks[b.sessionId]?.push(userMessage, aiMessage);
    did(25);
    return [200, { userMessage, aiMessage }];
  }
  if (path === 'translate-coach') {
    if (b.action === 'translate') return [200, { translation: translateHindiToEnglish(b.hindiText) }];
    did(20);
    if (b.action === 'listen') return [200, { answer: listen(b.hindiText) }];
    return [200, { verification: analyzeEnglishMistakes({ hindiText: b.hindiText, targetEnglish: b.targetEnglish, userAttempt: b.userAttempt }) }];
  }
  if (path === 'grammar/rules') {
    const q = GOLDEN_RULES.find((r) => r.id === b.ruleId)?.practiceQuestions.find((x) => x.id === b.questionId);
    if (!q) return [404, {}];
    const r = checkRuleAnswer(q, b.selectedAnswer, b.spokenTranscript);
    if (r.isCorrect) did(25);
    return [200, { success: true, ...r }];
  }
  if (path === 'roleplay/chat') return [200, replyAbroad(b.scenarioId, b.message)];
  if (path === 'vocabulary') {
    if (method === 'POST') words = [{ id: id(), difficulty: 'BEGINNER', ...b }, ...words];
    if (method === 'DELETE') words = words.filter((w) => w.id !== url.searchParams.get('id'));
    return [200, { success: true, vocabulary: words }];
  }
  if (path === 'grammar/evaluate' || path === 'learn') { did(10); return [200, { success: true }]; }
  if (path === 'auth/me') return [200, { user: null }];
  if (path.startsWith('auth/')) return [400, { error: 'This is a copy to try, so it has no accounts. Open the live app to make one.' }];
  return [403, {}];
}

if (typeof window !== 'undefined' && !(window as any).__bolo) {
  (window as any).__bolo = true;
  const real = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof URL ? input : input.url, location.href);
    if (!url.pathname.includes('/api/')) return real(input, init);
    const [status, body] = answer(url, init?.method || 'GET', init?.body ? JSON.parse(String(init.body)) : {});
    return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
  };
}
export {};
