'use client'

import { useRef, useState, type ChangeEvent } from 'react'

const acceptedExtensions = new Set(['pdf', 'doc', 'docx'])
const maxFileBytes = 5 * 1024 * 1024
const accept = '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document'

function formatFileSize(size: number) {
  if (size < 1024 * 1024) return `${Math.max(1, Math.round(size / 1024))} KB`
  return `${(size / (1024 * 1024)).toFixed(1)} MB`
}

export function CvFileInput({ id, name = 'cv' }: { id: string; name?: string }) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState('')
  const errorId = `${id}-error`

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0]
    setError('')
    if (!selected) {
      setFile(null)
      return
    }
    const extension = selected.name.split('.').pop()?.toLowerCase() ?? ''
    if (!acceptedExtensions.has(extension)) {
      event.target.value = ''
      setFile(null)
      setError('Upload a PDF, DOC or DOCX file')
      return
    }
    if (selected.size > maxFileBytes) {
      event.target.value = ''
      setFile(null)
      setError('This file is over 5 MB. Upload a smaller file or continue without a CV')
      return
    }
    setFile(selected)
  }

  function removeFile() {
    if (inputRef.current) inputRef.current.value = ''
    setFile(null)
    setError('')
  }

  return (
    <div className="cv-upload">
      <input ref={inputRef} className="sr-only cv-input" id={id} name={name} type="file" accept={accept} aria-describedby={`${id}-help ${error ? errorId : ''}`} aria-invalid={error ? true : undefined} onChange={chooseFile} />
      <label className="cv-file-row" htmlFor={id}>
        <span className="btn btn-secondary">Choose file</span>
        <span className="cv-file-name" aria-live="polite">{file ? `${file.name} · ${formatFileSize(file.size)}` : 'No file chosen'}</span>
      </label>
      {file && <button className="btn-text cv-remove" type="button" onClick={removeFile}>Remove</button>}
      <p id={`${id}-help`} className="form-help">PDF, DOC or DOCX, up to 5 MB.</p>
      {error && <p id={errorId} className="form-error" role="alert">{error}</p>}
    </div>
  )
}
