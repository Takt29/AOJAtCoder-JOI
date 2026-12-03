import { describe, expect, test } from 'vitest'
import {
  DEFAULT_PARAMS,
  createParams,
  parseParams,
  type Params,
} from './Params'

const params: Params = {
  myAccount: { atcoder: 'alice', aoj: 'alice_aoj' },
  rivalAccount: { atcoder: 'bob', aoj: '' },
  taskType: { batch: true, communication: false, outputOnly: true },
  hideFilter: { hideACTask: true, hideNotExistTask: true, hideLevel: false },
  contestType: {
    prelim1: false,
    prelim2: true,
    final: true,
    springCamp: false,
    joig: true,
    joigSpring: false,
    open: true,
  },
  year: { begin: '2010', end: '2020' },
}

describe('parseParams', () => {
  test('クエリが空なら null', () => {
    expect(parseParams('')).toBeNull()
    expect(parseParams()).toBeNull()
    expect(parseParams('?')).toBeNull()
  })

  test('指定されていない項目はデフォルト値になる', () => {
    expect(parseParams('?atcoder_id=alice')).toEqual({
      ...DEFAULT_PARAMS,
      myAccount: { atcoder: 'alice', aoj: '' },
    })
  })

  test('boolean と年度を解釈する', () => {
    const res = parseParams('?batch=false&open=true&begin=2010&end=latest')
    expect(res?.taskType.batch).toBe(false)
    expect(res?.contestType.open).toBe(true)
    expect(res?.year).toEqual({ begin: '2010', end: 'latest' })
  })

  test('ID が "true" や数字でも文字列として扱う', () => {
    const res = parseParams('?atcoder_id=true&aoj_id=12345')
    expect(res?.myAccount).toEqual({ atcoder: 'true', aoj: '12345' })
  })

  test('hideNotExistTask を復元できる', () => {
    expect(parseParams('?hideNotExistTask=true')?.hideFilter).toEqual({
      ...DEFAULT_PARAMS.hideFilter,
      hideNotExistTask: true,
    })
  })
})

describe('createParams', () => {
  test('空のアカウントはクエリに含めない', () => {
    const query = createParams(params)
    expect(query).toContain('atcoder_id=alice')
    expect(query).toContain('rival_atcoder_id=bob')
    expect(query).not.toContain('rival_aoj_id')
  })

  test('parseParams で元に戻せる', () => {
    expect(parseParams(createParams(params))).toEqual(params)
    expect(parseParams(createParams(DEFAULT_PARAMS))).toEqual(DEFAULT_PARAMS)
  })

  test('引数なしなら空文字', () => {
    expect(createParams()).toBe('')
  })
})
