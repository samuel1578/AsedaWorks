'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useRef, useState } from 'react'
import { Menu, X } from 'lucide-react'

const links = [
  { href: '/find-work', label: 'Find work' },
  { href: '/hire-staff', label: 'Hire staff' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const openMenu = () => {
    dialogRef.current?.showModal()
    setMenuOpen(true)
  }
  const closeMenu = () => dialogRef.current?.close()
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`)

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="wordmark" href="/" aria-label="AsedaWorks home"><span>Aseda</span><strong>Works</strong></Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {links.map((link) => <Link key={link.href} href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined}>{link.label}</Link>)}
        </nav>
        <button className="menu-trigger" type="button" onClick={openMenu} aria-expanded={menuOpen} aria-haspopup="dialog" aria-controls="mobile-navigation"><Menu aria-hidden="true" />Menu</button>
        <dialog className="mobile-menu" id="mobile-navigation" ref={dialogRef} aria-labelledby="menu-title" onClose={() => setMenuOpen(false)}>
          <div className="menu-head"><strong id="menu-title">Menu</strong><button className="close-menu" type="button" onClick={closeMenu}><X aria-hidden="true" /><span>Close menu</span></button></div>
          <nav className="menu-links" aria-label="Mobile navigation">
            {links.map((link) => <Link key={link.href} href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined} onClick={closeMenu}>{link.label}</Link>)}
          </nav>
          <div className="menu-actions"><Link className="btn btn-primary" href="/find-work" onClick={closeMenu}>Find work <span aria-hidden="true">→</span></Link><Link className="btn btn-secondary" href="/hire-staff" onClick={closeMenu}>Request staff <span aria-hidden="true">→</span></Link></div>
        </dialog>
      </div>
    </header>
  )
}
