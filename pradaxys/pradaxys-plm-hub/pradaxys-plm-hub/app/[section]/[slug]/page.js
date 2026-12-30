import Link from 'next/link';
import { notFound } from 'next/navigation';
import { allEntries, entriesIn, getEntry } from '@/lib/content';
import { SECTIONS } from '@/lib/sections';
import { PageHead, Body } from '@/components/ui';
export const dynamicParams = false;
export const generateStaticParams = () => allEntries().map(({ section, slug }) => ({ section, slug }));
export const generateMetadata = ({ params }) => { const e = getEntry(params.section, params.slug); return e ? { title: e.title, description: e.summary } : {}; };
export default function Detail({ params }) {
  const e = getEntry(params.section, params.slug); if (!e) notFound();
  const more = entriesIn(e.section).filter(m => m.slug !== e.slug).slice(0, 8);
  return (<><PageHead title={e.title} intro={e.summary} />
    <div className="wrap mt-8 grid gap-10 lg:grid-cols-[1fr_280px]">
      <article className="min-w-0"><Link href={'/' + e.section} className="text-sm font-semibold text-rd">← {SECTIONS[e.section].title}</Link><div className="mt-4"><Body text={e.body} /></div>
        {e.url && <p className="mt-6"><a href={e.url} target="_blank" rel="noopener noreferrer" className="btn">Visit official source</a></p>}</article>
      <aside><h2 className="mb-2 font-display text-lg font-bold text-pl">More in {SECTIONS[e.section].title}</h2><ul className="space-y-1 text-sm">{more.map(m => <li key={m.slug}><Link className="hover:underline" href={`/${e.section}/${m.slug}`}>{m.title}</Link></li>)}</ul></aside>
    </div></>);
}
