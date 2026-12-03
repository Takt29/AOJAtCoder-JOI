import { describe, expect, test } from 'vitest'
import { getAOJUrl, getAtCoderUrl } from './Url'

describe('getAtCoderUrl', () => {
  test('コンテストと問題 ID から URL を作る', () => {
    expect(getAtCoderUrl('joi2007yo', 'joi2007yo_a')).toBe(
      'https://atcoder.jp/contests/joi2007yo/tasks/joi2007yo_a',
    )
  })

  test('どちらかが無ければ undefined', () => {
    expect(getAtCoderUrl(undefined, 'joi2007yo_a')).toBeUndefined()
    expect(getAtCoderUrl('joi2007yo', '')).toBeUndefined()
  })
})

describe('getAOJUrl', () => {
  test('問題 ID から URL を作る', () => {
    expect(getAOJUrl('JOI', 'Prelim', '0500')).toBe(
      'https://onlinejudge.u-aizu.ac.jp/challenges/sources/JOI/Prelim/0500',
    )
  })

  test('コンテストや分類が無ければ XXX で埋める', () => {
    expect(getAOJUrl(undefined, undefined, '0500')).toBe(
      'https://onlinejudge.u-aizu.ac.jp/challenges/sources/XXX/XXX/0500',
    )
  })

  test('問題 ID が無ければ undefined', () => {
    expect(getAOJUrl('JOI', 'Final', undefined)).toBeUndefined()
  })
})
