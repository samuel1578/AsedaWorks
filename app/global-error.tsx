'use client'

import Link from 'next/link'
import './globals.css'

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="en-GH" className="bg-background"><body className="font-sans"><main className="container page-hero"><p className="index-label">Error</p><h1>Something went wrong</h1><p className="lead">Please try again in a moment.</p><div className="action-row"><button className="btn btn-secondary" type="button" onClick={reset}>Try again</button><Link className="btn btn-primary" href="/">Back to home</Link></div></main></body></html>
}
