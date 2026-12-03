import { describe, expect, test, vi } from 'vitest'
import { findTask, rawTasks, tasks } from '../test/fixtures'
import { jsonResponse, mockFetch } from '../test/mockFetch'
import type { TaskFilter } from '../types'
import { applyFilter, getTaskList, toTask } from './TaskData'

const ids = (filter: TaskFilter) =>
  applyFilter(tasks, filter).map((task) => task.id)

const allContestTypes = {
  prelim1: true,
  prelim2: true,
  final: true,
  springCamp: true,
  joig: true,
  joigSpring: true,
  open: true,
}

describe('toTask', () => {
  test('tasks.json の要素を変換する', () => {
    expect(toTask(rawTasks[0])).toEqual({
      level: 1,
      name: 'カードゲーム',
      id: '072101',
      atcoder: {
        contest: 'joi2007yo',
        id: 'joi2007yo_a',
        ids: undefined,
        perfect_score: 100,
      },
      aoj: { source: 'JOI', classification: 'Prelim', id: '0500' },
      source: '07予選1',
      type: 'Batch',
      judge: true,
    })
  })

  test('atcoder_ids があれば先頭を id にし、満点を読み取る', () => {
    const task = findTask('084403')
    expect(task.atcoder.id).toBe('joisc2008_packing1')
    expect(task.atcoder.ids).toEqual([
      'joisc2008_packing1',
      'joisc2008_packing2',
    ])
    expect(task.atcoder.perfect_score).toBe(50)
    expect(task.aoj).toEqual({
      source: 'JOI',
      classification: 'Final',
      id: undefined,
    })
  })

  test('AtCoder にも AOJ にも無い問題は judge が false', () => {
    expect(findTask('093102').judge).toBe(false)
    expect(findTask('134901').judge).toBe(true) // AOJ のみ
  })
})

describe('getTaskList', () => {
  test('tasks.json を取得して変換する', async () => {
    const fetchMock = mockFetch(() => jsonResponse(rawTasks))

    await expect(getTaskList()).resolves.toEqual(tasks)
    expect(fetchMock).toHaveBeenCalledWith('/data/tasks.json', {
      signal: expect.any(AbortSignal),
    })
  })

  test('通信に失敗したら null', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('network'))
    vi.spyOn(console, 'error').mockImplementation(() => {})

    await expect(getTaskList()).resolves.toBeNull()
  })

  test('エラーレスポンスなら null', async () => {
    mockFetch(() => new Response('not found', { status: 404 }))
    vi.spyOn(console, 'error').mockImplementation(() => {})

    await expect(getTaskList()).resolves.toBeNull()
  })
})

describe('applyFilter', () => {
  test('条件が無ければすべて返す', () => {
    expect(ids({})).toHaveLength(tasks.length)
  })

  test('問題タイプで絞り込む', () => {
    expect(
      ids({
        taskType: { batch: false, communication: true, outputOnly: true },
      }),
    ).toEqual(['083103', '084403'])
    expect(
      ids({
        taskType: { batch: true, communication: false, outputOnly: false },
      }),
    ).not.toContain('083103')
  })

  test.each([
    ['prelim1', ['211101']],
    ['prelim2', ['072101']],
    ['final', ['083103', '093102']],
    ['springCamp', ['084403', '244203']],
    ['open', ['134901']],
    ['joig', ['215103']],
    ['joigSpring', ['245102']],
  ] as const)('大会タイプ %s を外すと %j が除かれる', (key, excluded) => {
    const result = ids({ contestType: { ...allContestTypes, [key]: false } })
    expect(
      tasks.map((task) => task.id).filter((id) => !result.includes(id)),
    ).toEqual(excluded)
  })

  test('年度で絞り込む', () => {
    expect(ids({ year: { begin: '2008', end: '2013' } })).toEqual([
      '083103',
      '084403',
      '093102',
      '134901',
    ])
  })

  test('終了年度が latest なら上限なし', () => {
    expect(ids({ year: { begin: '2021', end: 'latest' } })).toEqual([
      '211101',
      '215103',
      '245102',
      '244203',
    ])
  })

  test('Judge が存在しない問題を隠す', () => {
    const hideFilter = {
      hideACTask: false,
      hideNotExistTask: true,
      hideLevel: false,
    }
    expect(ids({ hideFilter })).not.toContain('093102')
    expect(ids({ hideFilter })).toHaveLength(tasks.length - 1)
  })

  test('難易度が指定なしなら難易度未設定(?)の問題も含めてすべて返す', () => {
    expect(ids({ level: { min: '', max: '' } })).toHaveLength(tasks.length)
  })

  test('難易度の下限で絞り込み、難易度未設定(?)の問題は除く', () => {
    expect(ids({ level: { min: '8', max: '' } })).toEqual([
      '211101',
      '245102',
      '134901',
      '244203',
    ])
  })

  test('難易度の上限で絞り込み、難易度未設定(?)の問題は除く', () => {
    expect(ids({ level: { min: '', max: '3' } })).toEqual([
      '072101',
      '093102',
      '215103',
    ])
  })

  test('難易度の上限と下限で絞り込む(境界を含む)', () => {
    expect(ids({ level: { min: '3', max: '8' } })).toEqual([
      '083103',
      '093102',
      '245102',
    ])
  })
})
