import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { rateLimit } from '@/lib/rate-limit';
import { sanitizeString } from '@/lib/security';
import { replyAbroad } from '@/lib/abroad';
import { generateOpenRouterRoleplayReply } from '@/lib/openrouter';

const roleplaySchema = z.object({
  scenarioId: z.string().default('general'),
  character: z.string().default('AI Language Partner'),
  message: z.string().min(1, 'Message cannot be empty'),
  history: z.array(z.object({
    role: z.enum(['user', 'assistant']),
    text: z.string(),
  })).optional().default([]),
});

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    const limit = rateLimit(`roleplay_${ip}`, { intervalMs: 30000, maxRequests: 15 });
    if (!limit.success) {
      return NextResponse.json(
        { error: 'Speech evaluation rate limit reached. Please wait a few seconds.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = roleplaySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || 'Invalid input' },
        { status: 400 }
      );
    }

    const { scenarioId, character } = parsed.data;
    const userMessage = sanitizeString(parsed.data.message);

    const live = await generateOpenRouterRoleplayReply({ scenarioId, character, message: userMessage });
    const aiProvider: 'openrouter' | 'heuristic' = live ? 'openrouter' : 'heuristic';
    const { reply: assistantReply, supportiveCoaching, speechClarityScore } = live ?? replyAbroad(scenarioId, userMessage);

    return NextResponse.json({
      success: true,
      aiProvider,
      reply: assistantReply,
      character,
      speechClarityScore,
      supportiveCoaching,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Roleplay chat error:', error);
    return NextResponse.json(
      { error: 'Failed to process conversational dialogue' },
      { status: 500 }
    );
  }
}
