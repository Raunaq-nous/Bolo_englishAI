'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { useAccessibility } from './ui/AccessibilityProvider';

export interface Stats {
  userName: string;
  streakCount: number;
  totalPoints: number;
  totalSessions: number;
  totalVocabCount: number;
  totalMessagesExchanged: number;
  isTrial?: boolean;
  week?: { date: string; count: number }[];
  todayCount?: number;
}

export function authHeader(): Record<string, string> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function useProgress() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<any[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const reload = useCallback(() => {
    fetch('/api/progress', { headers: authHeader() })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => {
        setStats(d.stats);
        setRecent(d.recentSessions || []);
        setState('ready');
      })
      .catch(() => setState('failed'));
  }, []);
  useEffect(reload, [reload]);
  return { stats, recent, state, reload };
}

/** Seven days standing on the line. The height is how many times you really practised. */
export default function Week({ week }: { week?: { date: string; count: number }[] }) {
  const { t, lang } = useAccessibility();
  if (!week?.length) return null;
  const most = Math.max(5, ...week.map((d) => d.count));
  const total = week.reduce((n, d) => n + d.count, 0);
  const name = (date: string) => new Date(`${date}T12:00:00`).toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'short' });
  return (
    <div className="stack sm">
      <p className="muted">
        {total === 0
          ? t('इस हफ़्ते अभी कुछ नहीं बोला। आज से शुरू कीजिए।', 'Nothing this week yet. Start today.')
          : t(`इन सात दिनों में आपने ${total} बार अभ्यास किया।`, `You practised ${total} ${total === 1 ? 'time' : 'times'} in these seven days.`)}
      </p>
      <div className="week">
        {week.map((d, i) => (
          <div key={d.date} className={i === week.length - 1 ? 'now' : ''}>
            <div className="up">
              {d.count > 0 && <span>{d.count}</span>}
              <i style={{ height: `${(d.count / most) * 70}%` }} />
            </div>
            <p className="day">{i === week.length - 1 ? t('आज', 'Today') : name(d.date)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
