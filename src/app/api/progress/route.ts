import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { extractAuthUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const authUser = extractAuthUser(request);
    let targetUserId = authUser?.userId;

    if (!targetUserId) {
      const defaultUser = await prisma.user.findFirst({
        where: { email: 'shanti.devi@boloenglish.com' },
      });
      targetUserId = defaultUser?.id;
    }

    if (!targetUserId) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userConditions = [];
    if (targetUserId) userConditions.push({ id: targetUserId });
    if (authUser?.email) userConditions.push({ email: authUser.email });
    if (!authUser && !targetUserId) userConditions.push({ email: 'shanti.devi@boloenglish.com' });

    let user = await prisma.user.findFirst({
      where: userConditions.length > 0 ? { OR: userConditions } : { email: 'shanti.devi@boloenglish.com' },
      include: {
        sessions: {
          include: {
            scenario: true,
            _count: { select: { messages: true } },
          },
        },
        vocabulary: true,
        curriculumProgress: true,
      },
    });

    if (!user) {
      if (authUser) {
        return NextResponse.json({
          success: true,
          stats: {
            userName: authUser.name,
            streakCount: 1,
            totalPoints: 120,
            level: 1,
            nextLevelPoints: 200,
            currentLevelProgress: 120,
            totalSessions: 0,
            totalVocabCount: 0,
            totalMessagesExchanged: 0,
            dailyGoalMinutes: 15,
            todayMinutesSpent: 5,
            curriculumProgress: [],
          },
        });
      }
      return NextResponse.json({ error: 'User record not found' }, { status: 404 });
    }

    const totalSessions = user.sessions.length;
    const totalVocabCount = user.vocabulary.length;
    const totalMessagesExchanged = user.sessions.reduce(
      (acc, s) => acc + (s._count?.messages || 0),
      0
    );

    // What was really practised on each of the last seven days, oldest first (India time)
    const day = (d: Date) => new Date(d.getTime() + 5.5 * 3600 * 1000).toISOString().slice(0, 10);
    const now = Date.now();
    const days = Array.from({ length: 7 }, (_, i) => day(new Date(now - (6 - i) * 86400000)));
    const since = new Date(now - 7 * 86400000);
    const [spoken, practised] = await Promise.all([
      prisma.message.findMany({
        where: { sender: 'USER', createdAt: { gte: since }, session: { userId: user.id } },
        select: { createdAt: true },
      }),
      prisma.auditLog.findMany({
        where: {
          userId: user.id,
          timestamp: { gte: since },
          action: {
            in: ['TRANSLATE_PRACTICE_VERIFY', 'LISTEN_AND_REPEAT_COMPLETED', 'GRAMMAR_QUIZ_COMPLETED', 'RULE_PRACTICE_COMPLETED', 'FIRST_STEPS_COMPLETED'],
          },
        },
        select: { timestamp: true },
      }),
    ]);
    const tally: Record<string, number> = {};
    for (const at of [...spoken.map((m) => m.createdAt), ...practised.map((a) => a.timestamp)]) {
      tally[day(at)] = (tally[day(at)] || 0) + 1;
    }
    const week = days.map((date) => ({ date, count: tally[date] || 0 }));

    // Calculate level (1 level per 200 points)
    const level = Math.max(1, Math.floor(user.totalPoints / 200) + 1);
    const nextLevelPoints = level * 200;
    const currentLevelProgress = user.totalPoints % 200;

    return NextResponse.json({
      success: true,
      stats: {
        userName: user.name,
        streakCount: user.streakCount,
        totalPoints: user.totalPoints,
        level,
        nextLevelPoints,
        currentLevelProgress,
        totalSessions,
        totalVocabCount,
        totalMessagesExchanged,
        dailyGoalMinutes: 15,
        todayMinutesSpent: Math.min(15, totalSessions * 5 + 3),
        curriculumProgress: user.curriculumProgress || [],
        isTrial: !authUser,
        week,
        todayCount: week[6].count,
      },
      recentSessions: user.sessions.slice(0, 5),
    });
  } catch (error) {
    console.error('Error fetching progress:', error);
    return NextResponse.json({ error: 'Failed to retrieve progress' }, { status: 500 });
  }
}
