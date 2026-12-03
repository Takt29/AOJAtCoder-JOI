import { faSort, faSortDown, faSortUp } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useState, type ReactNode, type ThHTMLAttributes } from 'react'
import { Table } from 'react-bootstrap'
import type { Account, Task, TaskFilter, TaskRecord } from '../../types'
import styles from './DifficultyList.module.scss'
import DifficultyListAccount from './list/DifficultyListAccount'
import DifficultyListItem from './list/DifficultyListItem'

type SortKey = 'level' | 'id'
/** "-" 始まりは降順 */
type Sort = SortKey | `-${SortKey}`

const compareTasks = (a: Task, b: Task, sort: Sort): number => {
  const desc = sort.startsWith('-')
  const key = (desc ? sort.slice(1) : sort) as SortKey
  const [x, y] = desc ? [b[key], a[key]] : [a[key], b[key]]
  return x < y ? -1 : x > y ? 1 : 0
}

type SortableThProps = Omit<
  ThHTMLAttributes<HTMLTableCellElement>,
  'onChange'
> & {
  name: SortKey
  sort: Sort
  onChange: (sort: Sort) => void
  children: ReactNode
}

/** クリックで 昇順 → 降順 を切り替える見出しセル */
const SortableTh = ({
  name,
  sort,
  children,
  onChange,
  ...other
}: SortableThProps) => {
  const up = sort === `-${name}`
  const down = sort === name

  return (
    <th {...other} onClick={() => onChange(down ? `-${name}` : name)}>
      {children}
      &nbsp;
      <FontAwesomeIcon icon={up ? faSortUp : down ? faSortDown : faSort} />
    </th>
  )
}

interface Props {
  myAccount?: Account
  rivalAccount?: Account
  tasks: Task[]
  score: TaskRecord<number>
  isSolved: TaskRecord<boolean>
  isSolvedByRival: TaskRecord<boolean>
  filter: TaskFilter
}

const DifficultyList = ({
  myAccount,
  rivalAccount,
  tasks,
  score,
  isSolved,
  isSolvedByRival,
  filter: { hideFilter },
}: Props) => {
  const [sort, setSort] = useState<Sort>('level')

  const filteredTasks = tasks
    .filter(
      (task) => !hideFilter || !hideFilter.hideACTask || !isSolved[task.id],
    )
    .filter(
      (task) =>
        !hideFilter ||
        !hideFilter.hideNotExistTask ||
        task.atcoder.id ||
        task.aoj.id,
    )
    .sort((a, b) => compareTasks(a, b, sort))

  return (
    <div>
      <DifficultyListAccount
        className={styles.account}
        myAccount={myAccount}
        rivalAccount={rivalAccount}
      />
      <Table className={styles.self} size='sm' responsive>
        <thead className={styles.header}>
          <tr>
            <SortableTh name='level' sort={sort} onChange={setSort}>
              難易度
            </SortableTh>
            <th>問題名(AtCoder)</th>
            <th>AOJ</th>
            <SortableTh name='id' sort={sort} onChange={setSort}>
              出典
            </SortableTh>
            <th>問題タイプ</th>
          </tr>
        </thead>
        <tbody>
          {filteredTasks.map((task) => (
            <DifficultyListItem
              key={task.id}
              task={task}
              isSolved={isSolved[task.id]}
              isSolvedByRival={isSolvedByRival[task.id]}
              score={score[task.id] ?? 0}
              hideLevel={hideFilter?.hideLevel}
            />
          ))}
        </tbody>
      </Table>
    </div>
  )
}

export default DifficultyList
