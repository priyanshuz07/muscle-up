import { createRoot } from 'react-dom/client'
import { CartProvider } from './context/CartContext'
import App from './App'
import './styles/base.css'
import './styles/catalog.css'
import './styles/dialogs.css'

createRoot(document.getElementById('root')).render(
  <CartProvider><App /></CartProvider>,
)
