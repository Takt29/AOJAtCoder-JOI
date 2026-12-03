import { describe, expect, test } from 'vitest'
import { formatDate, formatDateTime, getSelectableYears } from './Date'

describe('formatDate', () => {
  test('YYYY/MM/DD 形式でゼロ埋めする', () => {
    expect(formatDate(new Date(2024, 0, 5, 9, 3).getTime())).toBe('2024/01/05')
  })

  test('未指定なら空文字', () => {
    expect(formatDate(undefined)).toBe('')
    expect(formatDate(0)).toBe('')
  })
})

describe('formatDateTime', () => {
  test('YYYY/MM/DD hh:mm 形式でゼロ埋めする', () => {
    expect(formatDateTime(new Date(2024, 11, 25, 9, 3).getTime())).toBe(
      '2024/12/25 09:03',
    )
  })

  test('未指定なら空文字', () => {
    expect(formatDateTime(null)).toBe('')
  })
})

describe('getSelectableYears', () => {
  test('8月までは今年まで', () => {
    const years = getSelectableYears(new Date(2025, 7, 31))
    expect(years[0]).toBe(2006)
    expect(years.at(-1)).toBe(2025)
    expect(years).toHaveLength(2025 - 2006 + 1)
  })

  test('9月からは翌年も含む', () => {
    expect(getSelectableYears(new Date(2025, 8, 1)).at(-1)).toBe(2026)
  })
})
