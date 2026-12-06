/**
 * 날짜는 시간대 문제를 피하려고 "YYYY-MM-DD" 문자열로 다룬다.
 * 계산은 UTC 기준 Date로 해서 서머타임·시간대와 상관없이 하루 단위로 정확히 움직인다.
 */

const pad = (n: number) => String(n).padStart(2, '0')

function toUTC(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d))
}

function fromUTC(d: Date) {
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`
}

/** 로컬 시간 기준 오늘 ("YYYY-MM-DD") */
export function todayISO(now = new Date()) {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function addDays(date: string, days: number) {
  const d = toUTC(date)
  d.setUTCDate(d.getUTCDate() + days)
  return fromUTC(d)
}

/** 달을 더한다. 대상 달에 같은 날이 없으면 말일로 맞춘다 (1월 31일 + 1달 → 2월 28일). */
export function addMonths(date: string, months: number) {
  const d = toUTC(date)
  const day = d.getUTCDate()
  d.setUTCDate(1)
  d.setUTCMonth(d.getUTCMonth() + months)
  d.setUTCDate(Math.min(day, daysInMonth(fromUTC(d))))
  return fromUTC(d)
}

export function daysInMonth(date: string) {
  const d = toUTC(date)
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate()
}

/** 요일 (0 = 일요일) */
export function weekday(date: string) {
  return toUTC(date).getUTCDay()
}

/** 그 달의 1일 */
export function startOfMonth(date: string) {
  return `${date.slice(0, 7)}-01`
}

export const isSameMonth = (a: string, b: string) => a.slice(0, 7) === b.slice(0, 7)

/** 문자열 비교로 날짜 순서를 판단한다 ("YYYY-MM-DD"는 사전순 = 날짜순). */
export const compareDates = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0)

const fullFormat = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'full', timeZone: 'UTC' })
const monthFormat = new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', timeZone: 'UTC' })

/** "2026년 12월 6일 일요일" */
export const formatDateFull = (date: string) => fullFormat.format(toUTC(date))

/** "2026년 12월" */
export const formatMonth = (date: string) => monthFormat.format(toUTC(date))

/** "2026. 12. 6." 짧은 표기 */
export function formatDateShort(date: string) {
  const [y, m, d] = date.split('-').map(Number)
  return `${y}. ${m}. ${d}.`
}
