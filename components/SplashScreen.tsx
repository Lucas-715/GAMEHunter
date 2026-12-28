"use client";

import { useEffect, useState } from "react";
import styles from "./SplashScreen.module.css";

export default function SplashScreen() {
  const [phase, setPhase] = useState<'initial' | 'playing' | 'done'>('initial');

  useEffect(() => {
    if (phase === 'done') return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches) return;
    if (phase === 'initial') {
      try {
        if (sessionStorage.getItem("gh_splash_shown")) return;
      } catch {
        return;
      }
      const frame = requestAnimationFrame(() => {
        try {
          sessionStorage.setItem("gh_splash_shown", "1");
          setPhase('playing');
        } catch {
          return;
        }
      });
      return () => cancelAnimationFrame(frame);
    }
    const dismiss = () => setPhase('done');
    const events = ["keydown", "pointerdown", "wheel", "focusin"];
    for (const event of events) window.addEventListener(event, dismiss);
    reduced.addEventListener("change", dismiss);
    const fallback = window.setTimeout(dismiss, 1500);
    return () => {
      window.clearTimeout(fallback);
      for (const event of events) window.removeEventListener(event, dismiss);
      reduced.removeEventListener("change", dismiss);
    };
  }, [phase]);

  if (phase !== 'playing') return null;

  return (
    <div className={styles.splash} aria-hidden="true" data-cy="abertura"
      onAnimationEnd={event => {
        if (event.target === event.currentTarget) setPhase('done');
      }}>
      <div className={styles.target}>
        <img src="/logo.png" width={112} height={112} alt="" />
      </div>
      <strong>Game<span>Hunter</span></strong>
    </div>
  );
}
