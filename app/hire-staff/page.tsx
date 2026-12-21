import type { Metadata } from 'next'
import { HireStaffForm } from '@/components/aseda/hire-staff-form'

export const metadata: Metadata = {
  title: 'Request staff',
  description: 'Send a short staffing brief for temporary shifts or permanent hires. We’ll review it and contact you to confirm details.',
}

export default function HireStaffPage() {
  return <div className="container"><section className="page-hero form-shell"><p className="index-label">For employers</p><h1>Who do you need, and when?</h1><p className="lead">Send a short staffing brief. It takes about three minutes. We&apos;ll review it and contact you to confirm the details.</p></section><HireStaffForm /></div>
}
