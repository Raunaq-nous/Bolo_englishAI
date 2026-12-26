import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { extractAuthUser } from '@/lib/auth';
import { rateLimit } from '@/lib/rate-limit';
import { sanitizeString } from '@/lib/security';
import {
  translateHindiToEnglish,
  analyzeEnglishMistakes,
  getOralChallenges,
} from '@/lib/translate-engine';
import { listen } from '@/lib/listen';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const level = searchParams.get('level')?.toLowerCase();

    let challenges = getOralChallenges();
    if (level && level !== 'all') {
      challenges = challenges.filter((c) => c.level.toLowerCase() === level);
    }

    return NextResponse.json({
      success: true,
      challenges,
    });
  } catch (error) {
    console.error('Error fetching oral challenges:', error);
    return NextResponse.json(
      { error: 'Failed to retrieve oral challenges' },
      { status: 500 }
    );
  }
}

const translateCoachSchema = z.object({
  action: z.enum(['translate', 'verify', 'listen']),
  hindiText: z.string().min(1, 'Hindi or Hinglish input is required'),
  targetEnglish: z.string().optional(),
  userAttempt: z.string().optional(),
});

async function award(request: NextRequest, ip: string, details: Record<string, unknown>) {
  try {
    const id =
      extractAuthUser(request)?.userId ??
      (await prisma.user.findFirst({ where: { email: 'shanti.devi@boloenglish.com' } }))?.id;
    if (!id) return;
    await prisma.user.update({
      where: { id },
      data: { totalPoints: { increment: 20 }, lastActiveDate: new Date() },
    });
    await prisma.auditLog.create({
      data: {
        userId: id,
        action: 'TRANSLATE_PRACTICE_VERIFY',
        resource: 'translate-coach',
        ipAddress: ip,
        details: JSON.stringify(details),
      },
    });
  } catch (dbErr) {
    console.warn('Could not record practice points:', dbErr);
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    const limit = rateLimit(`translate_coach_${ip}`, { intervalMs: 30000, maxRequests: 25 });
    if (!limit.success) {
      return NextResponse.json(
        { error: 'Please wait a moment before sending another request.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = translateCoachSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || 'Invalid input data' },
        { status: 400 }
      );
    }

    const { action, hindiText, targetEnglish, userAttempt } = parsed.data;
    const sanitizedHindi = sanitizeString(hindiText);

    // MODE 1: Translate Hindi to English & return phonetic audio guide
    if (action === 'translate') {
      const translation = translateHindiToEnglish(sanitizedHindi);
      return NextResponse.json({
        success: true,
        translation,
      });
    }

    // Free talk: one spoken sentence, in Hindi or English, with nothing to compare it to
    if (action === 'listen') {
      const answer = listen(sanitizedHindi);
      if (answer.kind !== 'unknown') await award(request, ip, { said: sanitizedHindi.substring(0, 50), kind: answer.kind });
      return NextResponse.json({ success: true, answer, pointsAwarded: answer.kind === 'unknown' ? 0 : 20 });
    }

    // MODE 2: Verify user's English attempt & diagnose all mistakes
    if (action === 'verify') {
      if (!userAttempt || userAttempt.trim().length === 0) {
        return NextResponse.json(
          { error: 'Please provide your spoken or typed English attempt to verify.' },
          { status: 400 }
        );
      }

      const sanitizedTarget = sanitizeString(targetEnglish || '');
      const sanitizedAttempt = sanitizeString(userAttempt);

      const verification = analyzeEnglishMistakes({
        hindiText: sanitizedHindi,
        targetEnglish: sanitizedTarget || sanitizedHindi,
        userAttempt: sanitizedAttempt,
      });

      await award(request, ip, {
        hindi: sanitizedHindi.substring(0, 50),
        score: verification.score,
        mistakesCount: verification.mistakes.length,
      });

      return NextResponse.json({
        success: true,
        verification,
        pointsAwarded: 20,
      });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (error) {
    console.error('Translate coach API error:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred in Translate Coach' },
      { status: 500 }
    );
  }
}
