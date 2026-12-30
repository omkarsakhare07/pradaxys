import Link from 'next/link';
import { LINKS } from '@/lib/sections';
import Icon from './Icons';
export default function Footer() {
  return (
    <footer className="lt mt-24 bg-ink text-bg">
      <div className="wrap py-16">
        <p className="rv text-4xl font-extrabold tracking-tight sm:text-5xl md:text-7xl">Let’s talk PLM.</p>
        <a href="mailto:pradaxystechnologies@gmail.com" className="rv mt-4 inline-flex max-w-full items-center gap-2 break-all text-base underline sm:text-lg underline-offset-4">pradaxystechnologies@gmail.com <Icon n="arrow" /></a>
        <div className="mt-14 grid gap-10 border-t border-bg/20 pt-10 text-sm md:grid-cols-3">
          <div><img src="/img/logo.png" alt="Pradaxys" className="h-10 w-auto brightness-0 invert" />
            <p className="mt-4 text-bg/70">Pradaxys PLM Hub: your partner in PLM knowledge and technology.</p></div>
          <div><p className="mb-3 font-bold">Explore</p><ul className="grid grid-cols-2 gap-2">{LINKS.map(([h, t]) => <li key={h}><Link href={h} className="text-bg/70 transition hover:text-bg">{t}</Link></li>)}</ul></div>
          <div className="space-y-2 text-bg/70"><p className="font-bold text-bg">Pradaxys Technologies Private Limited</p>
            <p className="flex gap-2"><Icon n="pin" className="h-5 w-5 shrink-0" />Survey No 62/1/2, Sri Nagar, Near Sultan Furniture, Rahatni, Kalewadi, Pune, Maharashtra 411017, India</p>
            <p>CIN: U85500PN2026PTC251486</p></div>
        </div>
      </div>
      <p className="border-t border-bg/20 py-5 text-center text-xs text-bg/60">© {new Date().getFullYear()} Pradaxys Technologies Private Limited. Third-party product names belong to their owners. Follow links for official information.</p>
    </footer>
  );
}
