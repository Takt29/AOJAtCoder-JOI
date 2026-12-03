import { Nav, Navbar } from 'react-bootstrap'
import { Link, useLocation } from 'react-router'
import TopBarLink from './TopBarLink'

const TopBar = () => {
  const { pathname: path, search } = useLocation()

  return (
    <Navbar expand='md' bg='primary' variant='dark'>
      <Navbar.Brand as={Link} to='/'>
        AOJ/AtCoder-JOI
      </Navbar.Brand>
      <Navbar.Toggle />
      <Navbar.Collapse>
        <Nav className='mr-auto' activeKey={`#${path}`}>
          <TopBarLink to='/' title='List' path={path} search={search} />
          <TopBarLink
            to='/history'
            title='History'
            path={path}
            search={search}
          />
          <TopBarLink to='/link' title='Link' path={path} />
        </Nav>
      </Navbar.Collapse>
    </Navbar>
  )
}

export default TopBar
