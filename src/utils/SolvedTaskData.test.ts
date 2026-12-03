import { beforeEach, describe, expect, test, vi } from 'vitest'
import { tasks } from '../test/fixtures'
import { jsonResponse, mockFetch, requestedUrls } from '../test/mockFetch'
import type { AojSolution, AtCoderSubmission } from '../types'
import { fetchAllAtCoderSubmissionsUsingCache } from './AtCoderSubmissions'
import { getSubmissions } from './SolvedTaskData'

vi.mock('./AtCoderSubmissions', () => ({
  fetchAllAtCoderSubmissionsUsingCache: vi.fn(),
}))

const fetchAtCoder = vi.mocked(fetchAllAtCoderSubmissionsUsingCache)

const atcoderSubmission = (
  id: number,
  problem_id: string,
  point: number,
  epoch_second: number,
): AtCoderSubmission => ({
  id,
  epoch_second,
  problem_id,
  contest_id: 'contest',
  user_id: 'alice',
  language: 'C++',
  point,
  length: 100,
  result: point > 0 ? 'AC' : 'WA',
  execution_time: 10,
})

const aojSolution = (
  problemId: string,
  submissionDate: number,
): AojSolution => ({
  judgeId: 1,
  userId: 'alice',
  problemId,
  submissionDate,
})

beforeEach(() => {
  fetchAtCoder.mockReset()
})

describe('getSubmissions', () => {
  test('アカウントが無ければ何も取得しない', async () => {
    const fetchMock = mockFetch(() => jsonResponse([]))

    await expect(getSubmissions(tasks)).resolves.toEqual({
      success: { aoj: true, atcoder: true },
      res: [],
    })
    expect(fetchAtCoder).not.toHaveBeenCalled()
    expect(fetchMock).not.toHaveBeenCalled()
  })

  test('AtCoder の提出を問題に対応付ける', async () => {
    fetchAtCoder.mockResolvedValue([
      atcoderSubmission(1, 'joi2007yo_a', 100, 1000),
      atcoderSubmission(2, 'joisc2008_packing2', 50, 2000),
      atcoderSubmission(3, 'joisc2008_packing1', 30, 3000),
      atcoderSubmission(4, 'unknown_problem', 100, 4000),
    ])

    const { success, res } = await getSubmissions(tasks, { atcoder: 'alice' })

    expect(fetchAtCoder).toHaveBeenCalledWith('alice')
    expect(success).toEqual({ aoj: true, atcoder: true })
    expect(res).toEqual([
      {
        id: '072101',
        atcoder_problem_id: 'joi2007yo_a',
        isPerfectScore: true,
        score: 100,
        timestamp: 1000_000,
      },
      {
        id: '084403',
        atcoder_problem_id: 'joisc2008_packing2',
        isPerfectScore: true, // atcoder_perfect_score = 50
        score: 50,
        timestamp: 2000_000,
      },
      {
        id: '084403',
        atcoder_problem_id: 'joisc2008_packing1',
        isPerfectScore: false,
        score: 30,
        timestamp: 3000_000,
      },
    ])
  })

  test('AOJ の提出を問題に対応付ける', async () => {
    const fetchMock = mockFetch(() =>
      jsonResponse([aojSolution('0500', 1234), aojSolution('9999', 5678)]),
    )

    const { success, res } = await getSubmissions(tasks, { aoj: 'alice' })

    expect(requestedUrls(fetchMock).map(String)).toEqual([
      'https://onlinejudge.u-aizu.ac.jp/api/solutions/users/alice?size=9999',
    ])
    expect(success).toEqual({ aoj: true, atcoder: true })
    expect(res).toEqual([
      { id: '072101', isPerfectScore: true, score: 1, timestamp: 1234 },
    ])
  })

  test('取得に失敗したら success が false', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    fetchAtCoder.mockRejectedValue(new Error('atcoder'))
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('aoj'))

    await expect(
      getSubmissions(tasks, { atcoder: 'alice', aoj: 'alice' }),
    ).resolves.toEqual({ success: { aoj: false, atcoder: false }, res: [] })
  })
})
