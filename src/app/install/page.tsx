'use client';

import React, { useEffect, useState } from 'react';
import { Head, SubTabs } from '@/components/Shell';
import { useAccessibility } from '@/components/ui/AccessibilityProvider';

const STEPS: { hi: string; en: string; steps: [string, string][] }[] = [
  {
    hi: 'Android फ़ोन',
    en: 'Android phone',
    steps: [
      ['Chrome में ऊपर दाएँ कोने के तीन बिंदु दबाइए।', 'In Chrome, press the three dots at the top right.'],
      ['“Install app” या “Add to Home screen” दबाइए।', 'Press “Install app” or “Add to Home screen”.'],
      ['“Install” दबाइए। Bolo English का निशान फ़ोन पर आ जाएगा।', 'Press “Install”. Bolo English appears on your phone.'],
    ],
  },
  {
    hi: 'iPhone या iPad',
    en: 'iPhone or iPad',
    steps: [
      ['Safari में नीचे Share का बटन दबाइए। (चौकोर डिब्बा, ऊपर जाता तीर)', 'In Safari, press Share at the bottom. (A square with an arrow going up.)'],
      ['सूची में नीचे जाकर “Add to Home Screen” दबाइए।', 'Scroll down and press “Add to Home Screen”.'],
      ['ऊपर दाएँ कोने में “Add” दबाइए।', 'Press “Add” at the top right.'],
    ],
  },
];

export default function InstallPage() {
  const { t } = useAccessibility();
  const [ask, setAsk] = useState<any>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) setDone(true);
    const keep = (e: Event) => { e.preventDefault(); setAsk(e); };
    const finish = () => setDone(true);
    window.addEventListener('beforeinstallprompt', keep);
    window.addEventListener('appinstalled', finish);
    return () => {
      window.removeEventListener('beforeinstallprompt', keep);
      window.removeEventListener('appinstalled', finish);
    };
  }, []);
  const install = async () => {
    ask.prompt();
    const { outcome } = await ask.userChoice;
    if (outcome === 'accepted') setDone(true);
    setAsk(null);
  };
  return (
    <>
      <SubTabs of="mine" />
      <Head hi="फ़ोन पर रखिए" en="Keep it on your phone" subHi="Play Store की ज़रूरत नहीं। तीन बार दबाना है।" subEn="No app store needed. It takes three presses." />
      <div className="stack lg">
        {done && <p className="note">{t('Bolo English आपके फ़ोन पर है।', 'Bolo English is on your phone.')}</p>}
        {ask && !done && <button type="button" className="btn" style={{ justifySelf: 'start' }} onClick={install}>{t('अभी जोड़िए', 'Add it now')}</button>}
        <div className="cards" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 22rem), 1fr))' }}>
          {STEPS.map((p) => (
            <section key={p.en} className="stack sm">
              <h2>{t(p.hi, p.en)}</h2>
              <ol className="list">
                {p.steps.map(([hi, en], i) => (
                  <li key={en} className="go" style={{ gridTemplateColumns: 'auto minmax(0,1fr)' }}><span className="n">{i + 1}</span><span>{t(hi, en)}</span></li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
