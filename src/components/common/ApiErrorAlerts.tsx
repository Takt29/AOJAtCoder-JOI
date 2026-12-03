import { Alert } from 'react-bootstrap'

interface Props {
  aoj?: boolean
  atcoder?: boolean
}

const ApiErrorAlerts = ({ aoj, atcoder }: Props) => (
  <div>
    {atcoder && (
      <Alert variant='danger'>AtCoderの提出結果取得に失敗しました。</Alert>
    )}
    {aoj && <Alert variant='danger'>AOJの提出結果取得に失敗しました。</Alert>}
  </div>
)

export default ApiErrorAlerts
