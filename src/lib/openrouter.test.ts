import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getOpenRouterConfig, isOpenRouterConfigured } from './openrouter.ts';
import { evaluateExercise, normalizeText } from './ai-engine.ts';

test('OpenRouter reports unconfigured cleanly without OPENROUTER_API_KEY', () => {
  const prev = process.env.OPENROUTER_API_KEY;
  delete process.env.OPENROUTER_API_KEY;
  assert.equal(isOpenRouterConfigured(), false);
  const cfg = getOpenRouterConfig();
  assert.equal(cfg.configured, false);
  assert.equal(cfg.baseUrl, 'https://openrouter.ai/api/v1');
  if (prev !== undefined) process.env.OPENROUTER_API_KEY = prev;
});

test('OpenRouter reads fallback models when configured', () => {
  const prevKey = process.env.OPENROUTER_API_KEY;
  const prevFb = process.env.OPENROUTER_FALLBACK_MODELS;
  process.env.OPENROUTER_API_KEY = 'test-placeholder';
  process.env.OPENROUTER_FALLBACK_MODELS = 'google/gemini-2.5-flash, anthropic/claude-haiku-4.5';
  const cfg = getOpenRouterConfig();
  assert.equal(cfg.configured, true);
  assert.deepEqual(cfg.fallbackModels, ['google/gemini-2.5-flash', 'anthropic/claude-haiku-4.5']);
  if (prevKey === undefined) delete process.env.OPENROUTER_API_KEY;
  else process.env.OPENROUTER_API_KEY = prevKey;
  if (prevFb === undefined) delete process.env.OPENROUTER_FALLBACK_MODELS;
  else process.env.OPENROUTER_FALLBACK_MODELS = prevFb;
});

test('deterministic offline exercise evaluation works accurately', () => {
  assert.equal(normalizeText('Hello,  World!'), 'hello world');
  const exact = evaluateExercise({
    type: 'FILL_BLANK',
    userResponse: 'Coriander',
    correctResponse: 'coriander',
  });
  assert.equal(exact.isCorrect, true);
  assert.equal(exact.score, 100);
});
