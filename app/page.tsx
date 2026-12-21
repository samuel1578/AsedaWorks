import Link from 'next/link'
import { VacancyList } from '@/components/aseda/vacancy-list'

export default function HomePage() {
  return <>
    <section className="container page-hero home-hero"><p className="index-label">Staffing &amp; recruitment in Ghana</p><h1>Find your next role. Hire your next team member.</h1><p className="lead">AsedaWorks connects employers with people for temporary shifts and permanent roles, starting with hospitality in Koforidua and Accra.</p>
      <div className="route-grid" aria-label="Choose how we can help">
        <Link className="route-panel" href="/find-work" aria-label="Find work. Explore vacancies or tell us the roles, locations and shifts that suit you."><p className="index-label">01 /</p><h2>Find work</h2><p>Explore vacancies or tell us the roles, locations and shifts that suit you.</p><span className="route-action">Find work <span aria-hidden="true">→</span></span></Link>
        <Link className="route-panel route-panel-navy" href="/hire-staff" aria-label="Hire staff. Tell us who you need, how many people you need and when they should start."><p className="index-label">02 /</p><h2>Hire staff</h2><p>Tell us who you need, how many people you need and when they should start.</p><span className="route-action">Request staff <span aria-hidden="true">→</span></span></Link>
      </div>
    </section>
    <section className="section"><div className="container"><div className="section-heading"><p className="index-label">Current vacancies</p><h2>Open roles</h2></div><VacancyList limit={5} /></div></section>
    <section className="section" id="how-we-work"><div className="container"><div className="section-heading"><p className="index-label">How we work</p><h2>From brief to first shift</h2><p className="lead">For employers, the process is three steps.</p></div><div className="steps"><article className="step"><p className="step-number">1</p><h3>Send a staffing brief</h3><p>Tell us the role, how many people you need, where and when. It takes about three minutes.</p></article><article className="step"><p className="step-number">2</p><h3>Review assessed candidates</h3><p>We assess candidates against the actual work and put forward the people who fit.</p></article><article className="step"><p className="step-number">3</p><h3>Confirm the hire or shift</h3><p>You confirm who starts and when. We follow up after the start to check it&apos;s working.</p></article></div><p className="section-action"><Link className="btn btn-primary" href="/hire-staff">Request staff <span aria-hidden="true">→</span></Link></p></div></section>
  </>
}
