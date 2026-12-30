'use client';
import { useState } from 'react';
const MAIL = 'pradaxystechnologies@gmail.com';
export default function ContactForm() {
  const [err, setErr] = useState(false), [sent, setSent] = useState(false);
  const submit = (e) => {
    e.preventDefault(); const f = new FormData(e.target); if (f.get('website')) return;
    const n = String(f.get('name')).trim(), m = String(f.get('email')).trim(), b = String(f.get('message')).trim();
    if (!n || !/^\S+@\S+\.\S+$/.test(m) || !b) { setErr(true); setSent(false); return; }
    setErr(false); setSent(true);
    location.href = `mailto:${MAIL}?subject=${encodeURIComponent('Website enquiry from ' + n)}&body=${encodeURIComponent(b + '\n\n' + n + ' <' + m + '>')}`;
  };
  return (<form onSubmit={submit} className="min-w-0 space-y-3" noValidate>
    {sent && <p role="status" className="rounded-md bg-green-600/15 p-3 text-green-700 dark:text-green-300">Your email app has opened with the message ready. Press send to complete.</p>}
    {err && <p role="alert" className="rounded-md bg-red-600/15 p-3">Please enter your name, a valid email and a message.</p>}
    <input name="name" required placeholder="Your name" aria-label="Name" autoComplete="name" className="inp" />
    <input name="email" type="email" required placeholder="Your email" aria-label="Email" autoComplete="email" className="inp" />
    <textarea name="message" required rows={6} placeholder="How can we help?" aria-label="Message" className="inp" />
    <input name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
    <button className="btn w-full sm:w-auto">Send message</button></form>);
}
