import { Form, Row } from 'react-bootstrap'
import type { TaskTypeFilter } from '../../../types'
import CheckboxItem from './CheckboxItem'
import { checkboxChangeHandler } from './checkboxChange'

interface Props {
  value: TaskTypeFilter
  onUpdate?: (value: TaskTypeFilter) => void
}

const TaskTypeForm = ({ value, onUpdate }: Props) => {
  const onChange = checkboxChangeHandler(value, onUpdate)

  return (
    <Form.Group as={Row}>
      <Form.Label column sm={2}>
        問題タイプ
      </Form.Label>
      <CheckboxItem
        sm={3}
        label='Batch'
        name='batch'
        id='formTaskTypeBatch'
        checked={value.batch}
        onChange={onChange}
      />
      <CheckboxItem
        sm={3}
        label='Communication'
        name='communication'
        id='formTaskTypeCommunication'
        checked={value.communication}
        onChange={onChange}
      />
      <CheckboxItem
        sm={3}
        label='OutputOnly'
        name='outputOnly'
        id='formTaskTypeOutputOnly'
        checked={value.outputOnly}
        onChange={onChange}
      />
    </Form.Group>
  )
}

export default TaskTypeForm
