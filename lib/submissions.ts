import type { Application } from '@/lib/schemas/application'
import type { Enquiry } from '@/lib/schemas/enquiry'
import type { Registration } from '@/lib/schemas/registration'
import type { StaffingRequest } from '@/lib/schemas/staffing-request'

export type SubmitFailureReason = 'not_connected' | 'network' | 'invalid' | 'rate_limited' | 'server'
export type SubmitSuccess = { ok: true; reference: string }
export type SubmitResult = SubmitSuccess | { ok: false; reason: SubmitFailureReason }
export type SubmitOptions = { idempotencyKey: string }

/**
 * Stubs until the backend exists. Each one will become a request that sends the
 * payload with an `Idempotency-Key` header and returns the stored reference.
 */
async function notConnected(): Promise<SubmitResult> {
  return { ok: false, reason: 'not_connected' }
}

export function submitApplication(_payload: Application & { vacancySlug: string; cv?: File }, _options: SubmitOptions) {
  return notConnected()
}

export function submitRegistration(_payload: Registration & { cv?: File }, _options: SubmitOptions) {
  return notConnected()
}

export function submitStaffingRequest(_payload: StaffingRequest, _options: SubmitOptions) {
  return notConnected()
}

export function submitEnquiry(_payload: Enquiry, _options: SubmitOptions) {
  return notConnected()
}
