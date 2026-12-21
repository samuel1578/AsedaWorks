import type { Metadata } from 'next'
import Link from 'next/link'
import { contactChannels, siteSettings } from '@/lib/site-settings'
import { formatDate } from '@/lib/format'

const description = 'Read how AsedaWorks plans to handle candidate, employer and enquiry information.'

export const metadata: Metadata = {
  title: 'Privacy notice',
  description,
  robots: { index: false, follow: true },
  openGraph: { title: 'Privacy notice — AsedaWorks', description },
}

export default function PrivacyPage() {
  const updated = formatDate(new Date())

  return <article className="container">
    <header className="page-hero"><p className="index-label">Privacy</p><h1>Privacy notice</h1><p className="form-help">Last updated {updated}</p></header>
    <div className="page-content form-shell">
      <div className="form-not-live"><strong>Draft for review</strong><p>This privacy notice is not final. Owner and legal review, retention periods and data-protection registration details must be confirmed before launch.</p></div>
      <section className="ruled-item"><h2>Who we are</h2><p>AsedaWorks is the data controller for information you give us on this website.</p></section>
      <section className="ruled-item"><h2>What we collect</h2><ul><li>If you apply or register: your name, mobile number, town, work preferences, availability, experience and, if you choose, your CV.</li><li>If you request staff: your business name, your name, mobile number, email (if given) and the details of your request.</li><li>If you send an enquiry: your name, contact details and message.</li><li>In this frontend-only preview, forms are not submitted. The staffing brief is kept in session storage in your browser tab so you can return to it after a reload; it is not sent to AsedaWorks.</li><li>Any technical data used to protect the live service from abuse must be confirmed before launch.</li></ul></section>
      <section className="ruled-item"><h2>How we use it</h2><ul><li>To assess you for a specific role you applied for.</li><li>To contact you about future roles — only if you asked us to.</li><li>To respond to a staffing request or enquiry.</li><li>We do not sell your information. We share candidate details with an employer only in connection with a role you applied for or agreed to be put forward for.</li></ul></section>
      <section className="ruled-item"><h2>How long we keep it</h2><p>Retention periods have not been confirmed. AsedaWorks must set and publish the periods for applications, CVs, registrations and staffing requests before the live service launches.</p></section>
      <section className="ruled-item"><h2>Your rights</h2><p>You can ask to see, correct or delete your information, or ask us to stop contacting you.</p>{contactChannels.length > 0 && <p>To make a privacy request, contact AsedaWorks using a channel on the <Link href="/contact">Contact page</Link>.</p>}</section>
      <section className="ruled-item"><h2>Security</h2><p>The live backend has not been connected in this frontend-only preview. The security and access controls for submitted information must be confirmed before any form is enabled.</p></section>
      <section className="ruled-item"><h2>Cookies and analytics</h2><p>This preview does not add analytics or advertising cookies. Any cookies or technical storage used by a future live service will be described here before launch.</p></section>
      {siteSettings.dataProtectionRegistration && <section className="ruled-item"><h2>Data Protection Commission</h2><p>Registration number: {siteSettings.dataProtectionRegistration}</p></section>}
    </div>
  </article>
}
