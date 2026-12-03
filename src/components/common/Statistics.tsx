import { Table } from 'react-bootstrap'
import type { Task, TaskRecord } from '../../types'
import { LEVEL_LIST, countByLevel } from '../../utils/Score'
import levelColorStyles from './LevelColor.module.scss'
import styles from './Statistics.module.scss'

interface Props {
  tasks?: Task[]
  isSolved?: TaskRecord<boolean>
}

const Statistics = ({ tasks = [], isSolved = {} }: Props) => {
  const { taskCounter, acCounter } = countByLevel(tasks, isSolved)

  return (
    <div className={styles.self}>
      <Table responsive className={styles.table} size='sm'>
        <thead>
          <tr>
            {LEVEL_LIST.map((level) => (
              <th key={level} className={levelColorStyles[`level${level}`]}>
                {level === 0 ? '?' : level}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            {LEVEL_LIST.map((level) => (
              <td key={level}>
                {acCounter[level]} / {taskCounter[level]}
              </td>
            ))}
          </tr>
          <tr>
            {LEVEL_LIST.map((level) => (
              <td key={level}>
                {taskCounter[level]
                  ? Math.floor((acCounter[level] / taskCounter[level]) * 100)
                  : '--'}
                ％
              </td>
            ))}
          </tr>
        </tbody>
      </Table>
    </div>
  )
}

export default Statistics
