import Link from 'next/link'

export default function VacancyNotFound() {
  return <div className="container"><section className="page-hero"><p className="index-label">Vacancy</p><h1>This vacancy isn&apos;t available</h1><p className="lead">It may have closed or been removed.</p><div className="action-row"><Link className="btn btn-primary" href="/find-work">See current vacancies</Link><Link className="btn btn-secondary" href="/register">Register for future work</Link></div></section></div>
}
