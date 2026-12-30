'use client';
import { useEffect, useRef, useState } from 'react';
export default function Counter({ to = 0, suffix = '' }) {
  const r = useRef(); const [v, setV] = useState(0);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect(); const t0 = performance.now();
      const step = t => { const p = Math.min(1, (t - t0) / 1400); setV(Math.round(to * (1 - Math.pow(1 - p, 3)))); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }); io.observe(r.current); return () => io.disconnect();
  }, [to]);
  return <span ref={r}>{v}{suffix}</span>;
}
