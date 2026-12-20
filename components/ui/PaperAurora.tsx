"use client";

import { useEffect, useRef } from "react";

const LERP = 0.08;
const EPS = 0.001;

export default function PaperAurora() {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    let raf = 0;
    let attached = false;

    const write = () => {
      el.style.setProperty("--pa-x", x.toFixed(4));
      el.style.setProperty("--pa-y", y.toFixed(4));
    };

    const tick = () => {
      x += (tx - x) * LERP;
      y += (ty - y) * LERP;
      const settled = Math.abs(tx - x) < EPS && Math.abs(ty - y) < EPS;
      if (settled) {
        x = tx;
        y = ty;
        raf = 0;
      } else {
        raf = requestAnimationFrame(tick);
      }
      write();
    };

    const start = () => {
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onMove = (e: PointerEvent) => {
      tx = Math.min(0.5, Math.max(-0.5, e.clientX / window.innerWidth - 0.5));
      ty = Math.min(0.5, Math.max(-0.5, e.clientY / window.innerHeight - 0.5));
      start();
    };

    const onLeave = () => {
      tx = 0;
      ty = 0;
      start();
    };

    const detach = () => {
      if (!attached) return;
      attached = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("blur", onLeave);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      tx = ty = x = y = 0;
      el.style.setProperty("--pa-x", "0");
      el.style.setProperty("--pa-y", "0");
    };

    const sync = () => {
      if (finePointer.matches && !reducedMotion.matches) {
        if (attached) return;
        attached = true;
        window.addEventListener("pointermove", onMove, { passive: true });
        window.addEventListener("blur", onLeave);
        document.documentElement.addEventListener("pointerleave", onLeave);
      } else {
        detach();
      }
    };

    sync();
    finePointer.addEventListener("change", sync);
    reducedMotion.addEventListener("change", sync);

    return () => {
      finePointer.removeEventListener("change", sync);
      reducedMotion.removeEventListener("change", sync);
      detach();
    };
  }, []);

  return (
    <div className="paper-aurora" aria-hidden="true" ref={rootRef}>
      <span className="pa-blob pa-b1" />
      <span className="pa-blob pa-b2" />
      <span className="pa-blob pa-b3" />
      <span className="pa-blob pa-b4" />
      <span className="pa-blob pa-b5" />
      <span className="pa-grain" />
    </div>
  );
}
