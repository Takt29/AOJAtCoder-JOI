import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import type {
  Account,
  ContestTypeFilter,
  HideFilter,
  HistoryInput,
  TaskTypeFilter,
  YearRange,
} from '../../types'
import { createParams, parseParams } from '../../utils/Params'
import AccountForm from '../common/form/AccountForm'
import ContestTypeForm from '../common/form/ContestTypeForm'
import FormButton from '../common/form/FormButton'
import TaskTypeForm from '../common/form/TaskTypeForm'
import YearForm from '../common/form/YearForm'

interface FormState {
  account: Account
  taskType: TaskTypeFilter
  hideFilter: HideFilter
  /** カウント対象大会 */
  contestType: ContestTypeFilter
  year: YearRange
  /** 表示対象大会 */
  tableContestType: ContestTypeFilter
}

const DEFAULT_STATE: FormState = {
  account: { atcoder: '', aoj: '' },
  taskType: { batch: true, communication: true, outputOnly: false },
  hideFilter: {
    hideACTask: false,
    hideNotExistTask: true,
    hideLevel: false,
  },
  contestType: {
    prelim1: true,
    prelim2: true,
    final: true,
    springCamp: true,
    joig: true,
    joigSpring: true,
    open: false,
  },
  year: { begin: '2007', end: 'latest' },
  tableContestType: {
    prelim1: true,
    prelim2: true,
    final: true,
    springCamp: true,
    joig: false,
    joigSpring: false,
    open: false,
  },
}

interface Props {
  onSubmit?: (input: HistoryInput) => void
  busy?: boolean
}

const HistoryForm = ({ onSubmit, busy }: Props) => {
  const location = useLocation()
  const navigate = useNavigate()

  const [initialParams] = useState(() => parseParams(location.search))
  const [state, setState] = useState<FormState>(() => {
    if (!initialParams) return DEFAULT_STATE

    const { myAccount, taskType, hideFilter, contestType, year } = initialParams
    return {
      ...DEFAULT_STATE,
      account: myAccount,
      taskType,
      hideFilter,
      contestType,
      year,
    }
  })

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }))
  }

  /** unsave: URL に検索条件を保存しない */
  const submit = ({ unsave = false } = {}) => {
    const { account, taskType, hideFilter, contestType, year } = state

    if (!unsave) {
      navigate({
        search: createParams({
          myAccount: account,
          taskType,
          hideFilter,
          contestType,
          year,
        }),
      })
    }
    onSubmit?.({ ...state })
  }

  // マウント時に URL の検索条件で一度だけ検索する
  useEffect(() => {
    submit({ unsave: !initialParams })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div>
      <AccountForm
        title='アカウント'
        value={state.account}
        onUpdate={(v) => update('account', v)}
        onEnter={() => submit()}
      />
      <TaskTypeForm
        value={state.taskType}
        onUpdate={(v) => update('taskType', v)}
      />
      <ContestTypeForm
        title='カウント対象大会'
        value={state.contestType}
        index={1}
        onUpdate={(v) => update('contestType', v)}
      />
      <YearForm value={state.year} onUpdate={(v) => update('year', v)} />
      <ContestTypeForm
        title='表示対象大会'
        value={state.tableContestType}
        index={2}
        onUpdate={(v) => update('tableContestType', v)}
      />
      <FormButton variant='info' busy={busy} onClick={() => submit()}>
        表示
      </FormButton>
    </div>
  )
}

export default HistoryForm
