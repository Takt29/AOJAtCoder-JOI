import axios from 'axios'
import type { Contest, HistoryInput, RawContest, Submission } from '../types'

const toContest = (contest: RawContest): Contest => ({
  id: contest.id,
  name: contest.name,
  timestamp: new Date(contest.timestamp).getTime(),
})

const getContestList = async (): Promise<Contest[] | null> => {
  const res = await axios
    .get<RawContest[]>(`${import.meta.env.BASE_URL}data/contests.json`, {
      responseType: 'json',
      timeout: 5000,
    })
    .catch((e: unknown) => {
      console.error(e)
      return null
    })

  if (!res) return null

  return res.data.map(toContest)
}

/**
 * 「過去の記録」に表示するコンテストを求める。
 * 最初の提出以降に開催されたコンテストと「現在」を新しい順に返す。
 */
const applyFilter = (
  contests: Contest[],
  submissions: Submission[] | null | undefined,
  input: HistoryInput,
  now: number = Date.now(),
): Contest[] => {
  if (!submissions) return []

  const { tableContestType: contestType } = input

  const oldestTimestamp = submissions.reduce(
    (value, item) => (item.timestamp ? Math.min(item.timestamp, value) : value),
    now,
  )

  const filteredContests: Contest[] = [
    { id: '9999', name: '現在', timestamp: now },
    ...contests
      .filter(
        (contest) =>
          contest.timestamp &&
          contest.timestamp > oldestTimestamp &&
          contest.timestamp <= now,
      )
      .map((contest) => ({ ...contest })),
  ]

  filteredContests.sort((a, b) => b.timestamp - a.timestamp)

  return filteredContests
    .filter(
      (contest) =>
        !contestType || contestType.prelim1 || !contest.name.match(/一次予選/),
    )
    .filter(
      (contest) =>
        !contestType ||
        contestType.prelim2 ||
        !contest.name.match(/二次予選|[^次]予選/),
    )
    .filter(
      (contest) =>
        !contestType || contestType.final || !contest.name.match(/本選/),
    )
    .filter(
      (contest) =>
        !contestType ||
        contestType.springCamp ||
        !contest.name.match(/[^G](春合宿|春トレ)/),
    )
    .filter(
      (contest) =>
        !contestType || contestType.joig || !contest.name.match(/JOIG$/),
    )
    .filter(
      (contest) =>
        !contestType || contestType.joigSpring || !contest.name.match(/JOIG春/),
    )
}

export { toContest, getContestList, applyFilter }
