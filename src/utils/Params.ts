import qs from 'query-string'
import type {
  Account,
  ContestTypeFilter,
  HideFilter,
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
}

const STRING_KEYS = [
  'atcoder_id',
  'aoj_id',
  'rival_atcoder_id',
  'rival_aoj_id',
  'begin',
  'end',
] as const

const BOOLEAN_KEYS = [
  'batch',
  'communication',
  'outputOnly',
  'hideACTask',
  'hideNotExistTask',
  'hideLevel',
  'prelim1',
  'prelim2',
  'final',
  'springCamp',
  'joig',
  'joigSpring',
  'open',
] as const

/**
 * URL のクエリ文字列を検索条件に変換する。
 * クエリが空の場合は null を返す。
 */
const parseParams = (search = ''): Params | null => {
  const params = qs.parse(search, {
    types: {
      ...Object.fromEntries(STRING_KEYS.map((key) => [key, 'string'])),
      ...Object.fromEntries(BOOLEAN_KEYS.map((key) => [key, 'boolean'])),
    },
  })

  if (Object.keys(params).length === 0) {
    return null
  }

  const str = (key: (typeof STRING_KEYS)[number], fallback: string): string => {
    const value = params[key]
    return typeof value === 'string' ? value : fallback
  }
  const bool = (
    key: (typeof BOOLEAN_KEYS)[number],
    fallback: boolean,
  ): boolean => {
    const value = params[key]
    return typeof value === 'boolean' ? value : fallback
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
  }
}

/** 検索条件を URL のクエリ文字列に変換する */
const createParams = ({
  myAccount,
  rivalAccount,
  taskType,
  hideFilter,
  contestType,
  year,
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

  return qs.stringify({
    ...params,
    ...taskType,
    ...hideFilter,
    ...contestType,
    ...year,
  })
}

export { DEFAULT_PARAMS, parseParams, createParams }
