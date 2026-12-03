import type { ChangeEvent, KeyboardEvent } from 'react'
import { Col, Form, InputGroup, Row } from 'react-bootstrap'
import type { Account } from '../../../types'

interface Props {
  title: string
  value: Account
  onUpdate?: (value: Account) => void
  onEnter?: () => void
}

const AccountForm = ({ title, value, onUpdate, onEnter }: Props) => {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    onUpdate?.({
      ...value,
      [e.target.name]: e.target.value.replace(/\s/g, ''),
    })
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    // IME の変換確定の Enter は無視する
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      onEnter?.()
    }
  }

  return (
    <Form.Group as={Row}>
      <Form.Label column sm={2}>
        {title}
      </Form.Label>
      <Col sm={5}>
        <InputGroup size='sm' className='sm-3'>
          <InputGroup.Prepend>
            <InputGroup.Text>AtCoder</InputGroup.Text>
          </InputGroup.Prepend>
          <Form.Control
            name='atcoder'
            value={value.atcoder}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={`${title}のAtCoder ID`}
            autoComplete='off'
          />
        </InputGroup>
      </Col>
      <Col sm={5}>
        <InputGroup size='sm' className='sm-3'>
          <InputGroup.Prepend>
            <InputGroup.Text>AOJ</InputGroup.Text>
          </InputGroup.Prepend>
          <Form.Control
            name='aoj'
            value={value.aoj}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder={`${title}のAOJ ID`}
            autoComplete='off'
          />
        </InputGroup>
      </Col>
    </Form.Group>
  )
}

export default AccountForm
