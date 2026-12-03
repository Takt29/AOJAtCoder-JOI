import type { Account, AojSolution, Submission, Task } from '../types'
import { fetchAllAtCoderSubmissionsUsingCache } from './AtCoderSubmissions'
import { fetchJson } from './fetchJson'

/**
 * AOJ の Main API。
 * 2026/09/07 に https://judgeapi.u-aizu.ac.jp/ から移転した (http://developers.u-aizu.ac.jp/index)
 */
const AOJ_API_URL = 'https://onlinejudge.u-aizu.ac.jp/api'

interface SubmissionsResult {
  success: boolean
  list: Submission[]
}

export interface GetSubmissionsResult {
  success: { aoj: boolean; atcoder: boolean }
  res: Submission[]
}

const getAtCoderProblemIdDict = (tasks: Task[]): Record<string, Task> => {
  const dict: Record<string, Task> = {}

  for (const task of tasks) {
    if (task.atcoder.id) {
      dict[task.atcoder.id] = task
    }
    for (const id of task.atcoder.ids ?? []) {
      dict[id] = task
    }
  }

  return dict
}

const getAOJProblemIdDict = (tasks: Task[]): Record<string, Task> => {
  const dict: Record<string, Task> = {}

  for (const task of tasks) {
    if (task.aoj.id) {
      dict[task.aoj.id] = task
    }
  }

  return dict
}

const getAtCoderSubmissions = async (
  tasks: Task[],
  id?: string,
): Promise<SubmissionsResult> => {
  if (!id) return { success: true, list: [] }

  const submissions = await fetchAllAtCoderSubmissionsUsingCache(id).catch(
    (e: unknown) => {
      console.error(e)
      return null
    },
  )

  if (!submissions) return { success: false, list: [] }

  const dict = getAtCoderProblemIdDict(tasks)

  const list = submissions.flatMap((item): Submission[] => {
    const task = dict[item.problem_id]
    if (!task) return []

    return [
      {
        id: task.id,
        atcoder_problem_id: item.problem_id,
        isPerfectScore:
          Math.round(item.point * 10) === task.atcoder.perfect_score * 10,
        score: item.point,
        timestamp: item.epoch_second * 1000, // msec
      },
    ]
  })

  return { success: true, list }
}

const getAOJSubmissions = async (
  tasks: Task[],
  id?: string,
): Promise<SubmissionsResult> => {
  if (!id) return { success: true, list: [] }

  const solutions = await fetchJson<AojSolution[]>(
    `${AOJ_API_URL}/solutions/users/${encodeURIComponent(id)}`,
    {
      timeout: 3000,
      params: {
        size: 9999,
      },
    },
  ).catch((e: unknown) => {
    console.error(e)
    return null
  })

  if (!solutions) return { success: false, list: [] }

  const dict = getAOJProblemIdDict(tasks)

  const list = solutions.flatMap((item): Submission[] => {
    const task = dict[item.problemId]
    if (!task) return []

    return [
      {
        id: task.id,
        isPerfectScore: true,
        score: 1,
        timestamp: item.submissionDate, // msec
      },
    ]
  })

  return { success: true, list }
}

const getSubmissions = async (
  tasks: Task[],
  { atcoder, aoj }: Partial<Account> = {},
): Promise<GetSubmissionsResult> => {
  const atcoderRes = await getAtCoderSubmissions(tasks, atcoder)
  const aojRes = await getAOJSubmissions(tasks, aoj)

  return {
    success: { aoj: aojRes.success, atcoder: atcoderRes.success },
    res: atcoderRes.list.concat(aojRes.list),
  }
}

export { getSubmissions }
