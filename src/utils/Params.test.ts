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
  level: { min: '3', max: '' },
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

  test('boolean は大文字小文字を区別せず、true / false 以外はデフォルト値', () => {
    const res = parseParams('?batch=FALSE&open=True&final=yes&prelim1')
    expect(res?.taskType.batch).toBe(false)
    expect(res?.contestType.open).toBe(true)
    expect(res?.contestType.final).toBe(DEFAULT_PARAMS.contestType.final)
    expect(res?.contestType.prelim1).toBe(DEFAULT_PARAMS.contestType.prelim1)
  })

  test('+ と %20 は空白として、%XX はデコードして読む', () => {
    expect(parseParams('?atcoder_id=a+b&aoj_id=c%20d%26e')?.myAccount).toEqual({
      atcoder: 'a b',
      aoj: 'c d&e',
    })
  })

  test('同じキーが複数あれば最初の値を使う', () => {
    expect(parseParams('?atcoder_id=alice&atcoder_id=bob')?.myAccount).toEqual({
      atcoder: 'alice',
      aoj: '',
    })
  })

  test('難易度の範囲を解釈する', () => {
    expect(parseParams('?minLevel=3&maxLevel=10')?.level).toEqual({
      min: '3',
      max: '10',
    })
    expect(parseParams('?maxLevel=12')?.level).toEqual({ min: '', max: '12' })
  })

  test('難易度が 1〜12 の整数でなければ指定なし', () => {
    expect(parseParams('?minLevel=0&maxLevel=13')?.level).toEqual({
      min: '',
      max: '',
    })
    expect(parseParams('?minLevel=abc&maxLevel=3.5')?.level).toEqual({
      min: '',
      max: '',
    })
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

  test('キーを辞書順に並べる(既存の URL と同じ形式)', () => {
    expect(createParams(DEFAULT_PARAMS)).toBe(
      'batch=true&begin=2007&communication=true&end=latest&final=true&hideACTask=false&hideLevel=false&hideNotExistTask=false&joig=true&joigSpring=true&open=false&outputOnly=false&prelim1=true&prelim2=true&springCamp=true',
    )
  })

  test('難易度は指定したものだけクエリに含める', () => {
    const query = createParams(params)
    expect(query).toContain('minLevel=3')
    expect(query).not.toContain('maxLevel')
  })

  test('記号を含む ID をエンコードし、parseParams で元に戻せる', () => {
    const withSymbols = {
      ...params,
      myAccount: { atcoder: 'a&b=c', aoj: '日本語 ?#' },
    }
    const query = createParams(withSymbols)
    expect(query).toContain('atcoder_id=a%26b%3Dc')
    expect(parseParams(query)).toEqual(withSymbols)
  })

  test('parseParams で元に戻せる', () => {
    expect(parseParams(createParams(params))).toEqual(params)
    expect(parseParams(createParams(DEFAULT_PARAMS))).toEqual(DEFAULT_PARAMS)
  })

  test('引数なしなら空文字', () => {
    expect(createParams()).toBe('')
  })
})
