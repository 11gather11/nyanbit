import { hydrateRoot } from 'react-dom/client'

import { FirstJob } from './FirstJob'

import './first.css'

const root = document.getElementById('job')
if (!root) throw new Error('Missing job container')
const locale = document.documentElement.lang === 'en' ? 'en' : 'ja'
hydrateRoot(root, <FirstJob locale={locale} offline />)
