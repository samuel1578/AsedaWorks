'use client'

import { CopyButton } from '@/components/aseda/copy-button'

/** Copyable plain-text summary of a sent staffing request. */
export function StaffingSummary({ summary }: { summary: string }) {
  return (
    <section className="copy-summary" aria-labelledby="staffing-summary-title">
      <h3 id="staffing-summary-title">Your request</h3>
      <p className="form-help">Keep a copy for your records or forward it to a colleague.</p>
      <pre className="copy-summary-text" tabIndex={0}>{summary}</pre>
      <CopyButton text={summary} label="Copy summary" />
    </section>
  )
}
