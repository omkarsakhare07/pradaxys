import Link from 'next/link';
import Icon from './Icons';
export const Body = ({ text = '' }) => (
  <div className="space-y-4 text-lg leading-8">{text.split(/\n\n+/).filter(Boolean).map((p, i) => { const ls = p.split('\n');
    return ls.every(l => l.startsWith('- ')) ? <ul key={i} className="list-disc space-y-1 pl-6">{ls.map((l, j) => <li key={j}>{l.slice(2)}</li>)}</ul> : <p key={i}>{p}</p>; })}</div>
);
export const PageHead = ({ title, intro }) => (
  <section className="grid-bg border-b border-ln"><div className="wrap py-16 md:py-24">
    <p className="rv flex items-center gap-2 text-sm text-mu"><Link href="/" className="hover:text-ink">Home</Link> / <span className="text-ink">{title.length > 40 ? 'Page' : title}</span></p>
    <h1 className="rv mt-4 max-w-4xl break-words text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl md:text-6xl">{title}</h1>
    {intro && <p className="rv mt-4 max-w-2xl text-lg text-mu">{intro}</p>}</div></section>
);
export const Grid = ({ items, base }) => (
  <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{items.map((e, i) => (
    <Link key={e.slug} href={`${base}/${e.slug}`} style={{ transitionDelay: `${(i % 3) * 80}ms` }} className="rv group flex flex-col rounded-2xl border border-ln bg-sf p-6 transition duration-300 hover:-translate-y-1 hover:border-ink hover:bg-ink hover:text-bg">
      <span className="grid h-12 w-12 place-items-center rounded-full border border-ln bg-bg text-ink transition group-hover:border-bg/30 group-hover:bg-bg/10 group-hover:text-bg"><Icon n={base.slice(1)} /></span>
      <h3 className="mt-5 text-lg font-bold">{e.title}</h3>
      <p className="mt-1 flex-1 text-sm text-mu transition group-hover:text-bg/70">{e.summary || e.excerpt}</p>
      {e.category && <p className="mt-2 text-xs font-semibold">{e.category}</p>}
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold">Read more <Icon n="arrow" className="h-4 w-4 transition group-hover:translate-x-1" /></span></Link>))}</div>
);
