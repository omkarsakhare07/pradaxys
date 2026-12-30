import { notFound } from 'next/navigation';
import { entriesIn } from '@/lib/content';
import { SECTIONS } from '@/lib/sections';
import { PageHead, Grid } from '@/components/ui';
export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(SECTIONS).map(section => ({ section }));
export const generateMetadata = ({ params }) => SECTIONS[params.section] ? { title: SECTIONS[params.section].title, description: SECTIONS[params.section].intro } : {};
export default function Section({ params }) {
  const s = SECTIONS[params.section]; if (!s) notFound();
  const items = entriesIn(params.section);
  return (<><PageHead title={s.title} intro={s.intro} /><div className="wrap mt-8">{items.length ? <Grid items={items} base={'/' + params.section} /> : <p className="text-mu">Content coming soon.</p>}</div></>);
}
