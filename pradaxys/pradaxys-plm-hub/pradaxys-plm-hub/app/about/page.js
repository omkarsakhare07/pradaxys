import { PageHead } from '@/components/ui';
export const metadata = { title: 'About Pradaxys Technologies', description: 'Pradaxys Technologies Private Limited: catalysing ideas, creating impact.' };
const V = [['Innovate', 'Engineering ideas that inspire progress.'], ['Solve', 'Solving complex challenges with smart solutions.'], ['Deliver', 'Delivering excellence with precision.'], ['Empower', 'Empowering people to create impact.']];
export default function About() {
  return (<><PageHead title="About Pradaxys Technologies Private Limited" intro="Catalysing Smarter Innovation." />
    <div className="wrap mt-8 max-w-4xl space-y-6 leading-7"><p>Pradaxys partners with forward-thinking organisations to engineer innovative solutions that drive growth and shape a better tomorrow. Pradaxys PLM Hub is our knowledge platform for Product Lifecycle Management: practical guides, technical depth and career help for the PLM community.</p>
      <div className="grid gap-4 sm:grid-cols-2">{V.map(([t, d]) => <div key={t} className="card"><h2 className="font-display text-xl font-bold text-pl">{t}</h2><p className="text-mu">{d}</p></div>)}</div>
      <p className="text-sm text-mu">Registered office: Survey No 62/1/2, Sri Nagar, Near Sultan Furniture, Rahatni, Kalewadi, Pune, Maharashtra 411017. CIN U85500PN2026PTC251486.</p></div></>);
}
