import { allEntries, allPosts } from '@/lib/content';
import { SECTIONS } from '@/lib/sections';
export default function sitemap() {
  const b = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const st = ['', '/about', '/about-plm', '/blog', '/contact', ...Object.keys(SECTIONS).map(k => '/' + k)];
  return [...st.map(p => b + p), ...allEntries().map(r => `${b}/${r.section}/${r.slug}`), ...allPosts().map(r => `${b}/blog/${r.slug}`)].map(url => ({ url }));
}
