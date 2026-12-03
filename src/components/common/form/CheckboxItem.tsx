import type { ChangeEvent } from 'react'
import { Col, Form } from 'react-bootstrap'

interface Props<K extends string> {
  name: K
  label: string
  id: string
  checked: boolean
  sm: number
  onChange: (e: ChangeEvent<HTMLInputElement>) => void
}

/** フォームで使うチェックボックス1つ分 */
const CheckboxItem = <K extends string>({
  name,
  label,
  id,
  checked,
  sm,
  onChange,
}: Props<K>) => (
  <Col sm={sm}>
    <Form.Check
      type='checkbox'
      label={label}
      name={name}
      id={id}
      checked={checked}
      onChange={onChange}
      custom
    />
  </Col>
)

export default CheckboxItem
