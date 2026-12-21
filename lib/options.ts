/**
 * Single source for every option list used in forms, filters and vacancy data.
 *
 * "Other" rule: lists that allow a free-text answer end with OTHER. Render the
 * list as-is; when OTHER is chosen, show a required text field for the detail.
 * Use `isOther()` and `withoutOther()` instead of comparing strings by hand.
 */
export const OTHER = 'Other' as const

export const TOWNS = ['Koforidua', 'Accra', 'Tema', 'Kasoa', 'Nsawam', 'Aburi', 'Nkawkaw', 'Kumasi', 'Cape Coast', 'Takoradi', 'Ho', 'Tamale', OTHER] as const
export type Town = (typeof TOWNS)[number]

export const ROLES = ['Waiter / Waitress', 'Bartender', 'Barista', 'Cook', 'Chef', 'Kitchen assistant', 'Steward / Dishwasher', 'Housekeeper / Room attendant', 'Front desk / Receptionist', 'Cleaner', 'Event staff', 'Cashier', OTHER] as const
export type Role = (typeof ROLES)[number]

export const WORK_TYPES = [
  { value: 'temporary', label: 'Temporary shifts' },
  { value: 'permanent', label: 'Permanent role' },
  { value: 'either', label: 'Either' },
] as const
export type WorkTypePreference = (typeof WORK_TYPES)[number]['value']
/** Work types a vacancy or staffing request can have ("either" is a candidate preference only). */
export const VACANCY_WORK_TYPES = ['temporary', 'permanent'] as const
export type WorkType = (typeof VACANCY_WORK_TYPES)[number]
export const WORK_TYPE_VALUES = WORK_TYPES.map((option) => option.value) as [WorkTypePreference, ...WorkTypePreference[]]

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const
export type Day = (typeof DAYS)[number]

export const SHIFTS = ['Morning', 'Afternoon', 'Evening', 'Night'] as const
export type Shift = (typeof SHIFTS)[number]

export const DURATION_UNITS = ['shifts', 'days', 'weeks'] as const
export type DurationUnit = (typeof DURATION_UNITS)[number]

export const SECTORS = ['Hospitality', OTHER] as const
export type Sector = (typeof SECTORS)[number]

export const ENQUIRY_TOPICS = ['General question', 'Staff for another sector', 'Partnership', 'Media'] as const
export type EnquiryTopic = (typeof ENQUIRY_TOPICS)[number]

export function isOther(value: string | null | undefined): boolean {
  return value === OTHER
}

export function withoutOther<T extends string>(options: readonly T[]): Exclude<T, typeof OTHER>[] {
  return options.filter((option): option is Exclude<T, typeof OTHER> => option !== OTHER)
}
