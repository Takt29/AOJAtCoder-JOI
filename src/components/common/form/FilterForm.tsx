import { Form, Row } from 'react-bootstrap'
import type { HideFilter } from '../../../types'
import CheckboxItem from './CheckboxItem'
import { checkboxChangeHandler } from './checkboxChange'

interface Props {
  value: HideFilter
  onUpdate?: (value: HideFilter) => void
}

const FilterForm = ({ value, onUpdate }: Props) => {
  const onChange = checkboxChangeHandler(value, onUpdate)

  return (
    <Form.Group as={Row}>
      <Form.Label column sm={2}>
        フィルタ
      </Form.Label>
      <CheckboxItem
        sm={3}
        label='ACした問題を非表示'
        name='hideACTask'
        id='formFilterHideACTask'
        checked={value.hideACTask}
        onChange={onChange}
      />
      <CheckboxItem
        sm={3}
        label='Judge未存在問題を非表示'
        name='hideNotExistTask'
        id='formFilterHideNotExist'
        checked={value.hideNotExistTask}
        onChange={onChange}
      />
      <CheckboxItem
        sm={3}
        label='難易度を非表示'
        name='hideLevel'
        id='formFilterHideLevel'
        checked={value.hideLevel}
        onChange={onChange}
      />
    </Form.Group>
  )
}

export default FilterForm
