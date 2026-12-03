import type { Task, TaskRecord } from '../../types'
import styles from './OutputOnlyScore.module.scss'

interface Props {
  tasks?: Task[]
  score?: TaskRecord<number>
}

/** OutputOnly 問題の合計得点 */
const OutputOnlyScore = ({ tasks = [], score }: Props) => {
  if (!score) return null

  let sumScore = 0
  let maxScore = 0

  for (const task of tasks) {
    if (task.type === 'OutputOnly' && task.judge) {
      sumScore += score[task.id] ?? 0
      maxScore += 100
    }
  }

  if (maxScore === 0) return null

  return (
    <div className={styles.self}>
      <span className={styles.title}>{'OutputOnlyScore:'}</span>
      <div className={styles.score}>
        <span className={styles.sum}>{sumScore.toFixed(2)}</span>
        {'/'}
        <span className={styles.max}>{maxScore}</span>
      </div>
    </div>
  )
}

export default OutputOnlyScore
