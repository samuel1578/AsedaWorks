'use client'

import { useState, type FormEvent } from 'react'
import Link from 'next/link'
import { CvFileInput } from '@/components/aseda/cv-file-input'
import { ErrorSummary, FieldError, SubmissionStatus } from '@/components/aseda/form-errors'
import { SuccessPanel } from '@/components/aseda/success-panel'
import { useFormErrors } from '@/hooks/use-form-errors'
import { useSubmission } from '@/hooks/use-submission'
import { todayInAccra } from '@/lib/format'
import { DAYS, isOther, ROLES, SHIFTS, TOWNS, WORK_TYPES } from '@/lib/options'
import { registrationSchema } from '@/lib/schemas/registration'
import { submitRegistration } from '@/lib/submissions'

const optionId = (group: string, index: number) => `${group}-${index}`

export function RegisterForm() {
  const [homeTown, setHomeTown] = useState('')
  const [otherRole, setOtherRole] = useState(false)
  const [otherLocation, setOtherLocation] = useState(false)
  const [startImmediately, setStartImmediately] = useState(false)
  const [experienceLength, setExperienceLength] = useState(0)
  const { errors, summary, summaryRef, validate, fieldProps, groupProps } = useFormErrors()
  const { state, submit, isSubmitting } = useSubmission(submitRegistration)

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = validate(registrationSchema, form)
    const cv = new FormData(form).get('cv')
    if (data) void submit({ ...data, cv: cv instanceof File && cv.size > 0 ? cv : undefined })
  }

  if (state.status === 'success') {
    return <div className="form-shell page-content"><SuccessPanel title="You’re registered" reference={state.result.reference}><p>Thank you. We&apos;ll call or WhatsApp you when a matching role opens.</p><Link className="btn-text" href="/find-work">See current vacancies <span aria-hidden="true">→</span></Link></SuccessPanel></div>
  }

  return (
    <form className="form-shell page-content" noValidate onSubmit={onSubmit}>
      <div className="form-not-live"><strong>Registration isn&apos;t connected yet</strong><p>This preview doesn&apos;t send or store personal information. Registration will be enabled once secure processing is configured.</p></div>
      <ErrorSummary items={summary} summaryRef={summaryRef} />
      <fieldset className="form-group"><legend className="form-legend">About you</legend>
        <div className="form-field"><label htmlFor="full-name">Full name</label><FieldError fieldId="full-name" message={errors.full_name} /><input id="full-name" name="full_name" autoComplete="name" minLength={2} maxLength={80} required {...fieldProps('full_name', 'full-name')} /></div>
        <div className="form-field"><label htmlFor="phone">Mobile number</label><FieldError fieldId="phone" message={errors.phone} /><input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="024 123 4567" maxLength={20} required {...fieldProps('phone', 'phone', 'phone-help')} /><p id="phone-help" className="form-help">We&apos;ll call or WhatsApp you on this number.</p></div>
        <div className="form-field"><label htmlFor="home-town">Town you live in</label><FieldError fieldId="home-town" message={errors.town} /><select id="home-town" name="town" required value={homeTown} onChange={(event) => setHomeTown(event.target.value)} {...fieldProps('town', 'home-town')}><option value="">Choose a town</option>{TOWNS.map((town) => <option key={town}>{town}</option>)}</select></div>
        <div className="form-field" hidden={!isOther(homeTown)}><label htmlFor="home-town-other">Your town</label><FieldError fieldId="home-town-other" message={errors.town_other} /><input id="home-town-other" name="town_other" required={isOther(homeTown)} disabled={!isOther(homeTown)} {...fieldProps('town_other', 'home-town-other')} /></div>
      </fieldset>
      <fieldset className="form-group"><legend className="form-legend">Work you want</legend>
        <fieldset className="choice-group" {...groupProps('roles', optionId('roles', 0), 'roles-help')}><legend className="form-legend">Roles you&apos;re interested in</legend><p id="roles-help" className="form-help">Choose all that apply.</p><FieldError fieldId={optionId('roles', 0)} message={errors.roles} /><div className="form-options">{ROLES.map((role, index) => isOther(role)
          ? <label className="choice" key={role}><input id={optionId('roles', index)} type="checkbox" name="roles" value={role} checked={otherRole} onChange={(event) => setOtherRole(event.target.checked)} />{role}</label>
          : <label className="choice" key={role}><input id={optionId('roles', index)} type="checkbox" name="roles" value={role} />{role}</label>)}</div></fieldset>
        <div className="form-field" hidden={!otherRole}><label htmlFor="other-role">Other role</label><FieldError fieldId="other-role" message={errors.other_role} /><input id="other-role" name="other_role" required={otherRole} disabled={!otherRole} {...fieldProps('other_role', 'other-role')} /></div>
        <fieldset className="choice-group" {...groupProps('locations', optionId('locations', 0), 'locations-help')}><legend className="form-legend">Where can you work?</legend><p id="locations-help" className="form-help">Choose all that apply.</p><FieldError fieldId={optionId('locations', 0)} message={errors.locations} /><div className="form-options">{TOWNS.map((town, index) => isOther(town)
          ? <label className="choice" key={town}><input id={optionId('locations', index)} type="checkbox" name="locations" value={town} checked={otherLocation} onChange={(event) => setOtherLocation(event.target.checked)} />{town}</label>
          : <label className="choice" key={town}><input id={optionId('locations', index)} type="checkbox" name="locations" value={town} />{town}</label>)}</div></fieldset>
        <div className="form-field" hidden={!otherLocation}><label htmlFor="other-location">Other location</label><FieldError fieldId="other-location" message={errors.other_location} /><input id="other-location" name="other_location" required={otherLocation} disabled={!otherLocation} {...fieldProps('other_location', 'other-location')} /></div>
        <fieldset className="choice-group" {...groupProps('work_type', optionId('work-type', 0))}><legend className="form-legend">Type of work</legend><FieldError fieldId={optionId('work-type', 0)} message={errors.work_type} /><div className="form-options form-options-cards">{WORK_TYPES.map((option, index) => <label className="choice choice-card" key={option.value}><input id={optionId('work-type', index)} type="radio" name="work_type" value={option.value} required />{option.label}</label>)}</div></fieldset>
      </fieldset>
      <fieldset className="form-group"><legend className="form-legend">Availability</legend>
        <fieldset className="choice-group"><legend className="form-legend">Days you can work</legend><div className="form-options">{DAYS.map((day) => <label className="choice" key={day}><input type="checkbox" name="days" value={day} />{day}</label>)}</div></fieldset>
        <fieldset className="choice-group"><legend className="form-legend">Shifts you can work</legend><div className="form-options">{SHIFTS.map((shift) => <label className="choice" key={shift}><input type="checkbox" name="shifts" value={shift} />{shift}</label>)}</div></fieldset>
        <div className="form-field"><label htmlFor="start">Earliest start date</label><FieldError fieldId="start" message={errors.start} /><input id="start" name="start" type="date" min={todayInAccra()} disabled={startImmediately} {...fieldProps('start', 'start')} /><label className="choice"><input type="checkbox" name="immediate" checked={startImmediately} onChange={(event) => setStartImmediately(event.target.checked)} />I can start immediately</label></div>
      </fieldset>
      <fieldset className="form-group"><legend className="form-legend">Experience (optional)</legend>
        <div className="form-field"><label htmlFor="experience">Experience (optional)</label><FieldError fieldId="experience" message={errors.experience} /><textarea id="experience" name="experience" maxLength={1000} onChange={(event) => setExperienceLength(event.target.value.length)} {...fieldProps('experience', 'experience', 'experience-count', 'experience-help')} /><output id="experience-count" className="form-count" htmlFor="experience" aria-live="off">{experienceLength} / 1,000</output><p id="experience-help" className="form-help">Any work you&apos;ve done that relates to these roles.</p></div>
        <CvFileInput id="registration-cv" />
      </fieldset>
      <div className="consent-choice"><FieldError fieldId="registration-consent" message={errors.consent} /><label htmlFor="registration-consent"><input id="registration-consent" name="consent" type="checkbox" required {...fieldProps('consent', 'registration-consent')} />I agree that AsedaWorks may keep these details and contact me about suitable work.</label><Link href="/privacy">How we use your information</Link></div>
      <div className="section-action"><button className="btn btn-primary" type="submit" disabled={isSubmitting} aria-describedby="register-form-note register-status">Register</button><p id="register-form-note" className="form-help">This preview doesn&apos;t send or store your registration.</p></div>
      <SubmissionStatus state={state} id="register-status" />
    </form>
  )
}
