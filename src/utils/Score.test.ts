import { describe, expect, test } from 'vitest'
import { findTask, submission, tasks } from '../test/fixtures'
import {
  computeScores,
  computeSolved,
  computeSolvedBefore,
  countByLevel,
} from './Score'

describe('computeScores', () => {
  test('小問ごとの最高点を合計する', () => {
    const scores = computeScores([
      submission({ id: '084403', atcoder_problem_id: 'p1', score: 20 }),
      submission({ id: '084403', atcoder_problem_id: 'p1', score: 30 }),
      submission({ id: '084403', atcoder_problem_id: 'p2', score: 10 }),
      submission({ id: '072101', atcoder_problem_id: 'a', score: 100 }),
    ])
    expect(scores).toEqual({ '084403': 40, '072101': 100 })
  })

  test('提出が無ければ空', () => {
    expect(computeScores(undefined)).toEqual({})
  })
})

describe('computeSolved', () => {
  test('満点の提出がある問題を解いたとみなす', () => {
    expect(
      computeSolved([
        submission({ id: 'a', isPerfectScore: true }),
        submission({ id: 'b', isPerfectScore: false, score: 30 }),
      ]),
    ).toEqual({ a: true })
  })

  test('合計得点が 100 点なら解いたとみなす', () => {
    const submissions = [
      submission({
        id: 'c',
        atcoder_problem_id: 'c1',
        isPerfectScore: false,
        score: 50,
      }),
      submission({
        id: 'c',
        atcoder_problem_id: 'c2',
        isPerfectScore: false,
        score: 50,
      }),
    ]
    expect(computeSolved(submissions)).toEqual({})
    expect(computeSolved(submissions, computeScores(submissions))).toEqual({
      c: true,
    })
  })
})

describe('computeSolvedBefore', () => {
  test('指定時刻より前の満点の提出だけを数える', () => {
    const submissions = [
      submission({ id: 'a', timestamp: 100 }),
      submission({ id: 'b', timestamp: 200 }),
      submission({ id: 'c', timestamp: 50, isPerfectScore: false }),
    ]
    expect(computeSolvedBefore(submissions, 200)).toEqual({ a: true })
  })
})

describe('countByLevel', () => {
  test('難易度ごとに問題数と AC 数を数える', () => {
    const { taskCounter, acCounter } = countByLevel(tasks, {
      '072101': true,
      '211101': true,
      '084403': true,
    })

    expect(taskCounter[1]).toBe(1)
    expect(taskCounter[12]).toBe(1)
    expect(acCounter[1]).toBe(1)
    expect(acCounter[12]).toBe(1)
    expect(acCounter[5]).toBe(0)
  })

  test('Judge の無い問題と OutputOnly は数えない', () => {
    const { taskCounter, acCounter } = countByLevel(tasks, { '084403': true })

    expect(findTask('093102').judge).toBe(false)
    expect(taskCounter[3]).toBe(0)
    expect(taskCounter[0]).toBe(0)
    expect(acCounter.ALL).toBe(0)
    // 9問中 Judge 無し1問と OutputOnly 1問を除く
    expect(taskCounter.ALL).toBe(7)
  })
})
