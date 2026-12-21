import { formatGhs, formatGhsRange, todayInAccra } from '@/lib/format'
import type { WorkType } from '@/lib/options'

export type { WorkType }
export type VacancyStatus = 'draft' | 'published' | 'closed'

export type VacancyPay =
  | { amountGhs: number; unit: string }
  | { minGhs: number; maxGhs: number; unit: string }
  | null

export type VacancyData = {
  id: string
  reference: string
  title: string
  town: string
  area: string | null
  workType: WorkType
  pay: VacancyPay
  shiftPattern: string | null
  startDate: string | null
  closingDate: string | null
  status: VacancyStatus
  isMock: true
  duties: string[]
  requirements: string[]
}

export type Vacancy = { slug: string; data: VacancyData }

const mockVacancies: Vacancy[] = [
  {
    slug: 'mock-waiter-koforidua',
    data: {
      id: 'mock-1', reference: 'AW-V-0001', title: 'Waiter / Waitress', town: 'Koforidua', area: 'Adweso',
      workType: 'temporary', pay: { amountGhs: 120, unit: 'per shift' }, shiftPattern: 'Fri–Sun, 16:00–23:00',
      startDate: '2027-01-10', closingDate: '2027-01-05', status: 'published', isMock: true,
      duties: ['Take orders and serve food and drinks', 'Set and clear tables', 'Handle payments with the cashier'],
      requirements: ["At least 6 months' restaurant or hotel experience", 'Clear spoken English; Twi is helpful', 'Available all three days'],
    },
  },
  {
    slug: 'mock-cook-accra',
    data: {
      id: 'mock-2', reference: 'AW-V-0002', title: 'Cook', town: 'Accra', area: 'East Legon',
      workType: 'permanent', pay: { minGhs: 2500, maxGhs: 3200, unit: 'per month' },
      shiftPattern: '6 days a week, rotating shifts', startDate: null, closingDate: null, status: 'published', isMock: true,
      duties: ['Prepare local and continental dishes', 'Keep the kitchen clean and food stored safely'],
      requirements: ["2 years' kitchen experience", "Food handler's certificate"],
    },
  },
  {
    slug: 'mock-event-staff-accra',
    data: {
      id: 'mock-3', reference: 'AW-V-0003', title: 'Event staff', town: 'Accra', area: null,
      workType: 'temporary', pay: null, shiftPattern: 'Single event, 12:00–22:00',
      startDate: '2027-01-17', closingDate: '2027-01-12', status: 'published', isMock: true,
      duties: ['Guest welcome and seating', 'Serving at a buffet'], requirements: ['Previous event experience preferred'],
    },
  },
  {
    slug: 'mock-kitchen-assistant-tema-expired',
    data: {
      id: 'mock-5', reference: 'AW-V-0005', title: 'Kitchen assistant', town: 'Tema', area: 'Community 1',
      workType: 'temporary', pay: { amountGhs: 100, unit: 'per shift' }, shiftPattern: 'Mon–Fri, 07:00–15:00',
      startDate: '2026-12-14', closingDate: '2026-12-10', status: 'published', isMock: true,
      duties: ['Prepare vegetables and basic ingredients', 'Wash up and keep stations clean'], requirements: ['Kitchen experience helpful but not essential'],
    },
  },
  {
    slug: 'mock-receptionist-koforidua-closed',
    data: {
      id: 'mock-4', reference: 'AW-V-0004', title: 'Front desk / Receptionist', town: 'Koforidua', area: null,
      workType: 'permanent', pay: { minGhs: 1800, maxGhs: 2200, unit: 'per month' },
      shiftPattern: 'Day and night rota', startDate: null, closingDate: '2026-12-01', status: 'closed', isMock: true,
      duties: ['Check guests in and out', 'Answer calls and bookings'], requirements: ['Hotel front desk experience'],
    },
  },
]

export function formatWorkType(workType: WorkType) {
  return workType === 'temporary' ? 'Temporary' : 'Permanent'
}

export function formatPay(pay: VacancyPay) {
  if (!pay) return null
  if ('amountGhs' in pay) return `${formatGhs(pay.amountGhs)} ${pay.unit}`
  return `${formatGhsRange(pay.minGhs, pay.maxGhs)} ${pay.unit}`
}

/** Open = published and not past its closing date (closing day itself counts, in Accra time). */
export function isVacancyOpen(vacancy: Vacancy | VacancyData, today: string = todayInAccra()): boolean {
  const data = 'data' in vacancy ? vacancy.data : vacancy
  return data.status === 'published' && (data.closingDate === null || data.closingDate >= today)
}

export async function getOpenVacancies() {
  if (process.env.NODE_ENV === 'production') return []
  const today = todayInAccra()
  return mockVacancies
    .filter((vacancy) => isVacancyOpen(vacancy, today))
    .sort((a, b) => b.data.reference.localeCompare(a.data.reference))
}

/** Any non-draft vacancy, open or closed. Check `isVacancyOpen` before offering to apply. */
export async function getVacancyBySlug(slug: string) {
  if (process.env.NODE_ENV === 'production') return null
  const vacancy = mockVacancies.find((item) => item.slug === slug && item.data.status !== 'draft')
  return vacancy ?? null
}
