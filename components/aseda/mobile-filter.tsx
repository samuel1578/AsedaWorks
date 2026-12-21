'use client'

import { useRef, useState } from 'react'
import Link from 'next/link'

type Props = {
  towns: string[]
  query: string
  selectedLocations: string[]
  selectedType: string
  activeFilterCount: number
  resultCount: number
}

export function MobileFilter({ towns, query, selectedLocations, selectedType, activeFilterCount, resultCount }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const openSheet = () => {
    dialogRef.current?.showModal()
    setOpen(true)
  }
  const closeSheet = () => {
    dialogRef.current?.close()
    setOpen(false)
  }

  return (
    <div className="mobile-filter">
      <div className="mobile-filter-bar">
        <form action="/find-work" method="get" className="mobile-search">
          <label htmlFor="mobile-search">Search roles</label>
          <div className="mobile-search-controls"><input id="mobile-search" type="search" name="q" placeholder="e.g. waiter, cook, housekeeping" defaultValue={query} /><button className="btn btn-primary" type="submit">Search</button></div>
        </form>
        <button className="btn btn-secondary filter-trigger" type="button" onClick={openSheet} aria-haspopup="dialog" aria-controls="mobile-filter-sheet" aria-expanded={open}>{`Filters${activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}`}</button>
      </div>
      <dialog ref={dialogRef} className="filter-sheet" id="mobile-filter-sheet" aria-labelledby="filter-sheet-title" onClose={() => setOpen(false)}>
        <form className="filter-sheet-form" action="/find-work" method="get">
          <input type="hidden" name="q" value={query} />
          <div className="filter-sheet-header"><h2 id="filter-sheet-title">Filters</h2><button className="btn btn-secondary filter-close" type="button" onClick={closeSheet}>Close filters</button></div>
          <div className="filter-sheet-fields">
            <fieldset className="filter-group">
              <legend>Location</legend>
              <div className="filter-options">{towns.map((town) => <label className="filter-option" key={town}><input type="checkbox" name="loc" value={town.toLowerCase()} defaultChecked={selectedLocations.includes(town.toLowerCase())} />{town}</label>)}</div>
            </fieldset>
            <fieldset className="filter-group">
              <legend>Work type</legend>
              <div className="filter-options">
                <label className="filter-option"><input type="radio" name="type" value="" defaultChecked={!selectedType} />All work types</label>
                <label className="filter-option"><input type="radio" name="type" value="temporary" defaultChecked={selectedType === 'temporary'} />Temporary</label>
                <label className="filter-option"><input type="radio" name="type" value="permanent" defaultChecked={selectedType === 'permanent'} />Permanent</label>
              </div>
            </fieldset>
          </div>
          <div className="filter-sheet-footer"><Link className="btn-text" href="/find-work">Reset filters</Link><button className="btn btn-primary" type="submit">{`Show ${resultCount} ${resultCount === 1 ? 'role' : 'roles'}`}</button></div>
        </form>
      </dialog>
    </div>
  )
}
