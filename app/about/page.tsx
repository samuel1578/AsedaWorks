import type { Metadata } from 'next'
import Link from 'next/link'

const description = 'AsedaWorks provides temporary staff and permanent recruitment for employers in Ghana, starting with hospitality in Koforidua and Accra.'

export const metadata: Metadata = {
  title: 'About',
  description,
  openGraph: { title: 'About — AsedaWorks', description },
}
const approach = [
  ['Understand the job', 'Before we look for anyone, we confirm what the work involves: the tasks, the hours, the setting and the standard you expect.'],
  ['Assess against the real work', 'We assess candidates on what the role actually needs — experience, reliability and the specific skills for the shift or position.'],
  ['Match availability', 'We put forward people who can work the days and hours you need, not just people with the right title.'],
  ['Follow up after the start', 'After the first shift or first weeks, we check in with you and the worker so problems are dealt with early.'],
]

export default function AboutPage() {
  return <div className="container"><section className="page-hero"><p className="index-label">About</p><h1>Staffing built around the actual job</h1><p className="lead">AsedaWorks provides temporary staff and permanent recruitment for employers in Ghana. We&apos;re starting with hospitality in Koforidua and Accra.</p><p className="form-help owner-review-note">About copy awaiting owner approval before launch.</p></section><section className="section"><div className="section-heading"><h2>Our approach</h2></div><div className="ruled-list">{approach.map(([heading, body]) => <article className="ruled-item" key={heading}><h3>{heading}</h3><p>{body}</p></article>)}</div></section><section className="section"><div className="section-heading"><h2>Starting with hospitality</h2><p>We currently focus on hospitality:</p><ul className="service-list"><li>Hotels</li><li>Restaurants</li><li>Bars</li><li>Catering</li><li>Events</li></ul><p>If you need staff in another sector, send us an enquiry and we&apos;ll tell you whether we can help.</p></div><Link className="btn-text" href="/contact#enquiry">Make an enquiry <span aria-hidden="true">→</span></Link></section><nav className="action-row" aria-label="Explore AsedaWorks"><Link className="btn btn-secondary" href="/find-work">Find work <span aria-hidden="true">→</span></Link><Link className="btn btn-primary" href="/hire-staff">Request staff <span aria-hidden="true">→</span></Link></nav></div>
}
