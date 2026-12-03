import { useEffect, useState } from 'react'
import { ApiErrorAlerts, HistoryForm, HistoryStatistics } from '../components'
import type {
  ApiErrors,
  Contest,
  HistoryInput,
  Submission,
  Task,
} from '../types'
import {
  applyFilter as applyFilterForContests,
  getContestList,
} from '../utils/ContestData'
import { getSubmissions } from '../utils/SolvedTaskData'
import {
  applyFilter as applyFilterForTasks,
  getTaskList,
} from '../utils/TaskData'
import styles from './HistoryView.module.scss'

interface MasterData {
  contests: Contest[]
  tasks: Task[]
}

interface SubmissionsResult {
  /** この結果を取得したときの検索条件 */
  input: HistoryInput
  submissions: Submission[]
  errors: ApiErrors
}

const NO_ERRORS: ApiErrors = { atcoder: false, aoj: false }

const HistoryView = () => {
  /** null: 読み込み中 */
  const [data, setData] = useState<MasterData | null>(null)
  /** null: 未検索 */
  const [input, setInput] = useState<HistoryInput | null>(null)
  const [result, setResult] = useState<SubmissionsResult | null>(null)

  useEffect(() => {
    let ignore = false
    Promise.all([getContestList(), getTaskList()]).then(([contests, tasks]) => {
      if (!ignore) setData({ contests: contests ?? [], tasks: tasks ?? [] })
    })
    return () => {
      ignore = true
    }
  }, [])

  const tasks = data?.tasks

  useEffect(() => {
    if (!tasks?.length || !input) return

    let ignore = false
    const fetchSubmissions = async () => {
      const submissions = await getSubmissions(tasks, input.account)
      if (ignore) return

      setResult({
        input,
        submissions: submissions.res,
        errors: {
          atcoder: !submissions.success.atcoder,
          aoj: !submissions.success.aoj,
        },
      })
    }
    fetchSubmissions()

    return () => {
      ignore = true
    }
  }, [tasks, input])

  const busy =
    data === null ||
    input === null ||
    (data.tasks.length > 0 && result?.input !== input)

  const currentInput = input ?? {}
  const submissions = result?.submissions ?? []
  const filteredTasks = applyFilterForTasks(data?.tasks ?? [], currentInput)
  const filteredContests = applyFilterForContests(
    data?.contests ?? [],
    submissions,
    currentInput,
  )

  return (
    <div className={styles.self}>
      <ApiErrorAlerts {...(result?.errors ?? NO_ERRORS)} />
      <h3>過去の記録</h3>
      <HistoryForm onSubmit={setInput} busy={busy} />
      {filteredContests.map((contest) => (
        <HistoryStatistics
          key={contest.id}
          contest={contest}
          tasks={filteredTasks}
          submissions={submissions}
          downloadButton
        />
      ))}
    </div>
  )
}

export default HistoryView
