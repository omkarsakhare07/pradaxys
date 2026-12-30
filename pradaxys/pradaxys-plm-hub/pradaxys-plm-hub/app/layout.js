import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import Effects from '@/components/Effects';
export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  title: { default: 'Pradaxys PLM Hub | Your Partner in PLM Knowledge & Technology', template: '%s | Pradaxys PLM Hub' },
  description: 'Pradaxys PLM Hub by Pradaxys Technologies Private Limited: PLM software overviews, Siemens Teamcenter technical topics, careers, tutorials and industry news.',
  openGraph: { siteName: 'Pradaxys PLM Hub', type: 'website' },
};
const org = { '@context': 'https://schema.org', '@type': 'Organization', name: 'Pradaxys Technologies Private Limited', email: 'pradaxystechnologies@gmail.com', address: { '@type': 'PostalAddress', addressLocality: 'Pune', addressRegion: 'Maharashtra', postalCode: '411017', addressCountry: 'IN' } };
export default function Root({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js');try{var t=localStorage.t;if(t==='dark'||(!t&&matchMedia('(prefers-color-scheme: dark)').matches))document.documentElement.classList.add('dark')}catch(e){}" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }} /></head>
      <body suppressHydrationWarning><Effects /><Header /><main>{children}</main><Footer /></body>
    </html>
  );
}
