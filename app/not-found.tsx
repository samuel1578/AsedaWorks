import Link from 'next/link'

export default function NotFound() {
  return <section className="container page-hero"><p className="index-label">404</p><h1>Page not found</h1><p className="lead">The page you&apos;re looking for doesn&apos;t exist or has moved.</p><div className="action-row"><Link className="btn btn-primary" href="/find-work">Find work</Link><Link className="btn btn-secondary" href="/hire-staff">Request staff</Link><Link className="btn-text" href="/">Home</Link></div></section>
}
