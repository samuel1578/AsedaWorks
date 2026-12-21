import Link from 'next/link'
import { formatDate } from '@/lib/format'
import { formatPay, formatWorkType, getOpenVacancies, type Vacancy } from '@/lib/vacancies'

export function VacancyRow({ vacancy, returnQuery = '' }: { vacancy: Vacancy; returnQuery?: string }) {
  const { data, slug } = vacancy
  const detailHref = `/find-work/${slug}${returnQuery ? `?back=${encodeURIComponent(returnQuery)}` : ''}`
  const pay = formatPay(data.pay)

  return (
    <Link className="vacancy-row" href={detailHref}>
      <div className="vacancy-copy">
        <h3>{data.title}</h3>
        <div className="vacancy-meta">
          <span>{data.town}</span><span aria-hidden="true">·</span>
          <span className={`tag${data.workType === 'permanent' ? ' tag-permanent' : ''}`}>{formatWorkType(data.workType)}</span>
          {pay && <><span aria-hidden="true">·</span><span className="tabular-nums">{pay}</span></>}
          {data.shiftPattern && <><span aria-hidden="true">·</span><span>{data.shiftPattern}</span></>}
        </div>
        {data.closingDate && <p className="vacancy-closing">Closes {formatDate(data.closingDate)}</p>}
      </div>
      <span className="vacancy-arrow" aria-hidden="true">→</span>
    </Link>
  )
}

export async function VacancyList({ limit }: { limit?: number }) {
  const vacancies = await getOpenVacancies()
  const visibleVacancies = typeof limit === 'number' ? vacancies.slice(0, limit) : vacancies

  if (visibleVacancies.length === 0) {
    return <div className="empty-state"><p>No vacancies are open right now. Register your interest so we can contact you about suitable roles.</p><Link className="btn btn-primary" href="/register">Register for work</Link></div>
  }

  return (
    <>
      {process.env.NODE_ENV !== 'production' && <p className="preview-data-note">Sample vacancies are for preview only. They are not live roles.</p>}
      <div className="vacancy-list">{visibleVacancies.map((vacancy) => <VacancyRow key={vacancy.data.id} vacancy={vacancy} />)}</div>
      {typeof limit === 'number' && <p className="vacancy-list-more"><Link className="btn-text" href="/find-work">View all vacancies <span aria-hidden="true">→</span></Link></p>}
    </>
  )
}
