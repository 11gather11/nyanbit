import './theme.css'
import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'

import { App } from './App'

import './styles.css'
import './experiments/experiments.css'
import './companion.css'
import './notebook/notebook.css'
import './studio/studio.css'
import './first-job/first.css'

const root = document.getElementById('root')
if (!root) throw new Error('index.html has no #root')

const app = (
  <StrictMode>
    <App initialPath={location.pathname} />
  </StrictMode>
)

// The static build prerenders every page; the dev server serves an empty #root.
if (root.firstElementChild) hydrateRoot(root, app)
else createRoot(root).render(app)
