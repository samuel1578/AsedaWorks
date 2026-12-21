'use client'

import Link from 'next/link'
import { AnimatePresence, motion, type PanInfo } from 'motion/react'
import { X } from 'lucide-react'
import { useEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { CTAS, isCurrentPath, NAV_LINKS } from '@/components/header/nav-links'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { fade, SHEET_SPRING, sheetItem, sheetList } from '@/lib/motion'

const CLOSE_DISTANCE = 120
const CLOSE_VELOCITY = 500
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

type Props = {
  open: boolean
  onClose: () => void
  pathname: string
  triggerRef: RefObject<HTMLButtonElement | null>
}

/** Locks page scroll without the page jumping when the scrollbar disappears. */
function lockScroll() {
  const { body, documentElement } = document
  const scrollbar = window.innerWidth - documentElement.clientWidth
  const previous = { overflow: body.style.overflow, paddingRight: body.style.paddingRight }
  body.style.overflow = 'hidden'
  if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`
  return () => {
    body.style.overflow = previous.overflow
    body.style.paddingRight = previous.paddingRight
  }
}

/** Makes everything except the sheet's portal inert, so it can't be reached or read. */
function inertSiblings(keep: HTMLElement) {
  const changed: HTMLElement[] = []
  for (const element of Array.from(document.body.children)) {
    if (element === keep || !(element instanceof HTMLElement) || element.inert) continue
    element.inert = true
    changed.push(element)
  }
  return () => { for (const element of changed) element.inert = false }
}

export function MobileMenuSheet({ open, onClose, pathname, triggerRef }: Props) {
  const [portal, setPortal] = useState<HTMLElement | null>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const node = document.createElement('div')
    node.className = 'sheet-portal'
    document.body.append(node)
    setPortal(node)
    return () => node.remove()
  }, [])

  useEffect(() => {
    if (!open || !portal) return
    const unlock = lockScroll()
    const restoreInert = inertSiblings(portal)
    closeRef.current?.focus()
    const onKeyDown = (event: globalThis.KeyboardEvent) => { if (event.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKeyDown)
    const trigger = triggerRef.current
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      restoreInert()
      unlock()
      trigger?.focus()
    }
  }, [open, portal, onClose, triggerRef])

  function trapFocus(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== 'Tab' || !sheetRef.current) return
    const focusable = Array.from(sheetRef.current.querySelectorAll<HTMLElement>(FOCUSABLE))
    if (focusable.length === 0) return
    const first = focusable[0]
    const last = focusable[focusable.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  }

  function onDragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (info.offset.y > CLOSE_DISTANCE || info.velocity.y > CLOSE_VELOCITY) onClose()
  }

  if (!portal) return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="sheet-layer" key="sheet">
          <motion.div className="sheet-backdrop" variants={fade} initial="hidden" animate="show" exit="hidden" onClick={onClose} aria-hidden="true" />
          <motion.div
            ref={sheetRef}
            id="mobile-navigation"
            className="sheet"
            role="dialog"
            aria-modal="true"
            aria-labelledby="menu-title"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={SHEET_SPRING}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.7 }}
            onDragEnd={onDragEnd}
            onKeyDown={trapFocus}
          >
            <div className="sheet-handle" aria-hidden="true" />
            <div className="sheet-head">
              <strong id="menu-title">Menu</strong>
              <button ref={closeRef} className="close-menu" type="button" onClick={onClose}><X aria-hidden="true" /><span>Close menu</span></button>
            </div>
            <nav className="sheet-nav" aria-label="Mobile navigation">
              <motion.ul className="sheet-links" variants={sheetList} initial="hidden" animate="show">
                {NAV_LINKS.map((link, index) => {
                  const current = isCurrentPath(pathname, link.href)
                  return (
                    <motion.li key={link.href} variants={sheetItem}>
                      <Link href={link.href} aria-current={current ? 'page' : undefined} onClick={onClose}>
                        <span className="sheet-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                        <span>{link.label}</span>
                        {current && <span className="sheet-dot" aria-hidden="true" />}
                      </Link>
                    </motion.li>
                  )
                })}
              </motion.ul>
            </nav>
            <div className="sheet-footer">
              <ThemeToggle />
              <Link className="btn btn-primary sheet-cta" href={CTAS['find-work'].href} onClick={onClose}>{CTAS['find-work'].label} <span aria-hidden="true">→</span></Link>
              <Link className="btn btn-inverse sheet-cta" href={CTAS['hire-staff'].href} onClick={onClose}>{CTAS['hire-staff'].label} <span aria-hidden="true">→</span></Link>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    portal,
  )
}
