import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { jsonResponse, mockFetch, requestedUrls } from '../test/mockFetch'
import type { AtCoderSubmission } from '../types'
import {
  fetchAllAtCoderSubmissions,
  fetchAllAtCoderSubmissionsUsingCache,
  getAtCoderSubmissionsFromCache,
  saveAtCoderSubmissionsToCache,
} from './AtCoderSubmissions'

const submission = (
  id: number,
  epoch_second: number,
  point = 100,
): AtCoderSubmission => ({
  id,
  epoch_second,
  problem_id: `problem_${id}`,
  contest_id: 'contest',
  user_id: 'alice',
  language: 'C++',
  point,
  length: 100,
  result: 'AC',
  execution_time: 10,
})

/** API のページを順に返すモック */
const mockPages = (...pages: AtCoderSubmission[][]) => {
  const remaining = [...pages]
  return mockFetch(() => jsonResponse(remaining.shift() ?? []))
}

const requestParams = (fetchMock: ReturnType<typeof mockPages>) =>
  requestedUrls(fetchMock).map((url) => url.searchParams)

const fromSeconds = (fetchMock: ReturnType<typeof mockPages>) =>
  requestParams(fetchMock).map((params) => Number(params.get('from_second')))

/** フェイクタイマーにする前の setTimeout (IndexedDB の処理を進めるのに使う) */
const realSetTimeout = globalThis.setTimeout

/** API 呼び出し間の sleep を進めながら promise の完了を待つ */
const settle = async <T>(promise: Promise<T>): Promise<T> => {
  let done = false
  promise.finally(() => {
    done = true
  })
  while (!done) {
    await vi.advanceTimersByTimeAsync(1000)
    await new Promise((resolve) => realSetTimeout(resolve, 0))
  }
  return promise
}

let userCount = 0
/** テストごとに別の IndexedDB を使う */
const newUser = () => `user${++userCount}`

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['setTimeout'] })
})

afterEach(() => {
  vi.useRealTimers()
})

describe('fetchAllAtCoderSubmissions', () => {
  test('空のページが返るまで続きを取得する', async () => {
    const fetchMock = mockPages(
      [submission(2, 200), submission(1, 100)],
      [submission(3, 300)],
    )

    const result = await settle(fetchAllAtCoderSubmissions('alice', 50))

    expect(result.map((s) => s.id)).toEqual([1, 2, 3])
    expect(fromSeconds(fetchMock)).toEqual([50, 201, 301])
    expect(requestParams(fetchMock)[0].get('user')).toBe('alice')
  })
})

describe('IndexedDB キャッシュ', () => {
  test('保存した提出を読み出せる', async () => {
    const user = newUser()
    await saveAtCoderSubmissionsToCache(user, [
      submission(1, 100),
      submission(2, 200),
    ])
    await saveAtCoderSubmissionsToCache(user, [submission(2, 200, 50)])

    const cached = await getAtCoderSubmissionsFromCache(user)
    expect(cached).toHaveLength(2)
    expect(cached.find((s) => s.id === 2)?.point).toBe(50)
  })
})

describe('fetchAllAtCoderSubmissionsUsingCache', () => {
  test('キャッシュが無ければ最初から取得してキャッシュする', async () => {
    const user = newUser()
    const fetchMock = mockPages([submission(1, 1_000_000)])

    const result = await settle(fetchAllAtCoderSubmissionsUsingCache(user))

    expect(result.map((s) => s.id)).toEqual([1])
    expect(fromSeconds(fetchMock)[0]).toBe(0)
    await vi.waitFor(async () => {
      expect(await getAtCoderSubmissionsFromCache(user)).toHaveLength(1)
    })
  })

  test('キャッシュの最新提出の1日前から取得し、重複を除いて統合する', async () => {
    const user = newUser()
    await saveAtCoderSubmissionsToCache(user, [
      submission(1, 1_000_000),
      submission(2, 2_000_000, 0),
    ])
    const fetchMock = mockPages([
      submission(2, 2_000_000, 100),
      submission(3, 2_100_000),
    ])

    const result = await settle(fetchAllAtCoderSubmissionsUsingCache(user))

    expect(fromSeconds(fetchMock)[0]).toBe(2_000_000 - 60 * 60 * 24)
    expect(result.map((s) => [s.id, s.point])).toEqual([
      [1, 100],
      [2, 100],
      [3, 100],
    ])
  })
})
