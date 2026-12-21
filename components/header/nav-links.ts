/** Header and menu links. Labels are the site's existing copy. */
export const NAV_LINKS = [
  { href: '/find-work', label: 'Find work' },
  { href: '/hire-staff', label: 'Hire staff' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
] as const

export const CTAS = {
  'find-work': { href: '/find-work', label: 'Find work' },
  'hire-staff': { href: '/hire-staff', label: 'Request staff' },
} as const

export function isCurrentPath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`)
}
