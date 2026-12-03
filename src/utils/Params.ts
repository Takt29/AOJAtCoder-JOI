import type {
  Account,
  ContestTypeFilter,
  HideFilter,
  LevelRange,
  TaskTypeFilter,
  YearRange,
} from '../types'

export interface Params {
  myAccount: Account
  rivalAccount: Account
  taskType: TaskTypeFilter
  hideFilter: HideFilter
  contestType: ContestTypeFilter
  year: YearRange
  level: LevelRange
}

const DEFAULT_PARAMS: Params = {
  myAccount: {
    atcoder: '',
    aoj: '',
  },
  rivalAccount: {
    atcoder: '',
    aoj: '',
  },
  taskType: {
    batch: true,
    communication: true,
    outputOnly: false,
  },
  hideFilter: {
    hideACTask: false,
    hideNotExistTask: false,
    hideLevel: false,
  },
  contestType: {
    prelim1: true,
    prelim2: true,
    final: true,
    springCamp: true,
    joig: true,
    joigSpring: true,
    open: false,
  },
  year: {
    begin: '2007',
    end: 'latest',
  },
  level: {
    min: '',
    max: '',
  },
}

/** 指定可能な難易度 */
const LEVELS = Array.from({ length: 12 }, (_, i) => String(i + 1))

/** クエリ文字列のうち文字列として読むキー */
type StringKey =
  | 'atcoder_id'
  | 'aoj_id'
  | 'rival_atcoder_id'
  | 'rival_aoj_id'
  | 'begin'
  | 'end'
  | 'minLevel'
  | 'maxLevel'

/** クエリ文字列のうち真偽値として読むキー */
type BooleanKey =
  | keyof Params['taskType']
  | keyof Params['hideFilter']
  | keyof Params['contestType']

/**
 * URL のクエリ文字列を検索条件に変換する。
 * クエリが空の場合は null を返す。
 */
const parseParams = (search = ''): Params | null => {
  const query = new URLSearchParams(search)

  if (Array.from(query.keys()).length === 0) {
    return null
  }

  /** 値が無ければ fallback */
  const str = (key: StringKey, fallback: string): string =>
    query.get(key) ?? fallback

  /** "true" / "false" (大文字小文字は区別しない) 以外は fallback */
  const bool = (key: BooleanKey, fallback: boolean): boolean => {
    const value = query.get(key)?.toLowerCase()
    if (value === 'true') return true
    if (value === 'false') return false
    return fallback
  }

  /** 1〜12 以外は指定なし */
  const level = (key: StringKey): string => {
    const value = query.get(key) ?? ''
    return LEVELS.includes(value) ? value : ''
  }

  const d = DEFAULT_PARAMS

  return {
    myAccount: {
      atcoder: str('atcoder_id', d.myAccount.atcoder),
      aoj: str('aoj_id', d.myAccount.aoj),
    },
    rivalAccount: {
      atcoder: str('rival_atcoder_id', d.rivalAccount.atcoder),
      aoj: str('rival_aoj_id', d.rivalAccount.aoj),
    },
    taskType: {
      batch: bool('batch', d.taskType.batch),
      communication: bool('communication', d.taskType.communication),
      outputOnly: bool('outputOnly', d.taskType.outputOnly),
    },
    hideFilter: {
      hideACTask: bool('hideACTask', d.hideFilter.hideACTask),
      hideNotExistTask: bool('hideNotExistTask', d.hideFilter.hideNotExistTask),
      hideLevel: bool('hideLevel', d.hideFilter.hideLevel),
    },
    contestType: {
      prelim1: bool('prelim1', d.contestType.prelim1),
      prelim2: bool('prelim2', d.contestType.prelim2),
      final: bool('final', d.contestType.final),
      springCamp: bool('springCamp', d.contestType.springCamp),
      open: bool('open', d.contestType.open),
      joig: bool('joig', d.contestType.joig),
      joigSpring: bool('joigSpring', d.contestType.joigSpring),
    },
    year: {
      begin: str('begin', d.year.begin),
      end: str('end', d.year.end),
    },
    level: {
      min: level('minLevel'),
      max: level('maxLevel'),
    },
  }
}

/** 検索条件を URL のクエリ文字列(先頭の ? は含まない)に変換する。キーは辞書順に並べる */
const createParams = ({
  myAccount,
  rivalAccount,
  taskType,
  hideFilter,
  contestType,
  year,
  level,
}: Partial<Params> = {}): string => {
  const params: Record<string, string> = {}

  if (myAccount) {
    if (myAccount.atcoder) params.atcoder_id = myAccount.atcoder
    if (myAccount.aoj) params.aoj_id = myAccount.aoj
  }

  if (rivalAccount) {
    if (rivalAccount.atcoder) params.rival_atcoder_id = rivalAccount.atcoder
    if (rivalAccount.aoj) params.rival_aoj_id = rivalAccount.aoj
  }

  // 指定なしのときはクエリに含めない(既存の URL を変えないため)
  if (level) {
    if (level.min) params.minLevel = level.min
    if (level.max) params.maxLevel = level.max
  }

  const query = new URLSearchParams()
  for (const [key, value] of Object.entries({
    ...params,
    ...taskType,
    ...hideFilter,
    ...contestType,
    ...year,
  })) {
    query.set(key, String(value))
  }
  query.sort()

  return query.toString()
}

export { DEFAULT_PARAMS, LEVELS, parseParams, createParams }
