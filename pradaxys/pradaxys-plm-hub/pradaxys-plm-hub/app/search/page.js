import Link from 'next/link';
import { search } from '@/lib/content';
import { PageHead } from '@/components/ui';
export const metadata = { title: 'Search' };
export default function Search({ searchParams }) {
  const t = String(searchParams.q || '').trim().slice(0, 80);
  const [e, p] = t ? search(t) : [[], []];
  return (<><PageHead title="Search" intro={t ? `Results for “${t}”` : 'Type a topic such as BMIDE, workflow or careers.'} />
    <div className="wrap mt-8 space-y-3"><form className="flex max-w-xl gap-2"><input name="q" defaultValue={t} className="inp" aria-label="Search" /><button className="btn">Search</button></form>
      {t && !e.length && !p.length && <p className="text-mu">No matches. Try a shorter or different word.</p>}
      {e.map(r => <Link key={r.section + r.slug} href={`/${r.section}/${r.slug}`} className="card"><b className="text-pl">{r.title}</b><p className="text-sm text-mu">{r.summary}</p></Link>)}
      {p.map(r => <Link key={r.slug} href={`/blog/${r.slug}`} className="card"><b className="text-pl">{r.title}</b><p className="text-sm text-mu">{r.excerpt}</p></Link>)}</div></>);
}
