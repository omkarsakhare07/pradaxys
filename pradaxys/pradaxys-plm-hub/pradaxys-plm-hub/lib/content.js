// Static content (no database). To move to a database/CMS later, replace these helpers only.
import { entries, posts } from '@/data/seed';
import { slugify } from './sections';
const E = entries.map(([section, title, summary, body, url], i) => ({ section, slug: slugify(title), title, summary, body, url, sort: i }));
const P = posts.map(([title, category, excerpt, body]) => ({ slug: slugify(title), title, category, excerpt, body }));
export const allEntries = () => E;
export const entriesIn = (s) => E.filter(e => e.section === s);
export const getEntry = (s, slug) => E.find(e => e.section === s && e.slug === slug);
export const allPosts = () => P;
export const getPost = (slug) => P.find(p => p.slug === slug);
export const search = (t) => { const k = t.toLowerCase(); const m = (...f) => f.some(x => (x || '').toLowerCase().includes(k));
  return [E.filter(e => m(e.title, e.summary, e.body)).slice(0, 30), P.filter(p => m(p.title, p.excerpt, p.body)).slice(0, 10)]; };
