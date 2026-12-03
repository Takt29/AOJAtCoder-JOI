import axios from 'axios'
import { openDB, type DBSchema } from 'idb'
import type { AtCoderSubmission } from '../types'

const API_URL = 'https://kenkoooo.com/atcoder/atcoder-api/v3/user/submissions'
const STORE_NAME = 'submissions'
/** キャッシュ済みの最新提出からこの秒数だけ遡って再取得する */
const REFETCH_MARGIN_SECONDS = 60 * 60 * 24
/** API へのリクエスト間隔 */
const REQUEST_INTERVAL_MS = 1000

interface SubmissionsDB extends DBSchema {
  [STORE_NAME]: {
    key: number
    value: AtCoderSubmission
    indexes: { epoch_second: number }
  }
}

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, ms)
  })

const sortByEpochSecond = (submissions: AtCoderSubmission[]): void => {
  submissions.sort((a, b) => a.epoch_second - b.epoch_second)
}

export const fetchAtCoderSubmissions = async (
  id: string,
  fromSecond: number,
): Promise<AtCoderSubmission[]> => {
  const res = await axios.get<AtCoderSubmission[]>(API_URL, {
    responseType: 'json',
    timeout: 5000,
    params: {
      user: id,
      from_second: fromSecond,
    },
  })

  return res.data
}

export const fetchAllAtCoderSubmissions = async (
  id: string,
  fromSecond = 0,
): Promise<AtCoderSubmission[]> => {
  const submissions: AtCoderSubmission[] = []

  for (;;) {
    const res = await fetchAtCoderSubmissions(id, fromSecond)
    if (!res?.length) {
      break
    }

    submissions.push(...res)
    sortByEpochSecond(submissions)
    fromSecond = submissions[submissions.length - 1].epoch_second + 1

    await sleep(REQUEST_INTERVAL_MS)
  }

  return submissions
}

const openSubmissionsDB = (id: string) =>
  openDB<SubmissionsDB>(`atcoder:submissions:${id}`, 1, {
    upgrade: (db) => {
      const store = db.createObjectStore(STORE_NAME, {
        keyPath: 'id',
      })
      store.createIndex('epoch_second', 'epoch_second')
    },
  })

export const getAtCoderSubmissionsFromCache = async (
  id: string,
): Promise<AtCoderSubmission[]> => {
  const db = await openSubmissionsDB(id)
  try {
    return await db.getAll(STORE_NAME)
  } finally {
    db.close()
  }
}

export const saveAtCoderSubmissionsToCache = async (
  id: string,
  submissions: AtCoderSubmission[],
): Promise<void> => {
  const db = await openSubmissionsDB(id)
  try {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    await Promise.all([
      ...submissions.map((submission) => tx.store.put(submission)),
      tx.done,
    ])
  } finally {
    db.close()
  }
}

/**
 * IndexedDB のキャッシュを使って全提出を取得する。
 * キャッシュ済みの最新提出の1日前から API で取得し、キャッシュと統合して返す。
 */
export const fetchAllAtCoderSubmissionsUsingCache = async (
  id: string,
): Promise<AtCoderSubmission[]> => {
  const cachedSubmissions = await getAtCoderSubmissionsFromCache(id)
  sortByEpochSecond(cachedSubmissions)

  const lastSubmissionSecond = cachedSubmissions.length
    ? cachedSubmissions[cachedSubmissions.length - 1].epoch_second
    : 0

  const fetchedSubmissions = await fetchAllAtCoderSubmissions(
    id,
    Math.max(0, lastSubmissionSecond - REFETCH_MARGIN_SECONDS),
  )

  // キャッシュへの保存は待たずに結果を返す
  saveAtCoderSubmissionsToCache(id, fetchedSubmissions).catch((e: unknown) =>
    console.error(e),
  )

  const submissionsMap = new Map<number, AtCoderSubmission>()
  for (const submission of [...cachedSubmissions, ...fetchedSubmissions]) {
    submissionsMap.set(submission.id, submission)
  }

  return Array.from(submissionsMap.values())
}
