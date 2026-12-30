import Link from 'next/link';
import { PageHead } from '@/components/ui';
export const metadata = { title: 'Page not found' };
export default function NotFound() {
  return (<><PageHead title="Page not found" intro="The page you are looking for does not exist or has moved." />
    <div className="wrap mt-8 flex flex-wrap gap-3"><Link href="/" className="btn">Back to home</Link><Link href="/search" className="btn btn-ghost">Search the hub</Link></div></>);
}
