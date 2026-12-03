import type { ChangeEvent } from 'react'
import { Col, Form, Row } from 'react-bootstrap'
import type { LevelRange } from '../../../types'
import { LEVELS } from '../../../utils/Params'

interface Props {
  value: LevelRange
  onUpdate?: (value: LevelRange) => void
}

const LevelOptions = () => (
  <>
    {/* 空欄は指定なし(年度の終了年度と同じ表示) */}
    <option value=''></option>
    {LEVELS.map((level) => (
      <option key={level} value={level}>
        {level}
      </option>
    ))}
  </>
)

/** 難易度の範囲。少なくとも一方を指定すると難易度未設定(?)の問題は表示しない */
const LevelForm = ({ value, onUpdate }: Props) => {
  const handleChange = (e: ChangeEvent<HTMLSelectElement>) => {
    onUpdate?.({ ...value, [e.target.name]: e.target.value })
  }

  return (
    <Form.Group as={Row}>
      <Form.Label column sm={2}>
        難易度
      </Form.Label>
      <Col sm={4}>
        <Form.Control
          as='select'
          size='sm'
          name='min'
          aria-label='難易度の下限'
          value={value.min}
          onChange={handleChange}
        >
          <LevelOptions />
        </Form.Control>
      </Col>
      <Col sm={1}>〜</Col>
      <Col sm={4}>
        <Form.Control
          as='select'
          size='sm'
          name='max'
          aria-label='難易度の上限'
          value={value.max}
          onChange={handleChange}
        >
          <LevelOptions />
        </Form.Control>
      </Col>
    </Form.Group>
  )
}

export default LevelForm
