import type { Metadata } from 'next'
import Link from 'next/link'
import { ContactForm } from '@/components/aseda/contact-form'
import { contactChannels } from '@/lib/site-settings'

const description = 'Questions about other sectors, partnerships or anything else.'

export const metadata: Metadata = {
  title: 'Contact',
  description,
  openGraph: { title: 'Contact — AsedaWorks', description },
}

export default function ContactPage() {
  return (
    <div className="container">
      <section className="page-hero"><p className="index-label">Contact</p><h1>How can we help?</h1></section>
      <section className="page-content">
        <div className="ruled-list">
          <article className="ruled-item"><h2>Need staff?</h2><p>The fastest way is a staffing brief — it takes about three minutes.</p><Link className="btn-text" href="/hire-staff">Request staff <span aria-hidden="true">→</span></Link></article>
          <article className="ruled-item"><h2>Looking for work?</h2><p>See open roles or register for future work.</p><Link className="btn-text" href="/find-work">Find work <span aria-hidden="true">→</span></Link></article>
        </div>
      </section>
      <section className="section form-shell" id="enquiry">
        <div className="section-heading"><h2>Everything else</h2><p>Questions about other sectors, partnerships or anything else.</p></div>
        <ContactForm />
      </section>
      {contactChannels.length > 0 && <section className="section form-shell"><div className="section-heading"><h2>Contact us directly</h2></div><address className="contact-channels">{contactChannels.map((channel) => channel.href ? <a className="contact-channel" key={channel.href} href={channel.href} target={channel.href.startsWith('https:') ? '_blank' : undefined} rel={channel.href.startsWith('https:') ? 'noopener noreferrer' : undefined}>{channel.label}</a> : <p className="contact-channel" key={channel.label}>{channel.label}</p>)}</address></section>}
    </div>
  )
}
