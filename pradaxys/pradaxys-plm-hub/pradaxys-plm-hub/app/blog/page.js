import { allPosts } from '@/lib/content';
import { PageHead, Grid } from '@/components/ui';
export const metadata = { title: 'Blog & Industry News', description: 'PLM news, releases, Teamcenter updates, case studies and technology trends.' };
export default function Blog() {
  const posts = allPosts();
  return (<><PageHead title="Blog & Industry News" intro="Industry news, new releases, Teamcenter updates, case studies and technology trends." /><div className="wrap mt-8">{posts.length ? <Grid items={posts} base="/blog" /> : <p className="text-mu">No posts yet.</p>}</div></>);
}
