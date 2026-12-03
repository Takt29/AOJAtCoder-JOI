import type { LevelRange, RawTask, Task, TaskFilter } from '../types'
import { fetchJson } from './fetchJson'

const TASKTYPES = {
  BATCH: 'Batch',
  COMMUNICATION: 'Communication',
  OUTPUTONLY: 'OutputOnly',
} as const

const toTask = (task: RawTask): Task => ({
  level: parseInt(task.level),
  name: task.name,
  id: task.problem_id,
  atcoder: {
    contest: task.atcoder_contest || undefined,
    id: task.atcoder_id || task.atcoder_ids?.[0],
    ids: task.atcoder_ids,
    perfect_score: Number(task.atcoder_perfect_score || '100'),
  },
  aoj: {
    source: 'JOI',
    classification: task.source.match(/予選/) ? 'Prelim' : 'Final',
    id: task.aoj_id || undefined,
  },
  source: task.source,
  type: task.tasktype,
  judge: Boolean(
    (task.atcoder_contest && (task.atcoder_id || task.atcoder_ids?.length)) ||
    task.aoj_id,
  ),
})

const getTaskList = async (): Promise<Task[] | null> => {
  const data = await fetchJson<RawTask[]>(
    `${import.meta.env.BASE_URL}data/tasks.json`,
    { timeout: 5000 },
  ).catch((e: unknown) => {
    console.error(e)
    return null
  })

  if (!data) return null

  return data.map(toTask)
}

/** 出典(例: "07本選3")の先頭2桁から年度を求める */
const getTaskYear = (task: Task): number =>
  parseInt('20' + task.source.slice(0, 2))

/**
 * 難易度の範囲に含まれるか。
 * 上限・下限の少なくとも一方を指定したときは難易度未設定(0)の問題を除く。
 */
const isInLevelRange = (task: Task, range?: LevelRange): boolean => {
  const min = parseInt(range?.min ?? '')
  const max = parseInt(range?.max ?? '')
  if (!min && !max) return true
  if (!task.level) return false
  return (!min || task.level >= min) && (!max || task.level <= max)
}

const applyFilter = (tasks: Task[], filter: TaskFilter): Task[] => {
  const { taskType, contestType, year, level, hideFilter } = filter

  return tasks
    .filter((task) => isInLevelRange(task, level))
    .filter(
      (task) => !taskType || taskType.batch || task.type !== TASKTYPES.BATCH,
    )
    .filter(
      (task) =>
        !taskType ||
        taskType.communication ||
        task.type !== TASKTYPES.COMMUNICATION,
    )
    .filter(
      (task) =>
        !taskType || taskType.outputOnly || task.type !== TASKTYPES.OUTPUTONLY,
    )
    .filter(
      (task) =>
        !contestType || contestType.prelim1 || !task.source.match(/一次予選/),
    )
    .filter(
      (task) =>
        !contestType ||
        contestType.prelim2 ||
        !task.source.match(/二次予選|[^次]予選/),
    )
    .filter(
      (task) => !contestType || contestType.final || !task.source.match(/本選/),
    )
    .filter(
      (task) =>
        !contestType ||
        contestType.springCamp ||
        !task.source.match(/[^G](春合宿|春トレ)/),
    )
    .filter(
      (task) => !contestType || contestType.open || !task.source.match(/Open/),
    )
    .filter(
      (task) =>
        !contestType || contestType.joig || !task.source.match(/JOIG[^春]/),
    )
    .filter(
      (task) =>
        !contestType || contestType.joigSpring || !task.source.match(/JOIG春/),
    )
    .filter(
      (task) =>
        !year ||
        !parseInt(year.begin) ||
        getTaskYear(task) >= parseInt(year.begin),
    )
    .filter(
      (task) =>
        !year || !parseInt(year.end) || getTaskYear(task) <= parseInt(year.end),
    )
    .filter(
      (task) =>
        !hideFilter ||
        !hideFilter.hideNotExistTask ||
        task.atcoder.id ||
        task.aoj.id,
    )
}

export { TASKTYPES, toTask, getTaskList, applyFilter }
