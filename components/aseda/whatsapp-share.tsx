'use client'

type WhatsAppShareProps = { title: string; town: string; workType: string }

export function WhatsAppShare({ title, town, workType }: WhatsAppShareProps) {
  function share() {
    const roleUrl = new URL(window.location.pathname, window.location.origin).href
    const message = `${title} — ${town} (${workType})\nApply with AsedaWorks: ${roleUrl}`
    window.open(`https://wa.me/?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer')
  }

  return <button className="btn btn-secondary" type="button" onClick={share}>Share on WhatsApp</button>
}
