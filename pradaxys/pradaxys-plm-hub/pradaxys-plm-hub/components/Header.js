'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LINKS } from '@/lib/sections';
import Icon from './Icons';
const MAIN = ['/software', '/teamcenter', '/technologies', '/modules', '/careers', '/learning', '/blog'];
export default function Header() {
  const path = usePathname(); const [open, setOpen] = useState(false); const [dark, setDark] = useState(false); const [sc, setSc] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains('dark'));
    const f = () => setSc(scrollY > 20); f(); addEventListener('scroll', f, { passive: true });
    const k = e => e.key === 'Escape' && setOpen(false); addEventListener('keydown', k);
    return () => { removeEventListener('scroll', f); removeEventListener('keydown', k); };
  }, []);
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; }, [open]);
  const toggle = () => { const d = document.documentElement.classList.toggle('dark'); setDark(d); try { localStorage.t = d ? 'dark' : 'light'; } catch (e) {} };
  const Logo = () => <Link href="/" aria-label="Pradaxys home" className="block shrink-0"><img src="/img/logo.png" alt="Pradaxys – Catalysing Smarter Innovation" className="h-7 w-auto dark:brightness-0 dark:invert sm:h-9 md:h-11" /></Link>;
  return (<>
    <header className={`sticky top-0 z-40 text-ink transition duration-300 ${sc ? 'border-b border-ln bg-bg/90 shadow-sm backdrop-blur' : 'bg-bg'}`}>
      <div className="wrap flex items-center gap-1 py-3 sm:gap-2">
        <div className="mr-auto"><Logo /></div>
        <nav className="hidden items-center gap-5 xl:flex 2xl:gap-7" aria-label="Main">{LINKS.filter(([h]) => MAIN.includes(h)).map(([h, t]) => <Link key={h} href={h} className="ulink relative text-sm font-semibold" aria-current={path.startsWith(h) ? 'page' : undefined}>{t}</Link>)}</nav>
        <Link href="/search" aria-label="Search" className="hidden sm:grid h-10 w-10 place-items-center rounded-full transition hover:bg-sf"><Icon n="search" /></Link>
        <button onClick={toggle} aria-label="Toggle dark and light theme" className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-sf"><Icon n={dark ? 'sun' : 'moon'} /></button>
        <Link href="/contact" className="btn hidden !py-2 md:inline-flex">Contact</Link>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="grid h-10 w-10 place-items-center rounded-full border border-ln transition hover:bg-ink hover:text-bg"><Icon n="menu" /></button>
      </div>
    </header>
    <div className={`fixed inset-0 z-50 overflow-y-auto bg-bg text-ink transition-all duration-500 ${open ? 'visible opacity-100' : 'invisible opacity-0'}`} aria-hidden={!open}>
      <div className="wrap flex items-center justify-between py-3"><Logo /><button onClick={() => setOpen(false)} aria-label="Close menu" className="grid h-10 w-10 place-items-center rounded-full border border-ln transition hover:rotate-90 hover:bg-ink hover:text-bg"><Icon n="x" /></button></div>
      <div className="wrap grid gap-10 py-8 md:grid-cols-[2fr_1fr]">
        <ul>{LINKS.map(([h, t], i) => <li key={h} className="overflow-hidden"><Link href={h} tabIndex={open ? 0 : -1} className="block py-1 text-3xl font-extrabold tracking-tight transition-all sm:text-4xl duration-500 hover:translate-x-3 md:text-6xl" style={{ transform: open ? undefined : 'translateY(100%)', transitionDelay: open ? `${i * 40}ms` : '0ms' }}>{t}</Link></li>)}</ul>
        <div className="space-y-4 text-sm">
          <form action="/search"><input name="q" type="search" placeholder="Search PLM topics" aria-label="Search" className="inp !rounded-full" tabIndex={open ? 0 : -1} /></form>
          <p className="flex gap-2"><Icon n="mail" /><a href="mailto:pradaxystechnologies@gmail.com" className="underline">pradaxystechnologies@gmail.com</a></p>
          <p className="flex gap-2"><Icon n="pin" className="h-5 w-5 shrink-0" />Survey No 62/1/2, Sri Nagar, Rahatni, Kalewadi, Pune 411017</p></div>
      </div></div>
  </>);
}
