import type { CSSProperties } from 'react'
import Link from 'next/link'
import { VacancyList } from '@/components/aseda/vacancy-list'
import { Reveal, RevealItem } from '@/components/motion/reveal'
import { ScrollSteps, type Step } from '@/components/motion/scroll-steps'
import { CSS_EASE_OUT, DURATION, SPRING_CSS, STAGGER } from '@/lib/motion'

const steps: Step[] = [
  { title: 'Send a staffing brief', body: 'Tell us the role, how many people you need, where and when. It takes about three minutes.' },
  { title: 'Review assessed candidates', body: 'We assess candidates against the actual work and put forward the people who fit.' },
  { title: 'Confirm the hire or shift', body: 'You confirm who starts and when. We follow up after the start to check it\'s working.' },
]

// The hero animates with CSS so it plays from first paint without waiting for JavaScript
// (the heading is the LCP element). Timing comes from the shared motion constants.
const heroMotion = {
  '--aw-ease': CSS_EASE_OUT,
  '--aw-rise-duration': `${DURATION.slow * 1000}ms`,
  '--aw-fade-duration': `${DURATION.base * 1000}ms`,
  '--aw-stagger': `${STAGGER.base * 1000}ms`,
  '--aw-spring': SPRING_CSS.easing,
  '--aw-spring-duration': `${SPRING_CSS.durationMs}ms`,
} as CSSProperties

export default function HomePage() {
  return <>
    <section className="container page-hero home-hero" style={heroMotion}><p className="index-label">Staffing &amp; recruitment in Ghana</p><h1><span className="hero-line"><span className="hero-line-inner">Find your next role.</span></span> <span className="hero-line"><span className="hero-line-inner">Hire your next team member.</span></span></h1><p className="lead hero-lead">AsedaWorks connects employers with people for temporary shifts and permanent roles, starting with hospitality in Koforidua and Accra.</p>
      <div className="route-grid" aria-label="Choose how we can help">
        <Link className="route-panel hero-route hero-route-start" href="/find-work" aria-label="Find work. Explore vacancies or tell us the roles, locations and shifts that suit you."><p className="index-label">01 /</p><h2>Find work</h2><p>Explore vacancies or tell us the roles, locations and shifts that suit you.</p><span className="route-action">Find work <span aria-hidden="true">→</span></span></Link>
        <Link className="route-panel route-panel-navy hero-route hero-route-end" href="/hire-staff" aria-label="Hire staff. Tell us who you need, how many people you need and when they should start."><p className="index-label">02 /</p><h2>Hire staff</h2><p>Tell us who you need, how many people you need and when they should start.</p><span className="route-action">Request staff <span aria-hidden="true">→</span></span></Link>
      </div>
    </section>
    <section className="section"><Reveal className="container"><RevealItem className="section-heading"><p className="index-label">Current vacancies</p><h2>Open roles</h2></RevealItem><RevealItem><VacancyList limit={5} /></RevealItem></Reveal></section>
    <section className="section" id="how-we-work"><Reveal className="container"><RevealItem className="section-heading"><p className="index-label">How we work</p><h2>From brief to first shift</h2><p className="lead">For employers, the process is three steps.</p></RevealItem><ScrollSteps steps={steps} /><RevealItem><p className="section-action"><Link className="btn btn-primary" href="/hire-staff">Request staff <span aria-hidden="true">→</span></Link></p></RevealItem></Reveal></section>
  </>
}
