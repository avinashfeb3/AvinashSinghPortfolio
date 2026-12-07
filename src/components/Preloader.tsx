"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";

export default function Preloader() {
  const rootRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDone(true);
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: () => setDone(true),
      });

      tl.fromTo(
        ".preloader-mark",
        { y: 16, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.5 }
      )
        .fromTo(
          ".preloader-name",
          { y: 12, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.45 },
          "-=0.2"
        )
        .fromTo(
          barRef.current,
          { scaleX: 0 },
          { scaleX: 1, duration: 0.9, ease: "power1.inOut" },
          "-=0.1"
        )
        .to(rootRef.current, { autoAlpha: 0, duration: 0.4, ease: "power2.inOut" }, "+=0.1");
    }, rootRef);

    return () => ctx.revert();
  }, []);

  if (done) return null;

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#090a0f]"
      aria-hidden="true"
    >
      <div className="absolute inset-0 bg-grid-pattern opacity-20 pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] bg-cyan-500/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="relative flex flex-col items-center gap-4 px-6 text-center">
        <div className="preloader-mark flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/30 bg-slate-900/70 shadow-[0_0_30px_rgba(34,211,238,0.15)]">
          <span className="font-mono text-lg font-bold text-cyan-300">AS</span>
        </div>
        <div className="preloader-name space-y-1">
          <p className="text-[11px] font-mono uppercase tracking-[0.35em] text-slate-400">Portfolio</p>
          <p className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
            Avinash <span className="text-gradient-cyan">Singh</span>
          </p>
        </div>
        <div className="mt-2 h-[3px] w-40 overflow-hidden rounded-full bg-white/10">
          <div
            ref={barRef}
            className="h-full w-full origin-left rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-blue-500"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
      </div>
    </div>
  );
}
