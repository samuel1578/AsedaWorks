'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, preloadFeatures, useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react'
import { Menu } from 'lucide-react'
import { AudienceSwitch } from '@/components/header/audience-switch'
import { MobileMenuSheet } from '@/components/header/mobile-menu-sheet'
import { CTAS, isCurrentPath, NAV_LINKS } from '@/components/header/nav-links'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { useAudience } from '@/hooks/use-audience'
import { DURATION, EASE_OUT, HEADER_SPRING, SCROLL_FLOAT_THRESHOLD } from '@/lib/motion'

const FLOAT_GUTTER = 32
const FLOAT_MAX_WIDTH = 1120
const FLOAT_OFFSET = 10

/** Width of the header box, which spans the viewport (minus any scrollbar). */
function useHeaderWidth(ref: React.RefObject<HTMLElement | null>) {
  const [width, setWidth] = useState<number | null>(null)
  useEffect(() => {
    const element = ref.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [ref])
  return width
}

export function SiteHeader() {
  const pathname = usePathname()
  const headerRef = useRef<HTMLElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [floating, setFloating] = useState(false)
  const [audience, setAudience] = useAudience()
  const reduceMotion = useReducedMotion()
  const headerWidth = useHeaderWidth(headerRef)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (y) => setFloating(y > SCROLL_FLOAT_THRESHOLD))
  useEffect(() => {
    setFloating(scrollY.get() > SCROLL_FLOAT_THRESHOLD)
    // Motion 15 loads layout and drag code on first use; fetch it now so the first
    // audience change and the first sheet drag animate.
    void preloadFeatures()
  }, [scrollY])

  const closeMenu = useCallback(() => setMenuOpen(false), [])
  useEffect(() => { setMenuOpen(false) }, [pathname])

  const cta = CTAS[audience]
  const barWidth = headerWidth === null ? undefined : floating ? Math.min(headerWidth - FLOAT_GUTTER, FLOAT_MAX_WIDTH) : headerWidth
  const widthTransition = reduceMotion ? { duration: 0 } : HEADER_SPRING

  return (
    <header className="site-header" ref={headerRef} data-floating={floating ? 'true' : undefined}>
      <motion.div
        className="header-bar"
        initial={false}
        animate={{ width: barWidth, y: floating ? FLOAT_OFFSET : 0, borderRadius: floating ? 999 : 0 }}
        transition={{ width: widthTransition, y: HEADER_SPRING, borderRadius: widthTransition }}
      >
        <div className="container header-inner">
          <Link className="wordmark" href="/" aria-label="AsedaWorks home"><span>Aseda</span><strong>Works</strong></Link>
          <AudienceSwitch audience={audience} onChange={setAudience} />
          <nav className="desktop-nav" aria-label="Main navigation">
            {NAV_LINKS.map((link) => <Link key={link.href} href={link.href} aria-current={isCurrentPath(pathname, link.href) ? 'page' : undefined}>{link.label}</Link>)}
          </nav>
          <div className="header-actions">
            <Link className="btn btn-primary header-cta" href={cta.href}>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={cta.label} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: DURATION.fast, ease: EASE_OUT }}>{cta.label}</motion.span>
              </AnimatePresence>
            </Link>
            <ThemeToggle />
            <button ref={triggerRef} className="menu-trigger" type="button" onClick={() => setMenuOpen(true)} aria-expanded={menuOpen} aria-haspopup="dialog" aria-controls="mobile-navigation"><Menu aria-hidden="true" />Menu</button>
          </div>
        </div>
      </motion.div>
      <MobileMenuSheet open={menuOpen} onClose={closeMenu} pathname={pathname} triggerRef={triggerRef} />
    </header>
  )
}
