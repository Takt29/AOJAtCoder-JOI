import c from 'classnames'
import type { CSSProperties } from 'react'
import type { Task } from '../../../types'
import { getAOJUrl, getAtCoderUrl } from '../../../utils/Url'
import levelColorStyles from '../../common/LevelColor.module.scss'
import styles from './DifficultyListItem.module.scss'

interface Props {
  task: Task
  isSolved?: boolean
  isSolvedByRival?: boolean
  hideLevel?: boolean
  score: number
}

const getRowClassName = (
  judge: boolean,
  isSolved?: boolean,
  isSolvedByRival?: boolean,
): string | undefined => {
  if (!judge) return styles.notExist
  if (isSolved && isSolvedByRival) return styles.solvedByBoth
  if (isSolved) return styles.solved
  if (isSolvedByRival) return styles.solvedByRival
  return undefined
}

/** OutputOnly の問題は得点の割合だけ背景を塗る */
const getOutputOnlyStyle = (score: number): CSSProperties => {
  const border = Math.round(score)
  return {
    background: `linear-gradient(0deg,#E0EFF9 0%, #E0EFF9 ${border}%, white ${border}%, white 100%)`,
  }
}

const DifficultyListItem = ({
  task,
  isSolved,
  isSolvedByRival,
  hideLevel,
  score,
}: Props) => {
  const { level, name, atcoder, aoj, source, type, judge } = task

  const atcoderUrl = getAtCoderUrl(atcoder.contest, atcoder.id)
  const aojUrl = getAOJUrl('JOI', aoj.classification, aoj.id)

  const displayLevel = !hideLevel ? level : 0

  const outputOnlyStyle =
    type === 'OutputOnly' && !isSolved ? getOutputOnlyStyle(score) : undefined

  return (
    <tr
      className={getRowClassName(judge, isSolved, isSolvedByRival)}
      style={outputOnlyStyle}
    >
      <td className={c(levelColorStyles[`level${displayLevel}`], styles.level)}>
        {displayLevel !== 0 ? level : '?'}
      </td>
      <td className={styles.taskname}>
        <a href={atcoderUrl} target='_blank' rel='noreferrer'>
          {name}
        </a>
      </td>
      <td className={styles.aojstar}>
        {aojUrl && (
          <a href={aojUrl} target='_blank' rel='noreferrer'>
            ★
          </a>
        )}
      </td>
      <td className={styles.source}>{source}</td>
      <td className={styles.tasktype}>{type}</td>
    </tr>
  )
}

export default DifficultyListItem
