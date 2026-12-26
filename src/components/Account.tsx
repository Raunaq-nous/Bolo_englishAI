'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Head } from './Shell';
import { useAccessibility } from './ui/AccessibilityProvider';

/** Sign in and sign up are the same short form. */
export default function Account({ isNew = false }: { isNew?: boolean }) {
  const { t } = useAccessibility();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);

  const enter = async (body: Record<string, string>) => {
    setProblem('');
    setBusy(true);
    try {
      const res = await fetch(isNew ? '/api/auth/register' : '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const d = await res.json();
      if (!res.ok) {
        setProblem(res.status === 401 ? t('ईमेल या पासवर्ड ठीक नहीं है।', 'The email or password is not right.') : t('खाता नहीं खुला। जाँचकर फिर कोशिश कीजिए।', d.error || 'That did not work. Check and try again.'));
        return;
      }
      if (d.token) localStorage.setItem('auth_token', d.token);
      if (d.user) localStorage.setItem('user', JSON.stringify(d.user));
      router.push(d.user?.role === 'ADMIN' ? '/admin' : '/dashboard');
      router.refresh();
    } catch {
      setProblem(t('इंटरनेट नहीं चल रहा। थोड़ी देर में फिर कोशिश कीजिए।', 'No internet just now. Try again in a moment.'));
    } finally {
      setBusy(false);
    }
  };
  const demo = (who: string) => enter({ email: `${who}@boloenglish.com`, password: 'BoloPass123!' });

  return (
    <div className="split">
      <div>
        {isNew ? (
          <Head hi="अपना खाता बनाइए" en="Make your account" subHi="आपके शब्द और आपकी प्रगति सिर्फ़ आपके नाम से रहेगी।" subEn="Your words and progress are kept under your own name." />
        ) : (
          <Head hi="फिर से नमस्ते" en="Hello again" subHi="अपने खाते में आइए।" subEn="Sign in to your account." />
        )}
        <form className="stack" onSubmit={(e) => { e.preventDefault(); enter(isNew ? { name, email, password } : { email, password }); }}>
          {isNew && <label className="field"><span>{t('आपका नाम', 'Your name')}</span><input required minLength={2} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>}
          <label className="field"><span>{t('ईमेल', 'Email')}</span><input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></label>
          <label className="field">
            <span>{t('पासवर्ड', 'Password')}</span>
            <input required type="password" minLength={isNew ? 8 : undefined} autoComplete={isNew ? 'new-password' : 'current-password'} value={password} onChange={(e) => setPassword(e.target.value)} />
            {isNew && <small className="muted small">{t('कम से कम 8 अक्षर।', 'At least 8 characters.')}</small>}
          </label>
          {problem && <p className="note" role="alert">{problem}</p>}
          <button type="submit" className="btn" disabled={busy}>{isNew ? t('खाता बनाइए', 'Make account') : t('अंदर आइए', 'Sign in')}</button>
        </form>
        <p style={{ marginTop: '1.5rem' }}>
          <Link className="link" href={isNew ? '/login' : '/register'}>{isNew ? t('मेरा खाता पहले से है', 'I already have an account') : t('नया खाता बनाइए', 'Make a new account')}</Link>
        </p>
      </div>
      {!isNew && (
        <aside className="stack sm">
          <h2>{t('बस देखना है?', 'Just looking?')}</h2>
          <p>{t('ये दो नमूने सबके लिए खुले हैं। इनमें निजी बात मत लिखिए।', 'These two samples are open to everyone. Please do not write anything private in them.')}</p>
          <div className="row">
            <button type="button" className="btn plain" disabled={busy} onClick={() => demo('shanti.devi')}>{t('सीखने वाली: शांति देवी', 'Learner: Shanti Devi')}</button>
            <button type="button" className="btn plain" disabled={busy} onClick={() => demo('aarti.didi')}>{t('टीचर: आरती दीदी', 'Teacher: Aarti Didi')}</button>
          </div>
        </aside>
      )}
    </div>
  );
}
