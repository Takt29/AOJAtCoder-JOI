export type TaskType = 'Batch' | 'Communication' | 'OutputOnly'

/** public/data/tasks.json の1要素 */
export interface RawTask {
  level: string
  name: string
  source: string
  problem_id: string
  atcoder_contest?: string
  atcoder_id?: string
  atcoder_ids?: string[]
  atcoder_perfect_score?: string
  aoj_id?: string
  tasktype: TaskType
}

export interface Task {
  level: number
  name: string
  id: string
  atcoder: {
    contest?: string
    id?: string
    ids?: string[]
    perfect_score: number
  }
  aoj: {
    source: 'JOI'
    classification: 'Prelim' | 'Final'
    id?: string
  }
  source: string
  type: TaskType
  /** AtCoder か AOJ のどちらかで提出可能か */
  judge: boolean
}

/** public/data/contests.json の1要素 */
export interface RawContest {
  id: string
  name: string
  timestamp: string
}

export interface Contest {
  id: string
  name: string
  /** msec */
  timestamp: number
}

/** AtCoder Problems API (v3/user/submissions) の1要素 */
export interface AtCoderSubmission {
  id: number
  epoch_second: number
  problem_id: string
  contest_id: string
  user_id: string
  language: string
  point: number
  length: number
  result: string
  execution_time: number | null
}

/** AOJ API (solutions/users/:id) の1要素（使用するフィールドのみ） */
export interface AojSolution {
  judgeId: number
  userId: string
  problemId: string
  /** msec */
  submissionDate: number
}

/** AtCoder/AOJ の提出を共通化したもの */
export interface Submission {
  /** Task.id */
  id: string
  atcoder_problem_id?: string
  isPerfectScore: boolean
  score: number
  /** msec */
  timestamp: number
}

export interface Account {
  atcoder: string
  aoj: string
}

export interface TaskTypeFilter {
  batch: boolean
  communication: boolean
  outputOnly: boolean
}

export interface HideFilter {
  hideACTask: boolean
  hideNotExistTask: boolean
  hideLevel: boolean
}

export interface ContestTypeFilter {
  prelim1: boolean
  prelim2: boolean
  final: boolean
  springCamp: boolean
  joig: boolean
  joigSpring: boolean
  open: boolean
}

export interface YearRange {
  begin: string
  end: string
}

/**
 * 難易度の範囲 ("1"〜"12")。空文字は指定なし。
 * 少なくとも一方を指定すると、難易度未設定(?)の問題は含めない。
 */
export interface LevelRange {
  min: string
  max: string
}

export interface TaskFilter {
  taskType?: TaskTypeFilter
  hideFilter?: HideFilter
  contestType?: ContestTypeFilter
  year?: YearRange
  level?: LevelRange
}

/** トップページ(難易度表)の検索条件 */
export interface SearchInput extends TaskFilter {
  myAccount?: Account
  rivalAccount?: Account
}

/** 過去の記録ページの検索条件 */
export interface HistoryInput extends TaskFilter {
  account?: Account
  tableContestType?: ContestTypeFilter
}

export interface ApiErrors {
  atcoder: boolean
  aoj: boolean
}

/** Task.id -> 値 */
export type TaskRecord<T> = Record<string, T>
