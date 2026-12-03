import { describe, expect, test, vi } from 'vitest'
import { contests, rawContests, submission } from '../test/fixtures'
import { jsonResponse, mockFetch } from '../test/mockFetch'
import type { ContestTypeFilter } from '../types'
import { applyFilter, getContestList, toContest } from './ContestData'

const NOW = new Date('2025-01-01T00:00:00+09:00').getTime()

const allContestTypes: ContestTypeFilter = {
  prelim1: true,
  prelim2: true,
  final: true,
  springCamp: true,
  joig: true,
  joigSpring: true,
  open: true,
}

const names = (
  timestamp: number,
  tableContestType: ContestTypeFilter = allContestTypes,
) =>
  applyFilter(
    contests,
    [submission({ id: '072101', timestamp })],
    { tableContestType },
    NOW,
  ).map((contest) => contest.name)

describe('toContest', () => {
  test('timestamp をミリ秒に変換する', () => {
    expect(toContest(rawContests[0])).toEqual({
      id: '0721',
      name: '07予選',
      timestamp: new Date(2006, 11, 17, 13, 0).getTime(),
    })
  })
})

describe('getContestList', () => {
  test('contests.json を取得して変換する', async () => {
    const fetchMock = mockFetch(() => jsonResponse(rawContests))

    await expect(getContestList()).resolves.toEqual(contests)
    expect(fetchMock).toHaveBeenCalledWith('/data/contests.json', {
      signal: expect.any(AbortSignal),
    })
  })

  test('取得に失敗したら null', async () => {
    mockFetch(() => new Response('error', { status: 500 }))
    vi.spyOn(console, 'error').mockImplementation(() => {})

    await expect(getContestList()).resolves.toBeNull()
  })
})

describe('applyFilter', () => {
  test('提出情報が無ければ空', () => {
    expect(applyFilter(contests, null, {}, NOW)).toEqual([])
  })

  test('提出が1つも無ければ「現在」だけ', () => {
    expect(applyFilter(contests, [], {}, NOW)).toEqual([
      { id: '9999', name: '現在', timestamp: NOW },
    ])
  })

  test('最初の提出より後のコンテストを新しい順に返す', () => {
    expect(names(new Date(2008, 2, 1).getTime())).toEqual([
      '現在',
      '24春トレ',
      '24JOIG春トレ',
      '21JOIG',
      '21一次予選1',
      '08春合宿',
    ])
  })

  test('未来のコンテストは含めない', () => {
    const result = applyFilter(
      contests,
      [submission({ id: '072101', timestamp: 1 })],
      {},
      new Date(2021, 0, 1).getTime(),
    )
    expect(result.map((contest) => contest.name)).not.toContain('24春トレ')
  })

  test.each([
    ['prelim1', '21一次予選1'],
    ['prelim2', '07予選'],
    ['final', '08本選'],
    ['springCamp', '08春合宿'],
    ['joig', '21JOIG'],
    ['joigSpring', '24JOIG春トレ'],
  ] as const)('表示対象から %s を外すと %s が除かれる', (key, excluded) => {
    const timestamp = new Date(2006, 0, 1).getTime()
    expect(names(timestamp)).toContain(excluded)
    expect(
      names(timestamp, { ...allContestTypes, [key]: false }),
    ).not.toContain(excluded)
  })

  test('JOIG春トレを外しても春トレは残る', () => {
    const result = names(new Date(2006, 0, 1).getTime(), {
      ...allContestTypes,
      joigSpring: false,
    })
    expect(result).toContain('24春トレ')
  })
})
