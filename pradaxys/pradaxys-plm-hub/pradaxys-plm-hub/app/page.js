import Link from 'next/link';
import { entriesIn, allPosts } from '@/lib/content';
import { SECTIONS } from '@/lib/sections';
import { Grid } from '@/components/ui';
import Icon from '@/components/Icons';
import Counter from '@/components/Counter';
const WORDS = ['Learn', 'PLM.', 'Build', 'smarter', 'products.'];
const TOPICS = ['Teamcenter', 'BMIDE', 'ITK', 'SOA', 'Active Workspace', 'Workflow Designer', 'Access Manager', 'BOM Management', 'Change Management', 'CAD Integration', 'Data Migration'];
const WAY = [['bulb', 'Innovate', 'Engineering ideas that inspire progress.'], ['gear', 'Solve', 'Solving complex challenges with smart solutions.'], ['rocket', 'Deliver', 'Delivering excellence with precision.'], ['users', 'Empower', 'Empowering people to create impact.']];
const Head = ({ t, href, l }) => <div className="rv flex items-end justify-between gap-4"><h2 className="h2">{t}</h2>{href && <Link href={href} className="ulink relative hidden shrink-0 items-center gap-1 text-sm font-semibold sm:inline-flex">{l} <Icon n="arrow" className="h-4 w-4" /></Link>}</div>;
export default function Home() {
  const tc = entriesIn('teamcenter').slice(0, 6), careers = entriesIn('careers').slice(0, 3), posts = allPosts().slice(0, 3);
  const n = Object.fromEntries(Object.keys(SECTIONS).map(k => [k, entriesIn(k).length]));
  return (<>
    <section className="relative overflow-hidden">
      <div className="grid-bg pointer-events-none absolute inset-0" />
      <div className="wrap relative pb-6 pt-14 md:pt-24">
        <span className="rv inline-flex items-center gap-2 rounded-full border border-ln bg-bg px-4 py-1.5 text-sm"><span className="relative flex h-2 w-2"><span className="absolute h-full w-full animate-ping rounded-full bg-ink opacity-60" /><span className="relative h-2 w-2 rounded-full bg-ink" /></span>Your Partner in PLM Knowledge &amp; Technology</span>
        <h1 className="mt-6 max-w-5xl text-[2.6rem] font-extrabold leading-[1.02] tracking-tight sm:text-6xl md:text-8xl" aria-label="Learn PLM. Build smarter products.">
          {WORDS.map((w, i) => <span key={w} className="word mr-[.25em]" aria-hidden="true"><span style={{ animationDelay: `${150 + i * 110}ms` }}>{w}</span></span>)}</h1>
        <p className="rv mt-6 max-w-2xl text-lg text-mu md:text-xl">Software guides, Siemens Teamcenter depth, career paths and tutorials from Pradaxys Technologies Private Limited. Catalysing ideas. Creating impact.</p>
        <form action="/search" className="rv mt-8 flex max-w-xl items-center gap-2 rounded-full border border-ln bg-bg p-1.5 shadow-sm focus-within:border-ink"><Icon n="search" className="ml-3 h-5 w-5 shrink-0 text-mu" /><input name="q" placeholder="Search PLM topics…" aria-label="Search" className="w-full bg-transparent px-1 py-2 outline-none" /><button className="btn !py-2.5">Search</button></form>
        <div className="rv mt-6 flex flex-wrap gap-3"><Link href="/teamcenter" className="btn">Explore Teamcenter <Icon n="arrow" /></Link><Link href="/learning" className="btn btn-ghost">Start learning</Link></div>
        <div className="rv relative mt-14 h-64 overflow-hidden rounded-3xl bg-black bg-cover bg-center sm:h-72 md:h-[26rem]" style={{ backgroundImage: 'url(/img/hero.svg)' }}>
          <Icon n="gear" className="spin absolute -right-10 -top-10 h-56 w-56 text-white/20" />
          <div className="float absolute left-5 top-6 flex items-center gap-2 rounded-2xl bg-white/90 px-4 py-3 text-sm font-semibold text-black shadow-xl md:left-12"><Icon n="teamcenter" />Teamcenter</div>
          <div className="float absolute right-5 top-24 flex items-center gap-2 rounded-2xl bg-white/90 px-4 py-3 text-sm font-semibold text-black shadow-xl [animation-delay:1.2s] md:right-24"><Icon n="learning" />Tutorials</div>
          <div className="float absolute bottom-24 left-1/3 hidden items-center gap-2 rounded-2xl bg-white/90 px-4 py-3 text-sm font-semibold text-black shadow-xl [animation-delay:2.4s] md:flex"><Icon n="careers" />Careers</div>
          <div className="absolute bottom-0 left-0 right-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/80 to-transparent p-6 text-white md:p-10"><p className="text-2xl font-extrabold md:text-4xl">Catalysing ideas.<br />Creating impact.</p><Link href="/about" className="btn btn-gold hidden sm:inline-flex">About Pradaxys</Link></div>
        </div>
      </div></section>
    <div className="mt-14 overflow-hidden border-y border-ln py-5" aria-hidden="true"><div className="marquee flex w-max gap-10 text-3xl font-extrabold md:text-5xl">
      {[...TOPICS, ...TOPICS].map((t, i) => <span key={i} className={`flex items-center gap-10 whitespace-nowrap ${i % 2 ? 'text-transparent [-webkit-text-stroke:1px_rgb(var(--ink))]' : ''}`}>{t}<Icon n="gear" className="spin h-7 w-7 text-ink" /></span>)}</div></div>
    <section className="bg-ink py-14 text-bg"><div className="wrap grid grid-cols-2 gap-8 md:grid-cols-4">
      {[['software', 'PLM platforms'], ['teamcenter', 'Teamcenter topics'], ['careers', 'Career paths'], ['learning', 'Learning tracks']].map(([k, l], i) => <Link key={k} href={'/' + k} className="rv" style={{ transitionDelay: `${i * 90}ms` }}><b className="block text-4xl font-extrabold sm:text-5xl md:text-6xl"><Counter to={n[k] ?? 0} suffix="+" /></b><span className="text-bg/70">{l}</span></Link>)}</div></section>
    <section className="wrap mt-20"><Head t="Explore the hub" />
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{Object.entries(SECTIONS).map(([k, s], i) => <Link key={k} href={'/' + k} style={{ transitionDelay: `${(i % 3) * 80}ms` }} className="rv group flex flex-col rounded-2xl border border-ln bg-sf p-7 transition duration-300 hover:-translate-y-1 hover:border-ink hover:bg-ink hover:text-bg">
        <span className="grid h-14 w-14 place-items-center rounded-full border border-ln bg-bg text-ink transition group-hover:rotate-6 group-hover:border-bg/30 group-hover:bg-bg/10 group-hover:text-bg"><Icon n={k} className="h-6 w-6" /></span>
        <h3 className="mt-6 text-xl font-bold">{s.title}</h3><p className="mt-2 flex-1 text-sm text-mu transition group-hover:text-bg/70">{s.intro}</p>
        <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold">Open <Icon n="arrow" className="h-4 w-4 transition group-hover:translate-x-1" /></span></Link>)}</div></section>
    {tc.length > 0 && <section className="wrap mt-24"><Head t="Teamcenter spotlight" href="/teamcenter" l="All topics" /><div className="mt-8"><Grid items={tc} base="/teamcenter" /></div></section>}
    <section className="wrap mt-24"><Head t="How Pradaxys works" /><div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{WAY.map(([ic, t, d], i) => <div key={t} className="rv border-t-2 border-ink pt-5" style={{ transitionDelay: `${i * 90}ms` }}><Icon n={ic} className="h-9 w-9" /><h3 className="mt-4 text-xl font-bold">{t}</h3><p className="mt-1 text-mu">{d}</p></div>)}</div></section>
    {careers.length > 0 && <section className="wrap mt-24"><Head t="Grow a PLM career" href="/careers" l="All roles" /><div className="mt-8"><Grid items={careers} base="/careers" /></div></section>}
    {posts.length > 0 && <section className="wrap mt-24"><Head t="Latest insights" href="/blog" l="All posts" /><div className="mt-8"><Grid items={posts} base="/blog" /></div></section>}
    <section className="wrap mt-24"><div className="rv relative overflow-hidden rounded-3xl bg-black bg-cover bg-center p-6 text-white sm:p-10 md:p-16" style={{ backgroundImage: 'url(/img/banner.svg)' }}>
      <Icon n="gear" className="spin absolute -right-8 -top-8 h-44 w-44 text-white/15" />
      <h2 className="relative max-w-2xl text-2xl font-extrabold tracking-tight sm:text-3xl md:text-5xl">Questions or feedback? Tell us what to cover next.</h2>
      <Link href="/contact" className="btn btn-gold relative mt-6">Contact Pradaxys <Icon n="arrow" /></Link></div></section>
  </>);
}
