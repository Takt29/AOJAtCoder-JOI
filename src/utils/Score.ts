import type { Submission, Task, TaskRecord } from '../types'

export type Level = number | 'ALL'

/** 難易度 1〜12, 未設定(0), 合計 の順 */
export const LEVEL_LIST: Level[] = [
  ...Array.from({ length: 12 }, (_, i) => i + 1),
  0,
  'ALL',
]

/**
 * 問題ごとの得点を求める。
 * AtCoder の問題 ID(部分点の小問)ごとの最高点を合計する。
 */
export const computeScores = (
  submissions: Submission[] | null | undefined,
): TaskRecord<number> => {
  const scoreDict: TaskRecord<Record<string, number>> = {}

  for (const item of submissions ?? []) {
    const key = String(item.atcoder_problem_id)
    scoreDict[item.id] ??= {}
    scoreDict[item.id][key] = Math.max(scoreDict[item.id][key] ?? 0, item.score)
  }

  const scores: TaskRecord<number> = {}
  for (const [id, dict] of Object.entries(scoreDict)) {
    scores[id] = Object.values(dict).reduce((sum, score) => sum + score, 0)
  }

  return scores
}

/**
 * 解いた問題を求める。
 * 満点の提出があるか、scores が与えられた場合は合計得点が 100 点の問題を解いたとみなす。
 */
export const computeSolved = (
  submissions: Submission[] | null | undefined,
  scores?: TaskRecord<number>,
): TaskRecord<boolean> => {
  const isSolved: TaskRecord<boolean> = {}

  for (const item of submissions ?? []) {
    if (item.isPerfectScore || scores?.[item.id] === 100) {
      isSolved[item.id] = true
    }
  }

  return isSolved
}

/** timestamp より前に満点を取った問題を求める */
export const computeSolvedBefore = (
  submissions: Submission[] | null | undefined,
  timestamp: number,
): TaskRecord<boolean> => {
  const isSolved: TaskRecord<boolean> = {}

  for (const item of submissions ?? []) {
    if (item.isPerfectScore && item.timestamp < timestamp) {
      isSolved[item.id] = true
    }
  }

  return isSolved
}

/**
 * 難易度ごとの問題数と AC 数を数える。
 * Judge が存在しない問題と OutputOnly の問題は数えない。
 */
export const countByLevel = (
  tasks: Task[],
  isSolved: TaskRecord<boolean>,
): { taskCounter: Record<Level, number>; acCounter: Record<Level, number> } => {
  const zeroCounter = (): Record<Level, number> => ({
    ...Object.fromEntries(LEVEL_LIST.map((level) => [level, 0])),
    ALL: 0,
  })
  const taskCounter = zeroCounter()
  const acCounter = zeroCounter()

  for (const task of tasks) {
    if (!task.judge || task.type === 'OutputOnly') {
      continue
    }

    taskCounter[task.level] += 1
    taskCounter.ALL += 1

    if (isSolved[task.id]) {
      acCounter[task.level] += 1
      acCounter.ALL += 1
    }
  }

  return { taskCounter, acCounter }
}
