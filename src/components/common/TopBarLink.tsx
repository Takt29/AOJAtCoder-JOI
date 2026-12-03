import { Nav } from 'react-bootstrap'
import { Link } from 'react-router'

interface Props {
  to: string
  title: string
  path: string
  search?: string
}

const TopBarLink = ({ path, to, search, title }: Props) => (
  <Nav.Item className={to === path ? 'active' : undefined}>
    <Nav.Link as={Link} to={{ pathname: to, search }}>
      {title}
    </Nav.Link>
  </Nav.Item>
)

export default TopBarLink
