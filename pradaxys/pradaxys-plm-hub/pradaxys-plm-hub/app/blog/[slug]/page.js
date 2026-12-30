import Link from 'next/link';
import { notFound } from 'next/navigation';
import { allPosts, getPost } from '@/lib/content';
import { PageHead, Body } from '@/components/ui';
export const dynamicParams = false;
export const generateStaticParams = () => allPosts().map(({ slug }) => ({ slug }));
export const generateMetadata = ({ params }) => { const p = getPost(params.slug); return p ? { title: p.title, description: p.excerpt } : {}; };
export default function Post({ params }) {
  const p = getPost(params.slug); if (!p) notFound();
  return (<><PageHead title={p.title} intro={p.category} /><article className="wrap mt-8 max-w-3xl"><Body text={p.body} /><p className="mt-8"><Link href="/blog" className="font-semibold text-rd">← All posts</Link></p></article></>);
}
