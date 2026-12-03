import { describe, expect, test } from 'vitest'
import contestsJson from '../public/data/contests.json'
import tasksJson from '../public/data/tasks.json'
import type { RawContest, RawTask } from './types'

const tasks = tasksJson as RawTask[]
const contests = contestsJson as RawContest[]

const duplicates = (values: string[]) =>
  values.filter((value, i) => values.indexOf(value) !== i)

describe('public/data/tasks.json', () => {
  test('problem_id は6桁の数字で重複しない', () => {
    const ids = tasks.map((task) => task.problem_id)
    expect(ids.filter((id) => !/^\d{6}$/.test(id))).toEqual([])
    expect(duplicates(ids)).toEqual([])
  })

  test('level は 0〜12', () => {
    expect(
      tasks.filter((task) => !/^([0-9]|1[0-2])$/.test(task.level)),
    ).toEqual([])
  })

  test('tasktype は Batch / Communication / OutputOnly のいずれか', () => {
    expect(
      tasks.filter(
        (task) =>
          !['Batch', 'Communication', 'OutputOnly'].includes(task.tasktype),
      ),
    ).toEqual([])
  })

  test('出典は problem_id と同じ年度(2桁)で始まる', () => {
    expect(
      tasks.filter(
        (task) => task.source.slice(0, 2) !== task.problem_id.slice(0, 2),
      ),
    ).toEqual([])
  })

  test('AtCoder の問題 ID は重複せず、コンテスト ID と一緒に指定されている', () => {
    const atcoderIds = tasks.flatMap((task) => [
      ...(task.atcoder_id ? [task.atcoder_id] : []),
      ...(task.atcoder_ids ?? []),
    ])
    expect(duplicates(atcoderIds)).toEqual([])
    expect(
      tasks.filter(
        (task) =>
          (task.atcoder_id || task.atcoder_ids?.length) &&
          !task.atcoder_contest,
      ),
    ).toEqual([])
  })

  test('AOJ の問題 ID は重複しない', () => {
    expect(
      duplicates(tasks.flatMap((task) => (task.aoj_id ? [task.aoj_id] : []))),
    ).toEqual([])
  })

  test('atcoder_perfect_score は数値', () => {
    expect(
      tasks.filter(
        (task) =>
          task.atcoder_perfect_score !== undefined &&
          !(Number(task.atcoder_perfect_score) > 0),
      ),
    ).toEqual([])
  })
})

describe('public/data/contests.json', () => {
  test('id は4桁の数字で重複しない', () => {
    const ids = contests.map((contest) => contest.id)
    expect(ids.filter((id) => !/^\d{4}$/.test(id))).toEqual([])
    expect(duplicates(ids)).toEqual([])
  })

  test('timestamp は日時として解釈できる', () => {
    expect(
      contests.filter((contest) =>
        Number.isNaN(new Date(contest.timestamp).getTime()),
      ),
    ).toEqual([])
  })
})
