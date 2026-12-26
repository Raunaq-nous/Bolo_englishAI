'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Pair from '@/components/Pair';
import { Head, SubTabs } from '@/components/Shell';
import { authHeader } from '@/components/Week';
import { useAccessibility } from '@/components/ui/AccessibilityProvider';

function Choice<T extends string | number | boolean>({ title, options, value, onPick }: { title: string; options: [T, string][]; value: T; onPick: (v: T) => void }) {
  return (
    <div className="stack sm">
      <h2>{title}</h2>
      <div className="chips" role="group" aria-label={title}>
        {options.map(([v, name]) => <button key={String(v)} type="button" className="chip" aria-pressed={value === v} onClick={() => onPick(v)}>{name}</button>)}
      </div>
    </div>
  );
}

export default function SettingsPage() {
  const s = useAccessibility();
  const { t, set } = s;
  const [who, setWho] = useState<{ name: string; role: string } | null>(null);
  useEffect(() => {
    fetch('/api/auth/me', { headers: authHeader() })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => setWho(d.user || null))
      .catch(() => setWho(null));
  }, []);
  const leave = async () => {
    await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    localStorage.removeItem('user');
    localStorage.removeItem('auth_token');
    setWho(null);
    s.tell(t('आप खाते से बाहर आ गए।', 'You are signed out.'));
  };
  return (
    <>
      <SubTabs of="mine" />
      <Head hi="अपने हिसाब से बनाइए" en="Make it comfortable" />
      <div className="split">
        <div className="stack lg">
          <Choice title={t('ऐप किस भाषा में बोले', 'App language')} value={s.lang} onPick={(lang) => set({ lang })} options={[['hi', 'हिंदी'], ['en', 'English']]} />
          <Choice title={t('अक्षर कितने बड़े', 'Text size')} value={s.fontSize} onPick={(fontSize) => set({ fontSize })} options={[['normal', t('सामान्य', 'Normal')], ['large', t('बड़े', 'Large')], ['extra-large', t('बहुत बड़े', 'Very large')]]} />
          <Choice title={t('दीदी कितना धीरे बोलें', 'How fast Didi speaks')} value={s.soundSpeed} onPick={(soundSpeed) => set({ soundSpeed })} options={[[0.65, t('बहुत धीरे', 'Very slow')], [0.85, t('धीरे', 'Slow')], [1, t('सामान्य', 'Normal')]]} />
          <Choice title={t('रंग', 'Colour')} value={s.theme} onPick={(theme) => set({ theme })} options={[['auto', t('फ़ोन जैसा', 'Same as my phone')], ['light', t('उजला', 'Light')], ['dark', t('काला', 'Dark')]]} />
          <Choice title={t('लिखावट कितनी गहरी', 'How bold the contrast is')} value={s.highContrast} onPick={(highContrast) => set({ highContrast })} options={[[false, t('सामान्य', 'Normal')], [true, t('और गहरी', 'Stronger')]]} />
        </div>
        <aside className="stack lg">
          <div className="stack sm">
            <p className="muted">{t('ऐसा दिखेगा और सुनाई देगा', 'This is how it will look and sound')}</p>
            <Pair big en="I want tea." hi="मुझे चाय चाहिए।" />
          </div>
          <div className="stack sm">
            <h2>{t('आपका खाता', 'Your account')}</h2>
            {who ? (
              <>
                <p>{t(`आप ${who.name} के नाम से हैं।`, `You are signed in as ${who.name}.`)}</p>
                {who.role === 'ADMIN' && <Link className="link" href="/admin">{t('टीचर का पन्ना', 'Teacher’s page')}</Link>}
                <button type="button" className="btn plain" style={{ justifySelf: 'start' }} onClick={leave}>{t('बाहर आइए', 'Sign out')}</button>
              </>
            ) : (
              <>
                <p>{t('खाता बनाएँगे तो आपकी प्रगति और शब्द अलग रहेंगे।', 'With an account, your progress and words are kept apart from everyone else’s.')}</p>
                <div className="row">
                  <Link className="btn" href="/register">{t('खाता बनाइए', 'Make an account')}</Link>
                  <Link className="btn plain" href="/login">{t('मेरा खाता है', 'I have one')}</Link>
                </div>
              </>
            )}
          </div>
          <div className="stack sm">
            <h2>{t('फ़ोन पर रखिए', 'Keep it on your phone')}</h2>
            <p>{t('एक बार जोड़ लीजिए, फिर बाकी ऐप की तरह खुलेगा।', 'Add it once and it opens like any other app.')}</p>
            <Link className="link" href="/install">{t('कैसे जोड़ें, देखिए', 'See how')}</Link>
          </div>
        </aside>
      </div>
    </>
  );
}
