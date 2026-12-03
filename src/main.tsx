import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'

const container = document.getElementById('app')
if (!container) throw new Error('#app が見つかりません')

createRoot(container).render(
  <BrowserRouter>
    <App />
  </BrowserRouter>,
)
