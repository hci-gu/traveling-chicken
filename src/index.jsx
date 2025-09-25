import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './index.css'
import '@mantine/core/styles.css'

import { MantineProvider } from '@mantine/core'

const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
  },
  {
    path: '/child',
    element: <App />,
  },
])

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <MantineProvider>
      <RouterProvider router={router} />
    </MantineProvider>
  </React.StrictMode>
)
