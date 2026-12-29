import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import '@/styles/tokens.css'
import '@/styles/base.css'
import '@/styles/components.css'
import '@/styles/layout.css'
import '@/styles/pages.css'
import '@/styles/jwxt.css'
import { JwxtProvider } from '@/context/JwxtProvider'
import { router } from '@/router'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <JwxtProvider>
      <RouterProvider router={router} />
    </JwxtProvider>
  </StrictMode>,
)