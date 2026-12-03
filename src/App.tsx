import { Container } from 'react-bootstrap'
import { Route, Routes } from 'react-router'
import { TopBar } from './components'
import { HistoryView, HomeView, LinkView } from './view'

const App = () => (
  <div>
    <TopBar />
    <Container>
      <Routes>
        <Route path='/' element={<HomeView />} />
        <Route path='/history' element={<HistoryView />} />
        <Route path='/link' element={<LinkView />} />
      </Routes>
    </Container>
  </div>
)

export default App
