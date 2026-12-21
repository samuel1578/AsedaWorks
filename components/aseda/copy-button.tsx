'use client'

import { useEffect, useRef, useState } from 'react'

async function copyText(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  document.body.append(textarea)
  textarea.select()
  const copied = document.execCommand('copy')
  textarea.remove()
  if (!copied) throw new Error('Copy failed')
}

/** Copy button with a polite live region that says "Copied" (or how to copy by hand). */
export function CopyButton({ text, label, className = 'btn btn-secondary' }: { text: string; label: string; className?: string }) {
  const [status, setStatus] = useState<'' | 'copied' | 'failed'>('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  async function copy() {
    clearTimeout(timer.current)
    try {
      await copyText(text)
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
    timer.current = setTimeout(() => setStatus(''), 4000)
  }

  return (
    <span className="copy-control">
      <button className={className} type="button" onClick={copy}>{label}</button>
      <span className="copy-status" aria-live="polite">{status === 'copied' ? 'Copied' : status === 'failed' ? 'Couldn’t copy. Select the text and copy it instead.' : ''}</span>
    </span>
  )
}
