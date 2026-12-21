import type { Metadata } from 'next'
import { RegisterForm } from '@/components/aseda/register-form'

export const metadata: Metadata = {
  title: 'Register for future work',
  description: 'No CV or account needed. Tell us what work suits you and we’ll contact you when a matching role opens.',
}

export default function RegisterPage() {
  return <div className="container"><section className="page-hero form-shell"><p className="index-label">For candidates</p><h1>Register for future work</h1><p className="lead">No CV or account needed. Tell us what work suits you and we&apos;ll contact you when a matching role opens.</p></section><RegisterForm /></div>
}
