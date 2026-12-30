import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { greet } from '@/lib/greet';
import { extractAuthUser } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';
import { sanitizeString } from '@/lib/security';
import { generateAartiCoaching } from '@/lib/aarti-engine';
import { generateOpenRouterAartiReply } from '@/lib/openrouter';

const respondSchema = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
  scenarioSlug: z.string().default('sabzi-mandi'),
  characterName: z.string().default('Aarti Didi'),
  userMessage: z.string().min(1, 'Message cannot be empty'),
});

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    const limit = rateLimit(`chat_respond_${ip}`, { intervalMs: 30000, maxRequests: 20 });
    if (!limit.success) {
      return NextResponse.json(
        { error: 'Please wait a moment before sending your next voice message.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = respondSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || 'Invalid input data' },
        { status: 400 }
      );
    }

    const { sessionId, scenarioSlug, characterName } = parsed.data;
    const rawUserMessage = sanitizeString(parsed.data.userMessage);

    // Verify session
    const session = await prisma.conversationSession.findUnique({
      where: { id: sessionId },
      include: {
        user: true,
        scenario: true,
      },
    });

    if (!session) {
      return NextResponse.json({ error: 'Conversation session not found' }, { status: 404 });
    }

    // A signed-in learner's talk belongs to them alone; the shared trial talk belongs to the demo learner
    const caller = extractAuthUser(request)?.userId;
    const isTrial = session.user.email === 'shanti.devi@boloenglish.com';
    if (session.userId !== caller && !isTrial) {
      return NextResponse.json({ error: 'Conversation session not found' }, { status: 404 });
    }

    // Generate Aarti Didi coaching (OpenRouter default when configured, deterministic fallback otherwise)
    const fallbackCoaching = generateAartiCoaching({
      scenarioSlug: session.scenario?.slug || scenarioSlug,
      characterName: session.scenario?.characterName || characterName,
      userText: rawUserMessage,
    });
    const liveCoaching = await generateOpenRouterAartiReply({
      scenarioSlug: session.scenario?.slug || scenarioSlug,
      characterName: session.scenario?.characterName || characterName,
      userText: rawUserMessage,
    });
    const aiProvider: 'openrouter' | 'heuristic' = liveCoaching ? 'openrouter' : 'heuristic';
    const coaching = liveCoaching
      ? {
          ...fallbackCoaching,
          reply: liveCoaching.reply,
          hindiTranslation: liveCoaching.hindiTranslation || fallbackCoaching.hindiTranslation,
          correction: liveCoaching.correction,
          explanationHindi: liveCoaching.explanationHindi ?? fallbackCoaching.explanationHindi,
          clarityScore: liveCoaching.clarityScore,
        }
      : fallbackCoaching;

    // Save User Message with gentle correction card details
    const userMsgRecord = await prisma.message.create({
      data: {
        sessionId,
        sender: 'USER',
        text: rawUserMessage,
        correctedSentence: coaching.correction,
        explanationHindi: coaching.explanationHindi,
        clarityScore: coaching.clarityScore,
      },
    });

    // Save AI Character Response with Hindi translation
    const aiMsgRecord = await prisma.message.create({
      data: {
        sessionId,
        sender: 'AI',
        text: greet(coaching.reply, session.user.name),
        hindiTranslation: greet(coaching.hindiTranslation, session.user.name),
      },
    });

    // Award 25 points for active practice & update last active date
    await prisma.user.update({
      where: { id: session.userId },
      data: {
        totalPoints: { increment: 25 },
        lastActiveDate: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      aiProvider,
      reply: aiMsgRecord.text,
      hindiTranslation: aiMsgRecord.hindiTranslation,
      clarityScore: coaching.clarityScore,
      correction: coaching.correction ? {
        correctedSentence: coaching.correction,
        explanationHindi: coaching.explanationHindi,
      } : null,
      userMessage: userMsgRecord,
      aiMessage: aiMsgRecord,
      coaching: {
        correction: coaching.correction,
        explanationHindi: coaching.explanationHindi,
        clarityScore: coaching.clarityScore,
        detectedHinglishWords: coaching.detectedHinglishWords,
      },
    });
  } catch (error) {
    console.error('Chat response error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred while processing your message' },
      { status: 500 }
    );
  }
}
