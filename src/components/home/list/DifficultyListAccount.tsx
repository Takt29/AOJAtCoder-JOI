import { Badge } from 'react-bootstrap'
import type { Account } from '../../../types'
import styles from './DifficultyListAccount.module.scss'

interface Props {
  className?: string
  myAccount?: Account
  rivalAccount?: Account
}

const isValidAccount = (account?: Account): account is Account =>
  Boolean(account && (account.atcoder || account.aoj))

const DifficultyListAccount = ({
  className,
  myAccount,
  rivalAccount,
}: Props) => (
  <h5 className={className}>
    {isValidAccount(myAccount) && (
      <Badge variant='success' className={styles.badge}>
        {myAccount.atcoder} / {myAccount.aoj}
      </Badge>
    )}
    {isValidAccount(rivalAccount) && (
      <Badge variant='danger' className={styles.badge}>
        {rivalAccount.atcoder} / {rivalAccount.aoj}
      </Badge>
    )}
    {isValidAccount(myAccount) && isValidAccount(rivalAccount) && (
      <Badge variant='warning' className={styles.badge}>
        両方
      </Badge>
    )}
  </h5>
)

export default DifficultyListAccount
