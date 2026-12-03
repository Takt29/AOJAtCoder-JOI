import { useRef } from 'react'
import type { Contest, Submission, Task } from '../../types'
import { formatDate } from '../../utils/Date'
import { computeSolvedBefore } from '../../utils/Score'
import CopyImageButton from '../common/CopyImageButton'
import DownloadImageButton from '../common/DownloadImageButton'
import Statistics from '../common/Statistics'
import styles from './HistoryStatistics.module.scss'

interface Props {
  contest: Contest
  tasks?: Task[]
  submissions?: Submission[]
  downloadButton?: boolean
}

/** コンテスト開催時点での正答状況 */
const HistoryStatistics = ({
  contest,
  tasks = [],
  submissions = [],
  downloadButton,
}: Props) => {
  const statisticsRef = useRef<HTMLDivElement>(null)

  // 問題 ID とコンテスト ID は "年度(2桁)+大会種別" で始まるので、文字列比較でそれ以前の大会の問題を抽出できる
  const filteredTasks = tasks.filter((task) => task.id < contest.id)
  const isSolved = computeSolvedBefore(submissions, contest.timestamp)

  return (
    <div ref={statisticsRef}>
      <h4 className={styles.name}>
        {contest.name}
        <span className={styles.timestamp}>
          {formatDate(contest.timestamp)}
        </span>

        {downloadButton && (
          <span className='float-right'>
            <DownloadImageButton
              targetRef={statisticsRef}
              filename={`statistics_${contest.name}.png`}
              title='統計画像ダウンロード'
            />
            <CopyImageButton
              targetRef={statisticsRef}
              title='統計画像コピー(β)'
            />
          </span>
        )}
      </h4>
      <Statistics tasks={filteredTasks} isSolved={isSolved} />
    </div>
  )
}

export default HistoryStatistics
