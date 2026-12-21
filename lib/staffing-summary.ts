import { displayGhanaPhone, formatDate, formatGhs, formatGhsRange, formatTime } from '@/lib/format'
import { isOther } from '@/lib/options'
import type { StaffingRequest } from '@/lib/schemas/staffing-request'

const TO_BE_AGREED = 'To be agreed'

/** Plain-text copy of a staffing request, for the employer to keep or forward (and reusable in emails). */
export function buildStaffingSummary(request: StaffingRequest, reference: string): string {
  const role = isOther(request.role) ? request.role_other ?? request.role : request.role
  const town = isOther(request.town) ? request.town_other ?? request.town : request.town
  const sector = isOther(request.sector) ? request.sector_other ?? request.sector : request.sector
  const lines: [string, string | undefined][] = [
    ['Reference', reference],
    ['Type', request.arrangement === 'temporary' ? 'Temporary staff' : 'Permanent hire'],
    ['Role', role],
    ['Number of people', String(request.workers)],
    ['Location', [town, request.area].filter(Boolean).join(', ')],
    ['Start date', request.start_tba || !request.start_date ? TO_BE_AGREED : formatDate(request.start_date)],
  ]
  if (request.arrangement === 'temporary') {
    lines.push(
      ['Shift times', request.shift_tba || !request.shift_start || !request.shift_end ? TO_BE_AGREED : `${formatTime(request.shift_start)}–${formatTime(request.shift_end)}`],
      ['Duration', request.duration_tba || request.duration === undefined ? TO_BE_AGREED : `${request.duration} ${request.duration_unit}`],
      ['Pay per shift', request.pay_rate === undefined ? undefined : formatGhs(request.pay_rate)],
    )
  } else {
    lines.push(
      ['Salary per month', request.salary_tba || request.salary_from === undefined || request.salary_to === undefined ? TO_BE_AGREED : formatGhsRange(request.salary_from, request.salary_to)],
      ['Working pattern', request.pattern_tba || !request.pattern ? TO_BE_AGREED : request.pattern],
    )
  }
  lines.push(
    ['Business', request.company],
    ['Contact', request.contact_name],
    ['Mobile', displayGhanaPhone(request.phone)],
    ['Email', request.email],
    ['Sector', sector],
    ['Notes', request.notes],
  )
  return ['AsedaWorks staffing request', '', ...lines.filter((line): line is [string, string] => Boolean(line[1])).map(([label, value]) => `${label}: ${value}`)].join('\n')
}
