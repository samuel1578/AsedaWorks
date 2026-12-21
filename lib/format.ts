export const TIME_ZONE = 'Africa/Accra'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const numberFormat = new Intl.NumberFormat('en-GH', { maximumFractionDigits: 2 })
const isoPartsFormat = new Intl.DateTimeFormat('en-CA', { timeZone: TIME_ZONE, year: 'numeric', month: '2-digit', day: '2-digit' })
const timePartsFormat = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })

/** Today's date in Accra as YYYY-MM-DD. */
export function todayInAccra(now: Date = new Date()): string {
  return isoPartsFormat.format(now)
}

/** Reads a YYYY-MM-DD string (or a Date, in Accra time) into year, month (1–12) and day. */
function dateParts(value: string | Date): { year: number; month: number; day: number } | null {
  const iso = typeof value === 'string' ? value.slice(0, 10) : isoPartsFormat.format(value)
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return null
  const [year, month, day] = match.slice(1).map(Number)
  if (month < 1 || month > 12 || day < 1 || day > 31) return null
  return { year, month, day }
}

/** "GHS 1,200" or "GHS 120.50". */
export function formatGhs(amount: number): string {
  return `GHS ${numberFormat.format(amount)}`
}

/** "GHS 2,500–3,200". */
export function formatGhsRange(min: number, max: number): string {
  return `${formatGhs(min)}–${numberFormat.format(max)}`
}

/** "21 Dec 2026". Returns "" for an unreadable value. */
export function formatDate(value: string | Date): string {
  const parts = dateParts(value)
  return parts ? `${parts.day} ${MONTHS[parts.month - 1]} ${parts.year}` : ''
}

/** "21/12/2026". Returns "" for an unreadable value. */
export function formatDateNumeric(value: string | Date): string {
  const parts = dateParts(value)
  if (!parts) return ''
  return `${String(parts.day).padStart(2, '0')}/${String(parts.month).padStart(2, '0')}/${parts.year}`
}

/** 24-hour "16:00" from "16:00", "16:00:00" or a Date (Accra time). Returns "" for an unreadable value. */
export function formatTime(value: string | Date): string {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? '' : timePartsFormat.format(value)
  const match = /^(\d{1,2}):(\d{2})/.exec(value.trim())
  if (!match) return ''
  const hours = Number(match[1])
  const minutes = Number(match[2])
  if (hours > 23 || minutes > 59) return ''
  return `${String(hours).padStart(2, '0')}:${match[2]}`
}

/**
 * Normalises a Ghana number written as 0XX XXX XXXX, 233XX…, +233XX… or +233 0XX…
 * to E.164 (+233XXXXXXXXX). Returns null if it isn't a valid Ghana number.
 */
export function normaliseGhanaPhone(input: string): string | null {
  const compact = input.trim().replace(/[\s().-]/g, '')
  const match = /^(?:0|\+?2330?|002330?)([1-9]\d{8})$/.exec(compact)
  return match ? `+233${match[1]}` : null
}

/** "024 123 4567" from an E.164 or local Ghana number. Returns the input unchanged if it can't be read. */
export function displayGhanaPhone(value: string): string {
  const e164 = normaliseGhanaPhone(value)
  if (!e164) return value
  const digits = e164.slice(4)
  return `0${digits.slice(0, 2)} ${digits.slice(2, 5)} ${digits.slice(5)}`
}
