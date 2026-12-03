import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import type { SearchInput } from '../../types'
import {
  DEFAULT_PARAMS,
  createParams,
  parseParams,
  type Params,
} from '../../utils/Params'
import AccountForm from '../common/form/AccountForm'
import ContestTypeForm from '../common/form/ContestTypeForm'
import FilterForm from '../common/form/FilterForm'
import FormButton from '../common/form/FormButton'
import LevelForm from '../common/form/LevelForm'
import TaskTypeForm from '../common/form/TaskTypeForm'
import YearForm from '../common/form/YearForm'

interface Props {
  onSubmit?: (input: SearchInput) => void
  busy?: boolean
}

const SearchForm = ({ onSubmit, busy }: Props) => {
  const location = useLocation()
  const navigate = useNavigate()

  const [initialParams] = useState(() => parseParams(location.search))
  const [params, setParams] = useState<Params>(
    () => initialParams ?? DEFAULT_PARAMS,
  )

  const update = <K extends keyof Params>(key: K, value: Params[K]) => {
    setParams((prev) => ({ ...prev, [key]: value }))
  }

  /** unsave: URL に検索条件を保存しない */
  const submit = ({ unsave = false } = {}) => {
    if (!unsave) {
      navigate({ search: createParams(params) })
    }
    onSubmit?.({ ...params })
  }

  // マウント時に URL の検索条件で一度だけ検索する
  useEffect(() => {
    submit({ unsave: !initialParams })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div>
      <AccountForm
        title='自分'
        value={params.myAccount}
        onUpdate={(v) => update('myAccount', v)}
        onEnter={() => submit()}
      />
      <AccountForm
        title='ライバル'
        value={params.rivalAccount}
        onUpdate={(v) => update('rivalAccount', v)}
        onEnter={() => submit()}
      />
      <TaskTypeForm
        value={params.taskType}
        onUpdate={(v) => update('taskType', v)}
      />
      <FilterForm
        value={params.hideFilter}
        onUpdate={(v) => update('hideFilter', v)}
      />
      <ContestTypeForm
        value={params.contestType}
        onUpdate={(v) => update('contestType', v)}
      />
      <YearForm value={params.year} onUpdate={(v) => update('year', v)} />
      <LevelForm value={params.level} onUpdate={(v) => update('level', v)} />

      <FormButton variant='info' busy={busy} onClick={() => submit()}>
        表示
      </FormButton>
    </div>
  )
}

export default SearchForm
