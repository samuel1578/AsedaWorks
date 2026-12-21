'use client'

import type { ChangeEvent } from 'react'
import Link from 'next/link'

type Props = {
  towns: string[]
  query: string
  selectedLocations: string[]
  selectedType: string
  activeFilterCount: number
}

function applyChangedFilter(event: ChangeEvent<HTMLFieldSetElement>) {
  event.currentTarget.form?.requestSubmit()
}

export function DesktopFilters({ towns, query, selectedLocations, selectedType, activeFilterCount }: Props) {
  return (
    <form className="desktop-filters" action="/find-work" method="get">
      <div className="form-field"><label htmlFor="desktop-search">Search roles</label><input id="desktop-search" type="search" name="q" placeholder="e.g. waiter, cook, housekeeping" defaultValue={query} /></div>
      <fieldset className="filter-group" onChange={applyChangedFilter}>
        <legend>Location</legend>
        <div className="filter-options">{towns.map((town) => <label className="filter-option" key={town}><input type="checkbox" name="loc" value={town.toLowerCase()} defaultChecked={selectedLocations.includes(town.toLowerCase())} />{town}</label>)}</div>
      </fieldset>
      <fieldset className="filter-group" onChange={applyChangedFilter}>
        <legend>Work type</legend>
        <div className="filter-options">
          <label className="filter-option"><input type="radio" name="type" value="" defaultChecked={!selectedType} />All work types</label>
          <label className="filter-option"><input type="radio" name="type" value="temporary" defaultChecked={selectedType === 'temporary'} />Temporary</label>
          <label className="filter-option"><input type="radio" name="type" value="permanent" defaultChecked={selectedType === 'permanent'} />Permanent</label>
        </div>
      </fieldset>
      <button className="btn btn-primary" type="submit">Search</button>
      {activeFilterCount > 0 && <Link className="btn-text filter-reset" href="/find-work">Reset filters</Link>}
    </form>
  )
}
