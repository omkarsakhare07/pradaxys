'use client';
import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
export default function Effects() {
  const path = usePathname(); const bar = useRef();
  useEffect(() => {
    const els = [...document.querySelectorAll('.rv:not(.in)')];
    if (!('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); return; }
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach(e => io.observe(e)); return () => io.disconnect();
  }, [path]);
  useEffect(() => {
    const f = () => { bar.current.style.transform = `scaleX(${scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)})`; };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, []);
  return <div ref={bar} className="fixed left-0 top-0 z-[60] h-0.5 w-full origin-left scale-x-0 bg-ink" />;
}
