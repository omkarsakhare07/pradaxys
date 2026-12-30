import { PageHead } from '@/components/ui';
import ContactForm from '@/components/ContactForm';
export const metadata = { title: 'Contact Us', description: 'Contact Pradaxys Technologies Private Limited, Pune.' };
export default function Contact() {
  return (<><PageHead title="Contact Us" intro="Send a question or feedback. We read every message." />
    <div className="wrap mt-8 grid gap-10 md:grid-cols-2">
      <ContactForm />
      <div className="min-w-0 space-y-2 break-words"><h2 className="h2">Pradaxys Technologies Private Limited</h2>
        <p>Survey No 62/1/2, Sri Nagar, Near Sultan Furniture, Rahatni, Kalewadi, Pune, Maharashtra 411017, India</p>
        <p>CIN: U85500PN2026PTC251486</p><p><a className="font-semibold text-rd underline" href="mailto:pradaxystechnologies@gmail.com">pradaxystechnologies@gmail.com</a></p></div>
    </div></>);
}
