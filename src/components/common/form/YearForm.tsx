import { useState, type ChangeEvent } from 'react'
import { Col, Form, Row } from 'react-bootstrap'
import type { YearRange } from '../../../types'
import { getSelectableYears } from '../../../utils/Date'

interface Props {
  value: YearRange
  onUpdate?: (value: YearRange) => void
}

const YearForm = ({ value, onUpdate }: Props) => {
  const [years] = useState(() => getSelectableYears())

  const handleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onUpdate?.({ ...value, [e.target.name]: e.target.value })
  }

  return (
    <Form.Group as={Row}>
      <Form.Label column sm={2}>
        年度
      </Form.Label>
      <Col sm={4}>
        <Form.Control
          as='select'
          size='sm'
          name='begin'
          aria-label='開始年度'
          value={value.begin}
          onChange={handleChange}
        >
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
        </Form.Control>
      </Col>
      <Col sm={1}>〜</Col>
      <Col sm={4}>
        <Form.Control
          as='select'
          size='sm'
          name='end'
          aria-label='終了年度'
          value={value.end}
          onChange={handleChange}
        >
          {years.map((year) => (
            <option key={year} value={year}>
              {year}
            </option>
          ))}
          <option value='latest'></option>
        </Form.Control>
      </Col>
    </Form.Group>
  )
}

export default YearForm
