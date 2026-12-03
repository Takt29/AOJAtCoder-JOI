import { Col, Form, Row } from 'react-bootstrap'
import type { ContestTypeFilter } from '../../../types'
import CheckboxItem from './CheckboxItem'
import { checkboxChangeHandler } from './checkboxChange'

interface Props {
  value: ContestTypeFilter
  onUpdate?: (value: ContestTypeFilter) => void
  title?: string
  index?: number
}

const ContestTypeForm = ({ value, onUpdate, title, index = 1 }: Props) => {
  const onChange = checkboxChangeHandler(value, onUpdate)

  return (
    <Form.Group as={Row}>
      <Form.Label column sm={2}>
        {title || '大会タイプ'}
      </Form.Label>
      <Col sm={10}>
        <Row>
          <CheckboxItem
            sm={4}
            label='一次予選'
            name='prelim1'
            id={`formContestTypePrelim1-${index}`}
            checked={value.prelim1}
            onChange={onChange}
          />
          <CheckboxItem
            sm={4}
            label='二次予選(旧予選)'
            name='prelim2'
            id={`formContestTypePrelim2-${index}`}
            checked={value.prelim2}
            onChange={onChange}
          />
          <CheckboxItem
            sm={4}
            label='本選'
            name='final'
            id={`formContestTypeFinal-${index}`}
            checked={value.final}
            onChange={onChange}
          />
        </Row>
        <Row>
          <CheckboxItem
            sm={4}
            label='春トレ(旧春合宿)'
            name='springCamp'
            id={`formContestTypeSpringCamp-${index}`}
            checked={value.springCamp}
            onChange={onChange}
          />
          <CheckboxItem
            sm={8}
            label='Open'
            name='open'
            id={`formContestTypeOpen-${index}`}
            checked={value.open}
            onChange={onChange}
          />
          <CheckboxItem
            sm={4}
            label='JOIG'
            name='joig'
            id={`formContestTypeJOIG-${index}`}
            checked={value.joig}
            onChange={onChange}
          />
          <CheckboxItem
            sm={8}
            label='JOIG春トレ'
            name='joigSpring'
            id={`formContestTypeJOIGSpring-${index}`}
            checked={value.joigSpring}
            onChange={onChange}
          />
        </Row>
      </Col>
    </Form.Group>
  )
}

export default ContestTypeForm
