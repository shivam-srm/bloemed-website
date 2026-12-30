import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { pageSlug } from './site'

const container = document.getElementById('root')
const app = <BrowserRouter><App /></BrowserRouter>
if (container.dataset.page === pageSlug(location.pathname)) hydrateRoot(container, app)
else createRoot(container).render(app)
