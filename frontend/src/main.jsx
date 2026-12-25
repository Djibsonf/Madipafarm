import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import 'bootstrap-icons/font/bootstrap-icons.css'
import router from './router.jsx'
import { CartProvider } from './context/CartContext'
import { PublicProvider } from './context/PublicContext'
import { ToastProvider } from './components/Toast'
import './styles/variable.css'
import './styles/site.css'
import './styles/lightbox.css'

createRoot(document.getElementById('root')).render(
  <StrictMode><PublicProvider><ToastProvider><CartProvider><RouterProvider router={router} /></CartProvider></ToastProvider></PublicProvider></StrictMode>
)
