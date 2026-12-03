import { useEffect, useRef, useState } from 'react'
import {
  ApiErrorAlerts,
  CopyImageButton,
  DifficultyList,
  DownloadImageButton,
  HomeStatistics,
  SearchForm,
} from '../components'
import type { ApiErrors, SearchInput, Submission, Task } from '../types'
import { computeScores, computeSolved } from '../utils/Score'
import { getSubmissions } from '../utils/SolvedTaskData'
import { applyFilter, getTaskList } from '../utils/TaskData'
import styles from './HomeView.module.scss'

interface SubmissionsResult {
  /** この結果を取得したときの検索条件 */
  input: SearchInput
  submissions: Submission[]
  rivalSubmissions: Submission[]
  errors: ApiErrors
}

const NO_ERRORS: ApiErrors = { atcoder: false, aoj: false }

const HomeView = () => {
  /** null: 読み込み中 */
  const [tasks, setTasks] = useState<Task[] | null>(null)
  /** null: 未検索 */
  const [input, setInput] = useState<SearchInput | null>(null)
  const [result, setResult] = useState<SubmissionsResult | null>(null)
  const statisticsRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    let ignore = false
    getTaskList().then((tasks) => {
      if (!ignore) setTasks(tasks ?? [])
    })
    return () => {
      ignore = true
    }
  }, [])

  useEffect(() => {
    if (!tasks?.length || !input) return

    let ignore = false
    const fetchSubmissions = async () => {
      const submissions = await getSubmissions(tasks, input.myAccount)
      const rivalSubmissions = await getSubmissions(tasks, input.rivalAccount)
      if (ignore) return

      setResult({
        input,
        submissions: submissions.res,
        rivalSubmissions: rivalSubmissions.res,
        errors: {
          aoj: !submissions.success.aoj || !rivalSubmissions.success.aoj,
          atcoder:
            !submissions.success.atcoder || !rivalSubmissions.success.atcoder,
        },
      })
    }
    fetchSubmissions()

    return () => {
      ignore = true
    }
  }, [tasks, input])

  const busy =
    tasks === null ||
    input === null ||
    (tasks.length > 0 && result?.input !== input)

  const currentInput = input ?? {}
  const filteredTasks = applyFilter(tasks ?? [], currentInput)

  const score = computeScores(result?.submissions)
  const isSolved = computeSolved(result?.submissions, score)
  const isSolvedByRival = computeSolved(result?.rivalSubmissions)

  const { myAccount, rivalAccount } = currentInput

  return (
    <div className={styles.self}>
      <ApiErrorAlerts {...(result?.errors ?? NO_ERRORS)} />
      <h3>検索</h3>
      <SearchForm onSubmit={setInput} busy={busy} />
      <h3>
        統計
        <span className='float-right'>
          <DownloadImageButton
            targetRef={statisticsRef}
            filename='statistics.png'
            title='統計画像ダウンロード'
          />
          <CopyImageButton
            targetRef={statisticsRef}
            title='統計画像コピー(β)'
          />
        </span>
      </h3>
      <span ref={statisticsRef}>
        <HomeStatistics
          variant='success'
          account={myAccount}
          tasks={filteredTasks}
          score={score}
          isSolved={isSolved}
        />
        {(rivalAccount?.aoj || rivalAccount?.atcoder) && (
          <HomeStatistics
            variant='warning'
            account={rivalAccount}
            tasks={filteredTasks}
            isSolved={isSolvedByRival}
          />
        )}
      </span>

      <h3>難易度表</h3>
      <DifficultyList
        myAccount={myAccount}
        rivalAccount={rivalAccount}
        tasks={filteredTasks}
        score={score}
        isSolved={isSolved}
        isSolvedByRival={isSolvedByRival}
        filter={currentInput}
      />
    </div>
  )
}

export default HomeView
