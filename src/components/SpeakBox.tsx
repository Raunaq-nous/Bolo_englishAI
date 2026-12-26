'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, Square, ArrowRight } from 'lucide-react';
import { useAccessibility } from './ui/AccessibilityProvider';

const FLAT = 'M0 60 L1000 60';

/** The line, drawn as a wave whose height follows the voice. */
function wavePath(level: number, time: number) {
  let d = '';
  for (let x = 0; x <= 1000; x += 10) {
    const p = x / 1000;
    const hill = Math.sin(p * Math.PI);
    const y = 60 + level * 46 * hill * Math.sin(p * 34 + time * 7) * (0.6 + 0.4 * Math.sin(p * 11 - time * 3));
    d += `${x ? 'L' : 'M'}${x} ${y.toFixed(1)}`;
  }
  return d;
}

/**
 * One way to answer, used on every practice screen: press and speak, or type.
 * `listenIn` is the language the phone should expect to hear.
 */
export default function SpeakBox({
  onSaid,
  listenIn = 'en-IN',
  busy = false,
  compact = false,
  prompt,
  typing = true,
  placeholder,
}: {
  onSaid: (text: string) => void;
  listenIn?: 'en-IN' | 'hi-IN';
  busy?: boolean;
  compact?: boolean;
  prompt?: string;
  typing?: boolean;
  placeholder?: string;
}) {
  const { t } = useAccessibility();
  const [on, setOn] = useState(false);
  const [heard, setHeard] = useState('');
  const [problem, setProblem] = useState('');
  const [typed, setTyped] = useState('');
  const path = useRef<SVGPathElement>(null);
  const rec = useRef<any>(null);
  const stream = useRef<MediaStream | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const level = useRef(0);
  const meter = useRef<AnalyserNode | null>(null);
  const said = useRef(onSaid);
  said.current = onSaid;

  const release = useCallback(() => {
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
    audio.current?.close().catch(() => {});
    audio.current = null;
    meter.current = null;
  }, []);

  useEffect(
    () => () => {
      try {
        rec.current?.abort();
      } catch {
        // already stopped
      }
      release();
    },
    [release]
  );

  useEffect(() => {
    if (!on) {
      path.current?.setAttribute('d', FLAT);
      return;
    }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let shown = 0;
    const buffer = new Uint8Array(256);
    const draw = (ms: number) => {
      let want = level.current;
      if (meter.current) {
        meter.current.getByteTimeDomainData(buffer);
        let sum = 0;
        for (const v of buffer) sum += (v - 128) ** 2;
        want = Math.min(1, Math.sqrt(sum / buffer.length) / 22);
      }
      shown += (Math.max(want, 0.07) - shown) * 0.18;
      level.current *= 0.985;
      path.current?.setAttribute('d', wavePath(shown, ms / 1000));
      frame = requestAnimationFrame(draw);
    };
    if (still) path.current?.setAttribute('d', wavePath(0.35, 1));
    else frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [on]);

  const stop = () => {
    try {
      rec.current?.stop();
    } catch {
      // already stopped
    }
    setOn(false);
    release();
  };

  const start = async () => {
    setProblem('');
    setHeard('');
    window.speechSynthesis?.cancel();
    const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!Recognition) {
      setProblem(t('यह ब्राउज़र आवाज़ नहीं पहचानता। नीचे लिखकर बताइए, या Chrome में खोलिए।', 'This browser cannot hear speech. Type below, or open the app in Chrome.'));
      return;
    }
    if (navigator.mediaDevices?.getUserMedia) {
      try {
        const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Phones let only one listener use the mic, so the line follows the words there and the sound elsewhere.
        if (/Android|iPhone|iPad/i.test(navigator.userAgent)) {
          mic.getTracks().forEach((track) => track.stop());
        } else {
          stream.current = mic;
          audio.current = new AudioContext();
          meter.current = audio.current.createAnalyser();
          meter.current.fftSize = 512;
          audio.current.createMediaStreamSource(mic).connect(meter.current);
        }
      } catch (e: any) {
        if (e?.name === 'NotAllowedError') {
          setProblem(t('माइक बंद है। ब्राउज़र की सेटिंग में माइक को Allow कीजिए, या नीचे लिखिए।', 'The mic is blocked. Allow it in your browser settings, or type below.'));
          return;
        }
      }
    }
    const r = new Recognition();
    rec.current = r;
    r.lang = listenIn;
    r.interimResults = true;
    r.continuous = false;
    let last = '';
    let sent = false;
    r.onstart = () => setOn(true);
    r.onresult = (event: any) => {
      let final = '';
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const part = event.results[i][0].transcript;
        if (event.results[i].isFinal) final += part;
        else interim += part;
      }
      level.current = 0.8;
      setHeard(final || interim);
      last = final || interim;
      if (final.trim() && !sent) {
        sent = true;
        stop();
        said.current(final.trim());
      }
    };
    r.onerror = (event: any) => {
      setOn(false);
      release();
      if (event.error === 'no-speech') setProblem(t('कुछ सुनाई नहीं दिया। फिर से दबाकर बोलिए।', 'I did not hear anything. Press and speak again.'));
      else if (event.error === 'not-allowed') setProblem(t('माइक की अनुमति नहीं मिली। आप नीचे लिख सकते हैं।', 'The mic was not allowed. You can type below.'));
      else if (event.error === 'network') setProblem(t('आवाज़ पहचानने के लिए इंटरनेट चाहिए।', 'Hearing speech needs the internet.'));
      else if (event.error !== 'aborted') setProblem(t('माइक नहीं चला। फिर से कोशिश कीजिए, या नीचे लिखिए।', 'The mic did not work. Try again, or type below.'));
    };
    r.onend = () => {
      setOn(false);
      release();
      // Some phones end without marking the words final.
      if (!sent && last.trim()) {
        sent = true;
        said.current(last.trim());
      }
    };
    try {
      r.start();
    } catch {
      setOn(false);
      release();
    }
  };

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = typed.trim();
    if (!text || busy) return;
    setTyped('');
    setHeard(text);
    setProblem('');
    onSaid(text);
  };

  const say = busy
    ? t('देख रही हूँ…', 'Checking…')
    : on
    ? t('सुन रही हूँ, बोलिए', 'Listening, go ahead')
    : prompt || t('दबाकर बोलिए', 'Press and speak');

  return (
    <div className={`speak${compact ? ' compact' : ''}`} data-on={on}>
      <div className="stage">
        <svg className="wave" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden>
          <path ref={path} d={FLAT} />
        </svg>
        <button type="button" className="mic" onClick={on ? stop : start} disabled={busy} aria-label={on ? t('रोकिए', 'Stop') : say} aria-pressed={on}>
          {on ? <Square size={compact ? 26 : 34} fill="currentColor" aria-hidden /> : <Mic size={compact ? 32 : 44} aria-hidden />}
        </button>
      </div>
      <p className="heard" aria-live="polite">{on && heard ? heard : say}</p>
      {problem && <p role="alert" className="note" style={{ textAlign: 'left' }}>{problem}</p>}
      {typing && (
        <form className="type" onSubmit={send}>
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            aria-label={t('लिखकर बताइए', 'Type instead')}
            placeholder={placeholder || t('या यहाँ लिखिए', 'Or type here')}
          />
          <button className="btn plain" type="submit" disabled={busy || !typed.trim()} aria-label={t('भेजिए', 'Send')}>
            <ArrowRight size={22} aria-hidden />
          </button>
        </form>
      )}
    </div>
  );
}
