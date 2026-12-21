import type { Metadata } from 'next'
import { Fragment } from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { WhatsAppShare } from '@/components/aseda/whatsapp-share'
import { formatDate } from '@/lib/format'
import { TOWNS } from '@/lib/options'
import { formatPay, formatWorkType, getVacancyBySlug, isVacancyOpen } from '@/lib/vacancies'

const dateLabel = (value: string | null) => value ? formatDate(value) : undefined

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const vacancy = await getVacancyBySlug(slug)
  if (!vacancy) return { title: 'This vacancy isn’t available', description: 'The vacancy page you requested is not available.' }
  const { data } = vacancy
  const pay = formatPay(data.pay)
  const description = `${formatWorkType(data.workType)} role in ${data.town}.${pay ? ` ${pay}.` : ''} Apply with AsedaWorks.`
  const closed = !isVacancyOpen(vacancy)
  return { title: `${data.title} in ${data.town}`, description, robots: { index: !closed, follow: true }, openGraph: { title: `${data.title} in ${data.town}`, description } }
}

export default async function VacancyPage({ params, searchParams: pageSearchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ back?: string | string[] }> }) {
  const { slug } = await params
  const [vacancy, searchParams] = await Promise.all([getVacancyBySlug(slug), pageSearchParams])
  if (!vacancy) notFound()
  const { data } = vacancy
  const closed = !isVacancyOpen(vacancy)
  const returnToken = Array.isArray(searchParams.back) ? searchParams.back[0] : searchParams.back
  const returnParams = new URLSearchParams(returnToken ?? '')
  const backQuery = new URLSearchParams()
  const backSearch = returnParams.get('q')
  if (backSearch) backQuery.set('q', backSearch.slice(0, 80))
  for (const location of returnParams.getAll('loc')) {
    if (TOWNS.some((town) => town.toLowerCase() === location.toLowerCase())) backQuery.append('loc', location)
  }
  const backType = returnParams.get('type')
  if (backType === 'temporary' || backType === 'permanent') backQuery.set('type', backType)
  const backHref = `/find-work${backQuery.size ? `?${backQuery.toString()}` : ''}`
  const pay = formatPay(data.pay)
  const workType = formatWorkType(data.workType)
  const facts = [
    ['Location', [data.town, data.area].filter(Boolean).join(', ')],
    ['Work type', workType], ['Pay', pay], ['Shift pattern', data.shiftPattern],
    ['Start date', dateLabel(data.startDate)], ['Closing date', dateLabel(data.closingDate)], ['Reference', data.reference],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]))

  return <div className="container"><section className="page-hero"><Link className="back-link" href={backHref}>← All vacancies</Link><p className="index-label">{workType} · {data.town}</p><h1>{data.title}</h1>
    {closed ? <div className="notice"><strong>Applications closed</strong><p>This role is no longer accepting applications.</p></div> : <div className="action-row"><Link className="btn btn-primary" href={`/find-work/${vacancy.slug}/apply`}>Apply for this role <span aria-hidden="true">→</span></Link><WhatsAppShare title={data.title} town={data.town} workType={workType} /></div>}
    {closed && <div className="action-row"><Link className="btn btn-secondary" href="/find-work">See current vacancies</Link><Link className="btn btn-primary" href="/register">Register for future work</Link></div>}
  </section><section className="page-content"><dl className="facts">{facts.map(([label, value]) => <Fragment key={label}><dt>{label}</dt><dd>{value}</dd></Fragment>)}</dl>
    {data.duties.length > 0 && <section className="section"><div className="section-heading"><h2>What you&apos;ll do</h2></div><ul>{data.duties.map((duty) => <li key={duty}>{duty}</li>)}</ul></section>}
    {data.requirements.length > 0 && <section className="section"><div className="section-heading"><h2>What we&apos;re looking for</h2></div><ul>{data.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}</ul></section>}
    {!closed && <section className="section"><div className="section-heading"><h2>How to apply</h2><p>Send a short application from your phone. A CV helps but is optional. We&apos;ll contact you if you&apos;re shortlisted.</p></div><Link className="btn btn-primary" href={`/find-work/${vacancy.slug}/apply`}>Apply for this role <span aria-hidden="true">→</span></Link></section>}
  </section></div>
}
