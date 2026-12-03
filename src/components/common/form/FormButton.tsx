import { faSpinner } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { ReactNode } from 'react'
import { Button, Col, Container, Row, type ButtonProps } from 'react-bootstrap'

type Props = Omit<ButtonProps, 'children'> & {
  busy?: boolean
  children?: ReactNode
}

const FormButton = ({ children, busy, disabled, ...others }: Props) => (
  <Container>
    <Row>
      <Col sm={12} md={{ offset: 9, span: 3 }}>
        <Button {...others} block disabled={disabled || busy}>
          {busy && <FontAwesomeIcon icon={faSpinner} size='sm' spinPulse />}
          {children}
        </Button>
      </Col>
    </Row>
  </Container>
)

export default FormButton
