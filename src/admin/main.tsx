import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ui } from '@/content/es/budget'
import { AdminApp } from './AdminApp'
import './admin.css'

const root = document.getElementById('root')
if (!root) throw new Error('Elemento #root no encontrado')

document.title = ui.meta.title

createRoot(root).render(
  <StrictMode>
    <AdminApp />
  </StrictMode>,
)
