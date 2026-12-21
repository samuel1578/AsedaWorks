import type { Metadata } from 'next'
import Link from 'next/link'
import { DesktopFilters } from '@/components/aseda/desktop-filters'
import { MobileFilter } from '@/components/aseda/mobile-filter'
import { VacancyRow } from '@/components/aseda/vacancy-list'
import { TOWNS } from '@/lib/options'
import { getOpenVacancies } from '@/lib/vacancies'

const description = 'Temporary shifts and permanent roles, starting with hospitality in Koforidua and Accra. Apply on your phone in a few minutes.'

export const metadata: Metadata = {
  title: 'Find work',
  description,
  openGraph: { title: 'Find work — AsedaWorks', description },
}

type SearchParams = Promise<{ q?: string; loc?: string | string[]; type?: string }>

export default async function FindWorkPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams
  const query = (params.q ?? '').trim().slice(0, 80)
  const rawLocations = Array.isArray(params.loc) ? params.loc : params.loc ? [params.loc] : []
  const townSlugs = new Set(TOWNS.map((town) => town.toLowerCase()))
  const selectedLocations = [...new Set(rawLocations.map((location) => location.trim().toLowerCase()).filter((location) => townSlugs.has(location)))]
  const selectedType = params.type === 'temporary' || params.type === 'permanent' ? params.type : ''
  const vacancies = await getOpenVacancies()
  const normalizedQuery = query.toLowerCase()
  const filteredVacancies = vacancies.filter(({ data }) => {
    const matchesQuery = !normalizedQuery || `${data.title} ${data.duties.join(' ')}`.toLowerCase().includes(normalizedQuery)
    const matchesLocation = selectedLocations.length === 0 || selectedLocations.includes(data.town.toLowerCase())
    const matchesType = !selectedType || data.workType === selectedType
    return matchesQuery && matchesLocation && matchesType
  })
  const activeFilterCount = Number(selectedLocations.length > 0) + Number(selectedType !== '')
  const returnParams = new URLSearchParams()
  if (query) returnParams.set('q', query)
  for (const location of selectedLocations) returnParams.append('loc', location)
  if (selectedType) returnParams.set('type', selectedType)
  const returnQuery = returnParams.toString()
  const activeLocations = selectedLocations.map((slug) => TOWNS.find((town) => town.toLowerCase() === slug)).filter(Boolean)
  const activeSummary = activeFilterCount > 0
    ? `Showing ${filteredVacancies.length} ${filteredVacancies.length === 1 ? 'role' : 'roles'}${activeLocations.length ? ` in ${activeLocations.join(', ')}` : ''}${selectedType ? `${activeLocations.length ? ', ' : ' in '}${selectedType === 'temporary' ? 'Temporary' : 'Permanent'}` : ''}`
    : ''

  return (
    <div className="container">
      <section className="page-hero"><p className="index-label">For candidates</p><h1>Find work</h1><p className="lead">Temporary shifts and permanent roles, starting with hospitality in Koforidua and Accra.</p></section>
      <section className="section browse-section" aria-labelledby="results-heading">
        <div className="browse-layout">
          <aside className="desktop-filter-column" aria-label="Search and filter roles"><DesktopFilters towns={[...TOWNS]} query={query} selectedLocations={selectedLocations} selectedType={selectedType} activeFilterCount={activeFilterCount} /></aside>
          <div className="browse-results">
            <MobileFilter towns={[...TOWNS]} query={query} selectedLocations={selectedLocations} selectedType={selectedType} activeFilterCount={activeFilterCount} resultCount={filteredVacancies.length} />
            <p className="sr-only" aria-live="polite">{activeSummary}</p>
            <div className="section-heading results-heading"><p className="index-label">Current vacancies</p><h2 id="results-heading">{`${filteredVacancies.length} ${filteredVacancies.length === 1 ? 'role' : 'roles'}`}</h2></div>
            {process.env.NODE_ENV !== 'production' && vacancies.length > 0 && <p className="preview-data-note">Sample vacancies are for preview only. They are not live roles.</p>}
            {vacancies.length === 0 ? (
              <div className="empty-state"><p>No vacancies are open right now. Register your interest so we can contact you about suitable roles.</p><Link className="btn btn-primary" href="/register">Register for work</Link></div>
            ) : filteredVacancies.length === 0 ? (
              <div className="empty-state no-match"><h3>No roles match these filters</h3><p>Try a different search or location, or register so we can contact you when a suitable role opens.</p><div className="action-row"><Link className="btn btn-secondary" href="/find-work">Reset filters</Link><Link className="btn btn-primary" href="/register">Register for future work</Link></div></div>
            ) : (
              <div className="vacancy-list">{filteredVacancies.map((vacancy) => <VacancyRow key={vacancy.data.id} vacancy={vacancy} returnQuery={returnQuery} />)}</div>
            )}
            <section className="below-list"><h3>Not seeing the right role?</h3><p>Register once and tell us what work suits you. No CV or account needed.</p><Link className="btn-text" href="/register">Register for future work <span aria-hidden="true">→</span></Link></section>
          </div>
        </div>
      </section>
    </div>
  )
}
