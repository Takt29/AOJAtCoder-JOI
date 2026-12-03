import type { RawContest, RawTask, Submission } from '../types'
import { toContest } from '../utils/ContestData'
import { toTask } from '../utils/TaskData'

export const rawTasks: RawTask[] = [
  {
    level: '1',
    name: 'カードゲーム',
    source: '07予選1',
    problem_id: '072101',
    atcoder_contest: 'joi2007yo',
    atcoder_id: 'joi2007yo_a',
    aoj_id: '0500',
    tasktype: 'Batch',
  },
  {
    level: '5',
    name: '通信の問題',
    source: '08本選3',
    problem_id: '083103',
    atcoder_contest: 'joi2008ho',
    atcoder_id: 'joi2008ho_c',
    aoj_id: '',
    tasktype: 'Communication',
  },
  {
    level: '0',
    name: 'Packing',
    source: '08春合宿4-3',
    problem_id: '084403',
    atcoder_contest: 'joisc2008',
    atcoder_ids: ['joisc2008_packing1', 'joisc2008_packing2'],
    atcoder_perfect_score: '50',
    aoj_id: '',
    tasktype: 'OutputOnly',
  },
  {
    level: '3',
    name: 'ジャッジ無し',
    source: '09本選2',
    problem_id: '093102',
    atcoder_contest: '',
    atcoder_id: '',
    aoj_id: '',
    tasktype: 'Batch',
  },
  {
    level: '12',
    name: '一次予選の問題',
    source: '21一次予選1-1',
    problem_id: '211101',
    atcoder_contest: 'joi2021yo1a',
    atcoder_id: 'joi2021yo1a_a',
    tasktype: 'Batch',
  },
  {
    level: '2',
    name: 'JOIGの問題',
    source: '21JOIG3',
    problem_id: '215103',
    atcoder_contest: 'joig2021',
    atcoder_id: 'joig2021_c',
    tasktype: 'Batch',
  },
  {
    level: '8',
    name: 'JOIG春トレの問題',
    source: '24JOIG春トレ1-2',
    problem_id: '245102',
    atcoder_contest: 'joigsp2024',
    atcoder_id: 'joigsp2024_b',
    tasktype: 'Batch',
  },
  {
    level: '10',
    name: 'Openの問題',
    source: '13Open1',
    problem_id: '134901',
    aoj_id: '0700',
    tasktype: 'Batch',
  },
  {
    level: '11',
    name: '春トレの問題',
    source: '24春トレ2-3',
    problem_id: '244203',
    atcoder_contest: 'joisp2024',
    atcoder_id: 'joisp2024_f',
    tasktype: 'Batch',
  },
]

export const tasks = rawTasks.map(toTask)

export const findTask = (id: string) => {
  const task = tasks.find((task) => task.id === id)
  if (!task) throw new Error(`task ${id} not found`)
  return task
}

export const rawContests: RawContest[] = [
  { id: '0721', name: '07予選', timestamp: '2006/12/17 13:00' },
  { id: '0831', name: '08本選', timestamp: '2008/02/11 13:00' },
  { id: '0841', name: '08春合宿', timestamp: '2008/03/20 10:00' },
  { id: '2111', name: '21一次予選1', timestamp: '2020/09/19 10:00' },
  { id: '2151', name: '21JOIG', timestamp: '2020/12/13 13:00' },
  { id: '2451', name: '24JOIG春トレ', timestamp: '2024/03/20 10:00' },
  { id: '2441', name: '24春トレ', timestamp: '2024/03/21 10:00' },
]

export const contests = rawContests.map(toContest)

export const submission = (
  overrides: Partial<Submission> & Pick<Submission, 'id'>,
): Submission => ({
  isPerfectScore: true,
  score: 100,
  timestamp: new Date('2010-01-01T00:00:00Z').getTime(),
  ...overrides,
})
