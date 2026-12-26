'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Head } from '@/components/Shell';
import { authHeader } from '@/components/Week';
import { useAccessibility } from '@/components/ui/AccessibilityProvider';

export default function TeacherPage() {
  const { t, lang } = useAccessibility();
  const [a, setA] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [state, setState] = useState<'loading' | 'ready' | 'locked' | 'failed'>('loading');
  const [find, setFind] = useState('');

  const load = useCallback(async () => {
    setState('loading');
    try {
      const [one, two] = await Promise.all([fetch('/api/admin/analytics', { headers: authHeader() }), fetch('/api/admin/audit-logs?limit=40', { headers: authHeader() })]);
      if (one.status === 401 || one.status === 403) return setState('locked');
      if (!one.ok || !two.ok) return setState('failed');
      setA((await one.json()).analytics);
      setLogs((await two.json()).logs || []);
      setState('ready');
    } catch {
      setState('failed');
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (state === 'loading') return <p className="wait">{t('आ रहा है…', 'Loading…')}</p>;
  if (state === 'locked')
    return (
      <div className="stack narrow">
        <Head hi="यह पन्ना टीचर के लिए है" en="This page is for the teacher" subHi="टीचर के खाते से अंदर आइए।" subEn="Sign in with a teacher account to see it." />
        <Link className="btn" style={{ justifySelf: 'start' }} href="/login">{t('अंदर आइए', 'Sign in')}</Link>
      </div>
    );
  if (state === 'failed')
    return (
      <div className="stack narrow">
        <Head hi="पन्ना नहीं खुला" en="The page did not load" />
        <button type="button" className="btn" style={{ justifySelf: 'start' }} onClick={load}>{t('फिर से खोलिए', 'Try again')}</button>
      </div>
    );

  const most = Math.max(1, ...a.topScenarios.map((s: any) => s.sessionCount));
  const q = find.trim().toLowerCase();
  const shown = logs.filter((l) => !q || `${l.action} ${l.resource} ${l.user?.name || ''}`.toLowerCase().includes(q));
  return (
    <div className="stack lg">
      <section>
        <div className="row apart">
          <Head hi="टीचर का पन्ना" en="Teacher’s page" />
          <button type="button" className="btn plain" onClick={load}>{t('ताज़ा कीजिए', 'Refresh')}</button>
        </div>
        <dl className="facts">
          <div><dt>{t('सीखने वाले', 'Learners')}</dt><dd>{a.totalLearners}</dd></div>
          <div><dt>{t('बातचीत', 'Talks started')}</dt><dd>{a.totalSessions}</dd></div>
          <div><dt>{t('बोले गए संदेश', 'Lines in talks')}</dt><dd>{a.totalMessages}</dd></div>
          <div><dt>{t('सहेजे शब्द', 'Words saved')}</dt><dd>{a.totalVocabulary}</dd></div>
        </dl>
      </section>
      <section className="stack">
        <h2>{t('कौन सी बातचीत ज़्यादा हुई', 'Which talks people start')}</h2>
        <ul className="list">
          {a.topScenarios.map((s: any) => (
            <li key={s.slug} style={{ paddingBlock: '0.9rem' }}>
              <div className="row apart"><span className="go-t"><strong>{t(s.titleHindi, s.title)}</strong></span><span>{s.sessionCount}</span></div>
              <div aria-hidden style={{ height: 'var(--thick)', background: 'var(--rani)', width: `${(s.sessionCount / most) * 100}%`, marginTop: '0.4rem' }} />
            </li>
          ))}
        </ul>
      </section>
      <section className="stack">
        <h2>{t('हाल में क्या हुआ', 'What happened lately')}</h2>
        <label className="field narrow"><span>{t('खोजिए', 'Find')}</span><input type="search" value={find} onChange={(e) => setFind(e.target.value)} /></label>
        <div className="table" tabIndex={0} role="region" aria-label={t('हाल में क्या हुआ', 'What happened lately')}>
          <table>
            <thead><tr><th>{t('क्या', 'What')}</th><th>{t('किसने', 'Who')}</th><th>{t('कहाँ', 'Where')}</th><th>{t('कब', 'When')}</th></tr></thead>
            <tbody>
              {shown.map((l) => (
                <tr key={l.id}>
                  <td lang="en">{l.action.replace(/_/g, ' ').toLowerCase().replace(/^./, (c: string) => c.toUpperCase())}</td>
                  <td>{l.user?.name || t('मेहमान', 'Guest')}</td>
                  <td lang="en">{l.resource}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{new Date(l.timestamp).toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!shown.length && <p>{t('कुछ नहीं मिला।', 'Nothing found.')}</p>}
      </section>
    </div>
  );
}
