import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { ApplicationForm } from '@/components/aseda/application-form'
import { getVacancyBySlug, isVacancyOpen } from '@/lib/vacancies'

type RouteParams = Promise<{ slug: string }>

export async function generateMetadata({ params }: { params: RouteParams }): Promise<Metadata> {
  const { slug } = await params
  const vacancy = await getVacancyBySlug(slug)
  const title = vacancy?.data.title ?? 'Application'
  const description = vacancy ? `Apply for ${title} in ${vacancy.data.town}.` : 'Apply for a role with AsedaWorks.'
  return {
    title: `Apply: ${title}`,
    description,
    robots: { index: false, follow: true },
    openGraph: { title: `Apply: ${title} — AsedaWorks`, description },
  }
}

export default async function ApplyPage({ params }: { params: RouteParams }) {
  const { slug } = await params
  const vacancy = await getVacancyBySlug(slug)
  if (!vacancy) notFound()
  // Closed or past its closing date: send them to the role page, which explains it's closed.
  if (!isVacancyOpen(vacancy)) redirect(`/find-work/${vacancy.slug}`)

  return <ApplicationForm slug={vacancy.slug} title={vacancy.data.title} town={vacancy.data.town} reference={vacancy.data.reference} />
}
