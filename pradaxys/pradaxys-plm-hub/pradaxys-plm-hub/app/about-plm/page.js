import Link from 'next/link';
import { PageHead } from '@/components/ui';
export const metadata = { title: 'About PLM', description: 'What Product Lifecycle Management is and why it matters.' };
const St = [['Concept', 'Capture requirements and ideas.'], ['Design', 'Create and manage CAD data and product structures.'], ['Build', 'Hand off clean data to manufacturing.'], ['Service', 'Support products in the field.'], ['Retire', 'Close out and reuse what was learned.']];
export default function AboutPLM() {
  return (<><PageHead title="About PLM" intro="Product Lifecycle Management connects people, data and processes from first idea to retirement." />
    <div className="wrap mt-8 max-w-4xl space-y-6 leading-7"><p>PLM gives every team one trusted version of product information. It reduces rework, speeds up change and helps organisations bring better products to market.</p>
      <ol className="grid gap-3 sm:grid-cols-5">{St.map(([t, d], i) => <li key={t} className="rounded-lg border border-ln border-t-4 border-t-gd bg-sf p-3"><b className="block text-pl">{i + 1}. {t}</b><span className="text-sm text-mu">{d}</span></li>)}</ol>
      <p><Link href="/learning" className="btn">Start learning PLM</Link></p></div></>);
}
