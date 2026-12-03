import { Badge } from 'react-bootstrap'
import type { Account, Task, TaskRecord } from '../../types'
import Statistics from '../common/Statistics'
import OutputOnlyScore from './OutputOnlyScore'

interface Props {
  account?: Account
  tasks?: Task[]
  isSolved?: TaskRecord<boolean>
  variant?: string
  score?: TaskRecord<number>
}

const HomeStatistics = ({
  account,
  tasks = [],
  isSolved = {},
  variant,
  score,
}: Props) => (
  <div>
    <h5>
      <Badge variant={variant || 'success'}>
        {account?.atcoder}/{account?.aoj}
      </Badge>
    </h5>
    <Statistics tasks={tasks} isSolved={isSolved} />
    <OutputOnlyScore tasks={tasks} score={score} />
  </div>
)

export default HomeStatistics
