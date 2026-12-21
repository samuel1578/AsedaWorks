'use client'

import { useEffect, useRef, useState, type FormEvent } from 'react'
import Link from 'next/link'
import { ErrorSummary, FieldError, SubmissionStatus } from '@/components/aseda/form-errors'
import { StaffingSummary } from '@/components/aseda/staffing-summary'
import { SuccessPanel } from '@/components/aseda/success-panel'
import { useFormErrors } from '@/hooks/use-form-errors'
import { useSubmission } from '@/hooks/use-submission'
import { todayInAccra } from '@/lib/format'
import { DURATION_UNITS, isOther, OTHER, ROLES, SECTORS, TOWNS } from '@/lib/options'
import { STAFFING_NEED_FIELDS, staffingNeedSchema, staffingRequestSchema, type StaffingRequest } from '@/lib/schemas/staffing-request'
import { buildStaffingSummary } from '@/lib/staffing-summary'
import { submitStaffingRequest } from '@/lib/submissions'

type Arrangement = '' | 'temporary' | 'permanent'
type FormControl = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
const DRAFT_KEY = 'asedaworks.staffing-brief.v1'
const controlledFields = new Set(['arrangement', 'role', 'town', 'sector'])
const consentFields = new Set(['consent', 'consent_future', 'cv'])
const includes = (options: readonly string[], value: string) => options.includes(value)

export function HireStaffForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const initialRender = useRef(true)
  const [step, setStep] = useState<1 | 2>(1)
  const [arrangement, setArrangement] = useState<Arrangement>('')
  const [role, setRole] = useState('')
  const [town, setTown] = useState('')
  const [dateAgreed, setDateAgreed] = useState(false)
  const [shiftAgreed, setShiftAgreed] = useState(false)
  const [durationAgreed, setDurationAgreed] = useState(false)
  const [salaryAgreed, setSalaryAgreed] = useState(false)
  const [patternAgreed, setPatternAgreed] = useState(false)
  const [sector, setSector] = useState<string>('Hospitality')
  const [sentRequest, setSentRequest] = useState<StaffingRequest | null>(null)
  const { errors, summary, summaryRef, validate, clear, fieldProps, groupProps, hasErrors } = useFormErrors()
  const { state, submit, isSubmitting } = useSubmission(submitStaffingRequest)

  function saveDraft(nextStep: 1 | 2 = step) {
    const form = formRef.current
    if (!form) return
    const groups = new Map<string, FormControl[]>()
    for (const control of form.querySelectorAll<FormControl>('input[name], select[name], textarea[name]')) {
      if (!control.name || consentFields.has(control.name) || (control instanceof HTMLInputElement && control.type === 'file')) continue
      const group = groups.get(control.name) ?? []
      group.push(control)
      groups.set(control.name, group)
    }
    const values: Record<string, string | string[] | boolean> = {}
    for (const [name, group] of groups) {
      const firstInput = group.find((control): control is HTMLInputElement => control instanceof HTMLInputElement)
      if (firstInput?.type === 'radio') {
        values[name] = group.find((control) => control instanceof HTMLInputElement && control.checked)?.value ?? ''
      } else if (firstInput?.type === 'checkbox') {
        values[name] = group.length === 1
          ? firstInput.checked
          : group.filter((control) => control instanceof HTMLInputElement && control.checked).map((control) => control.value)
      } else {
        values[name] = group[0].value.slice(0, 1000)
      }
    }
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ version: 1, step: nextStep, values }))
    } catch {
      // Storage can be unavailable in private browsing; the in-page form still works.
    }
  }

  // Restores a saved draft from sessionStorage once after hydration (it can't be read during SSR).
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const form = formRef.current
    if (!form) return
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY)
      if (!raw || raw.length > 20000) return
      const parsed: unknown = JSON.parse(raw)
      if (!parsed || typeof parsed !== 'object') return
      const draft = parsed as { version?: unknown; step?: unknown; values?: unknown }
      if (draft.version !== 1 || !draft.values || typeof draft.values !== 'object') return
      const values = draft.values as Record<string, unknown>
      const readString = (key: string, maxLength = 100) => typeof values[key] === 'string' ? (values[key] as string).slice(0, maxLength) : ''
      const savedArrangement = readString('arrangement')
      const savedRole = readString('role')
      const savedTown = readString('town')
      const savedSector = readString('sector')
      setArrangement(savedArrangement === 'temporary' || savedArrangement === 'permanent' ? savedArrangement : '')
      setRole(includes(ROLES, savedRole) ? savedRole : '')
      setTown(includes(TOWNS, savedTown) ? savedTown : '')
      setSector(includes(SECTORS, savedSector) ? savedSector : 'Hospitality')
      setDateAgreed(values.start_tba === true)
      setShiftAgreed(values.shift_tba === true)
      setDurationAgreed(values.duration_tba === true)
      setSalaryAgreed(values.salary_tba === true)
      setPatternAgreed(values.pattern_tba === true)
      setStep(draft.step === 2 ? 2 : 1)

      const groups = new Map<string, FormControl[]>()
      for (const control of form.querySelectorAll<FormControl>('input[name], select[name], textarea[name]')) {
        if (!control.name || consentFields.has(control.name) || (control instanceof HTMLInputElement && control.type === 'file')) continue
        const group = groups.get(control.name) ?? []
        group.push(control)
        groups.set(control.name, group)
      }
      for (const [name, group] of groups) {
        if (controlledFields.has(name)) continue
        const saved = values[name]
        const firstInput = group.find((control): control is HTMLInputElement => control instanceof HTMLInputElement)
        if (firstInput?.type === 'radio') {
          for (const control of group) if (control instanceof HTMLInputElement) control.checked = control.value === saved
        } else if (firstInput?.type === 'checkbox') {
          if (group.length === 1 && typeof saved === 'boolean') firstInput.checked = saved
          else if (Array.isArray(saved)) for (const control of group) if (control instanceof HTMLInputElement) control.checked = saved.includes(control.value)
        } else if (typeof saved === 'string') {
          group[0].value = saved.slice(0, 1000)
        }
      }
    } catch {
      try { sessionStorage.removeItem(DRAFT_KEY) } catch { /* Ignore unavailable storage. */ }
    }
  }, [])
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (initialRender.current) {
      initialRender.current = false
      return
    }
    // When a step change comes with errors, the error summary takes focus instead.
    if (!hasErrors) headingRef.current?.focus()
  }, [step])

  useEffect(() => {
    if (state.status !== 'success') return
    try { sessionStorage.removeItem(DRAFT_KEY) } catch { /* Ignore unavailable storage. */ }
  }, [state.status])

  function continueToContact() {
    const form = formRef.current
    if (!form || !validate(staffingNeedSchema, form)) return
    saveDraft(2)
    setStep(2)
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (step === 1) {
      continueToContact()
      return
    }
    const data = validate(staffingRequestSchema, event.currentTarget)
    if (!data) {
      // A restored draft can hold step 1 answers that are no longer valid (e.g. a past date).
      const needCheck = staffingNeedSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)))
      if (!needCheck.success && needCheck.error.issues.some((issue) => STAFFING_NEED_FIELDS.includes(String(issue.path[0])))) setStep(1)
      return
    }
    setSentRequest(data)
    void submit(data)
  }

  function back() {
    clear()
    saveDraft(1)
    setStep(1)
  }

  if (state.status === 'success') {
    return (
      <div className="form-shell page-content">
        <SuccessPanel title="Staffing request sent" reference={state.result.reference}>
          <p>Thank you. We&apos;ll review your request and call or WhatsApp you to confirm the details.</p>
          {sentRequest && <StaffingSummary summary={buildStaffingSummary(sentRequest, state.result.reference)} />}
        </SuccessPanel>
      </div>
    )
  }

  const today = todayInAccra()

  return <form className="form-shell page-content" ref={formRef} noValidate onChange={() => saveDraft()} onSubmit={onSubmit}>
    <div className="form-not-live"><strong>Staffing requests aren&apos;t connected yet</strong><p>This preview keeps your draft in this browser session only. It isn&apos;t sent to AsedaWorks.</p></div>
    <ErrorSummary items={summary} summaryRef={summaryRef} />
    <section data-step="1" hidden={step !== 1} aria-labelledby="staffing-step-title">
      <div className="step-heading" aria-live="polite"><p className="index-label">Step 1 of 2</p><h2 id="staffing-step-title" ref={step === 1 ? headingRef : undefined} tabIndex={-1}>Staffing need</h2><div className="step-progress" aria-hidden="true"><span className="step-progress-active" /><span /></div></div>
      <fieldset className="form-group" {...groupProps('arrangement', 'arrangement-temporary')}><legend className="form-legend">Type of staffing</legend><FieldError fieldId="arrangement-temporary" message={errors.arrangement} /><div className="form-options">
        <label className="choice"><input id="arrangement-temporary" type="radio" name="arrangement" value="temporary" required checked={arrangement === 'temporary'} onChange={() => setArrangement('temporary')} /><span><strong>Temporary staff</strong><br />For shifts, events or short-term cover</span></label>
        <label className="choice"><input id="arrangement-permanent" type="radio" name="arrangement" value="permanent" required checked={arrangement === 'permanent'} onChange={() => setArrangement('permanent')} /><span><strong>Permanent hire</strong><br />For an ongoing role on your team</span></label>
      </div></fieldset>
      <div className="form-group">
        <div className="form-field"><label htmlFor="role">Role</label><FieldError fieldId="role" message={errors.role} /><select id="role" name="role" required value={role} onChange={(event) => setRole(event.target.value)} {...fieldProps('role', 'role')}><option value="">Choose a role</option>{ROLES.map((option) => <option key={option}>{option}</option>)}</select></div>
        <div className="form-field" hidden={!isOther(role)}><label htmlFor="role-other">Describe the role</label><FieldError fieldId="role-other" message={errors.role_other} /><input id="role-other" name="role_other" required={isOther(role)} disabled={!isOther(role)} {...fieldProps('role_other', 'role-other')} /></div>
        <div className="form-field"><label htmlFor="workers">Number of people</label><FieldError fieldId="workers" message={errors.workers} /><input id="workers" name="workers" type="number" inputMode="numeric" min="1" max="200" required {...fieldProps('workers', 'workers')} /></div>
        <div className="form-field"><label htmlFor="town">Location</label><FieldError fieldId="town" message={errors.town} /><select id="town" name="town" required value={town} onChange={(event) => setTown(event.target.value)} {...fieldProps('town', 'town')}><option value="">Choose a town</option>{TOWNS.map((option) => <option key={option}>{option}</option>)}</select></div>
        <div className="form-field" hidden={!isOther(town)}><label htmlFor="town-other">Your town</label><FieldError fieldId="town-other" message={errors.town_other} /><input id="town-other" name="town_other" required={isOther(town)} disabled={!isOther(town)} {...fieldProps('town_other', 'town-other')} /></div>
        <div className="form-field"><label htmlFor="area">Area or venue (optional)</label><FieldError fieldId="area" message={errors.area} /><input id="area" name="area" placeholder="e.g. Adweso, East Legon, or the venue name" {...fieldProps('area', 'area')} /></div>
        <div className="form-field"><label htmlFor="start-date">Start date</label><FieldError fieldId="start-date" message={errors.start_date} /><input id="start-date" name="start_date" type="date" min={today} required={!dateAgreed} disabled={dateAgreed} {...fieldProps('start_date', 'start-date')} /><label className="choice"><input type="checkbox" name="start_tba" checked={dateAgreed} onChange={(event) => { const agreed = event.target.checked; setDateAgreed(agreed); if (agreed && formRef.current) formRef.current.querySelector<HTMLInputElement>('#start-date')!.value = '' }} />To be agreed</label></div>
      </div>
      <fieldset className="form-group" hidden={arrangement !== 'temporary'} disabled={arrangement !== 'temporary'}><legend className="form-legend">Temporary staff</legend>
        <div className="form-field"><span className="form-legend">Shift times</span><FieldError fieldId="shift-start" message={errors.shift_start} /><FieldError fieldId="shift-end" message={errors.shift_end} /><div className="form-two-columns"><label className="form-field" htmlFor="shift-start">Starts<input id="shift-start" name="shift_start" type="time" required={!shiftAgreed} disabled={shiftAgreed} {...fieldProps('shift_start', 'shift-start')} /></label><label className="form-field" htmlFor="shift-end">Ends<input id="shift-end" name="shift_end" type="time" required={!shiftAgreed} disabled={shiftAgreed} {...fieldProps('shift_end', 'shift-end')} /></label></div><label className="choice"><input type="checkbox" name="shift_tba" checked={shiftAgreed} onChange={(event) => { const agreed = event.target.checked; setShiftAgreed(agreed); if (agreed && formRef.current) { formRef.current.querySelector<HTMLInputElement>('#shift-start')!.value = ''; formRef.current.querySelector<HTMLInputElement>('#shift-end')!.value = '' } }} />To be agreed</label></div>
        <div className="form-field"><label htmlFor="duration">How long do you need them?</label><FieldError fieldId="duration" message={errors.duration} /><div className="form-two-columns"><input id="duration" name="duration" type="number" inputMode="numeric" min="1" required={!durationAgreed} disabled={durationAgreed} {...fieldProps('duration', 'duration')} /><select aria-label="Duration unit" name="duration_unit" defaultValue="shifts" disabled={durationAgreed}>{DURATION_UNITS.map((unit) => <option key={unit}>{unit}</option>)}</select></div><label className="choice"><input type="checkbox" name="duration_tba" checked={durationAgreed} onChange={(event) => { const agreed = event.target.checked; setDurationAgreed(agreed); if (agreed && formRef.current) formRef.current.querySelector<HTMLInputElement>('#duration')!.value = '' }} />To be agreed</label></div>
        <div className="form-field"><label htmlFor="pay">Pay offered per shift (optional)</label><FieldError fieldId="pay" message={errors.pay_rate} /><div className="form-prefix"><span>GHS</span><input id="pay" name="pay_rate" type="number" inputMode="decimal" min="0" step="0.01" {...fieldProps('pay_rate', 'pay')} /></div></div>
      </fieldset>
      <fieldset className="form-group" hidden={arrangement !== 'permanent'} disabled={arrangement !== 'permanent'}><legend className="form-legend">Permanent hire</legend>
        <div className="form-field"><span className="form-legend">Salary range per month</span><FieldError fieldId="salary-from" message={errors.salary_from} /><FieldError fieldId="salary-to" message={errors.salary_to} /><div className="form-two-columns"><label className="form-field" htmlFor="salary-from">From (GHS)<input id="salary-from" name="salary_from" type="number" inputMode="numeric" min="0" required={!salaryAgreed} disabled={salaryAgreed} {...fieldProps('salary_from', 'salary-from')} /></label><label className="form-field" htmlFor="salary-to">To (GHS)<input id="salary-to" name="salary_to" type="number" inputMode="numeric" min="0" required={!salaryAgreed} disabled={salaryAgreed} {...fieldProps('salary_to', 'salary-to')} /></label></div><label className="choice"><input type="checkbox" name="salary_tba" checked={salaryAgreed} onChange={(event) => { const agreed = event.target.checked; setSalaryAgreed(agreed); if (agreed && formRef.current) { formRef.current.querySelector<HTMLInputElement>('#salary-from')!.value = ''; formRef.current.querySelector<HTMLInputElement>('#salary-to')!.value = '' } }} />To be agreed</label></div>
        <div className="form-field"><label htmlFor="pattern">Working pattern</label><FieldError fieldId="pattern" message={errors.pattern} /><input id="pattern" name="pattern" placeholder="e.g. 6 days a week, rotating shifts" required={!patternAgreed} disabled={patternAgreed} {...fieldProps('pattern', 'pattern')} /><label className="choice"><input type="checkbox" name="pattern_tba" checked={patternAgreed} onChange={(event) => { const agreed = event.target.checked; setPatternAgreed(agreed); if (agreed && formRef.current) formRef.current.querySelector<HTMLInputElement>('#pattern')!.value = '' }} />To be agreed</label></div>
      </fieldset>
      <button className="btn btn-primary" type="button" onClick={continueToContact}>Continue to contact details <span aria-hidden="true">→</span></button>
    </section>
    <section data-step="2" hidden={step !== 2} aria-labelledby="contact-step-title">
      <div className="step-heading" aria-live="polite"><p className="index-label">Step 2 of 2</p><h2 id="contact-step-title" ref={step === 2 ? headingRef : undefined} tabIndex={-1}>Your contact details</h2><div className="step-progress" aria-hidden="true"><span className="step-progress-active" /><span className="step-progress-active" /></div></div>
      <fieldset className="form-group" disabled={step !== 2}><legend className="form-legend">Contact</legend>
        <div className="form-field"><label htmlFor="company">Business name</label><FieldError fieldId="company" message={errors.company} /><input id="company" name="company" autoComplete="organization" required {...fieldProps('company', 'company')} /></div>
        <div className="form-field"><label htmlFor="contact-name">Your name</label><FieldError fieldId="contact-name" message={errors.contact_name} /><input id="contact-name" name="contact_name" autoComplete="name" required {...fieldProps('contact_name', 'contact-name')} /></div>
        <div className="form-field"><label htmlFor="phone">Mobile number</label><FieldError fieldId="phone" message={errors.phone} /><input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="024 123 4567" maxLength={20} required {...fieldProps('phone', 'phone', 'phone-help')} /><p id="phone-help" className="form-help">We&apos;ll call or WhatsApp you to confirm details.</p></div>
        <div className="form-field"><label htmlFor="email">Email (optional)</label><FieldError fieldId="email" message={errors.email} /><input id="email" name="email" type="email" autoComplete="email" {...fieldProps('email', 'email')} /></div>
        <div className="form-field"><label htmlFor="sector">Sector</label><select id="sector" name="sector" value={sector} onChange={(event) => setSector(event.target.value)}>{SECTORS.map((option) => <option key={option}>{option}</option>)}</select></div>
        <div className="form-field" hidden={sector !== OTHER}><label htmlFor="sector-other">Which sector?</label><FieldError fieldId="sector-other" message={errors.sector_other} /><input id="sector-other" name="sector_other" required={isOther(sector)} disabled={!isOther(sector)} {...fieldProps('sector_other', 'sector-other')} /></div>
        <div className="form-field"><label htmlFor="notes">Anything else we should know? (optional)</label><FieldError fieldId="notes" message={errors.notes} /><textarea id="notes" name="notes" maxLength={1000} placeholder="Uniform, experience level, languages, transport or meals provided." {...fieldProps('notes', 'notes')} /></div>
      </fieldset>
      <p>We&apos;ll use these details only to respond to this request. <Link href="/privacy">Privacy notice</Link></p>
      <div className="action-row"><button className="btn btn-secondary" type="button" onClick={back}>← Back</button><button className="btn btn-primary" type="submit" disabled={isSubmitting} aria-describedby="staffing-form-note staffing-status">Send staffing request</button></div>
      <SubmissionStatus state={state} id="staffing-status" />
      <p id="staffing-form-note" className="form-help">This preview keeps your draft in this browser session only. It isn&apos;t sent to AsedaWorks.</p>
    </section>
  </form>
}
