import Link from 'next/link'
import { contactChannels, siteSettings } from '@/lib/site-settings'

const currentYear = new Date().getFullYear()

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link className="wordmark" href="/" aria-label="AsedaWorks home"><span>Aseda</span><strong>Works</strong></Link>
            <p className="footer-descriptor">Temporary Staffing &amp; Permanent Recruitment</p>
          </div>
          <div className={`footer-columns${contactChannels.length > 0 ? ' has-contact' : ''}`}>
            <nav aria-label="Candidate links">
              <h2>Candidates</h2>
              <Link href="/find-work">Find work</Link>
              <Link href="/register">Register for future work</Link>
            </nav>
            <nav aria-label="Employer links">
              <h2>Employers</h2>
              <Link href="/hire-staff">Request staff</Link>
              <Link href="/#how-we-work">How we work</Link>
            </nav>
            <nav aria-label="Company links">
              <h2>Company</h2>
              <Link href="/about">About</Link>
              <Link href="/contact">Contact</Link>
              <Link href="/privacy">Privacy notice</Link>
            </nav>
            {contactChannels.length > 0 && (
              <address className="footer-contact">
                <h2>Contact</h2>
                {contactChannels.map((channel) => channel.href
                  ? <a key={channel.href} href={channel.href} target={channel.href.startsWith('https:') ? '_blank' : undefined} rel={channel.href.startsWith('https:') ? 'noopener noreferrer' : undefined}>{channel.label}</a>
                  : <span key={channel.label}>{channel.label}</span>)}
              </address>
            )}
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {currentYear} AsedaWorks</span>
          <Link href="/privacy">Privacy notice</Link>
          {siteSettings.licenceNumber && <span>Licensed private employment agency — Licence no. {siteSettings.licenceNumber}</span>}
        </div>
      </div>
    </footer>
  )
}
