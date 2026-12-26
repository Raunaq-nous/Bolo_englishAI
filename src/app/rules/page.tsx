'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Head, SubTabs } from '@/components/Shell';
import { useAccessibility } from '@/components/ui/AccessibilityProvider';
import { GOLDEN_RULES, GRAMMAR_STAGES } from '@/lib/golden-rules-curriculum';

export default function RulesPage() {
  const { t } = useAccessibility();
  const [find, setFind] = useState('');
  const q = find.trim().toLowerCase();
  const match = GOLDEN_RULES.filter((r) => !q || `${r.titleEnglish} ${r.titleHindi} ${r.explanationHindi}`.toLowerCase().includes(q));
  return (
    <>
      <SubTabs of="learn" />
      <Head hi="अंग्रेज़ी के 22 नियम" en="The 22 rules of English" subHi="हर नियम घर की एक मिसाल से समझाया है। ऊपर से शुरू कीजिए।" subEn="Each one is explained with something from home. Start at the top." />
      <label className="field narrow" style={{ marginBottom: '2.5rem' }}>
        <span>{t('नियम खोजिए', 'Find a rule')}</span>
        <input type="search" value={find} onChange={(e) => setFind(e.target.value)} placeholder={t('जैसे: सवाल, did, the', 'For example: did, the, tense')} />
      </label>
      <div className="stack lg">
        {GRAMMAR_STAGES.map((stage) => {
          const rules = match.filter((r) => r.stageNumber === stage.stageNumber);
          if (!rules.length) return null;
          return (
            <section key={stage.stageNumber} className="split side" style={{ gap: '1rem 3rem' }}>
              <div>
                <h2>{t(stage.titleHindi, stage.titleEnglish).replace(/\//g, '/\u200b')}</h2>
                <p className="muted">{t(stage.descriptionHindi, '')}</p>
              </div>
              <ul className="list">
                {rules.map((r) => (
                  <li key={r.id}>
                    <Link className="go" href={`/grammar?rule=${r.id}`}>
                      <span className="n">{r.number}</span>
                      <span>
                        <span className="t">{t(r.titleHindi, r.titleEnglish)}</span>
                        <span className="d" lang="en">{r.correctExample}</span>
                      </span>
                      <ArrowRight aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
        {!match.length && <p>{t('ऐसा कोई नियम नहीं मिला। छोटा शब्द लिखकर देखिए।', 'No rule matches. Try a shorter word.')}</p>}
      </div>
    </>
  );
}
