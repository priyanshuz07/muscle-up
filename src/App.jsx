import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import { CheckCircle2, X } from 'lucide-react'
import { ShopContext } from './context/ShopContext'
import { MAX_QTY, useCart } from './context/CartContext'
import { Footer, Header } from './components/Navigation'
import ShoppingDialogs from './components/ShoppingDialogs'
import Home from './pages/Home'
import Shop from './pages/Shop'

const Store = lazy(() => import('./store3d/Store'))

function currentPage() {
  return location.pathname.replace(/\/+$/, '') || '/'
}

class StoreBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

export default function App() {
  const path = currentPage()
  const [routeKey, setRouteKey] = useState(0)
  const [overlay, setOverlay] = useState(null)
  const [toast, setToast] = useState('')
  const [notice, setNotice] = useState('')
  const timer = useRef()
  const { add, items } = useCart()

  const navigate = useCallback((target, replace = false) => {
    if (target) history[replace ? 'replaceState' : 'pushState']({}, '', target)
    setRouteKey(k => k + 1)
    setOverlay(null)
    setToast('')
    setNotice('')
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    const onPop = () => navigate()
    window.addEventListener('popstate', onPop)
    return () => {
      clearTimeout(timer.current)
      window.removeEventListener('popstate', onPop)
    }
  }, [navigate])

  useEffect(() => {
    const title = path === '/store' ? '3D Store' : path === '/shop' ? 'Shop' : 'Fuel Your Strength.'
    document.title = 'Muscle Up — ' + title
  }, [path])

  const onFail = useCallback(() => {
    navigate('/shop', true)
    setNotice('The 3D store couldn’t run on this device. You can still shop the full collection here with the same cart.')
  }, [navigate])

  const open = useCallback((type, data) => {
    setToast('')
    setOverlay(type ? { type, data } : null)
  }, [])

  function addToCart(product, flavor = product.flavors[0] || '', qty = 1) {
    const prev = items.find(i => i.id === product.id && i.flavor === flavor)?.qty ?? 0
    add(product, flavor, qty)
    open(null)
    setToast(prev + qty > MAX_QTY ? 'Cart limit of 99 reached' : product.title + ' added to cart')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(''), 3300)
  }

  return <ShopContext.Provider value={{ path, navigate, open, overlay, addToCart }}>
    {path === '/store'
      ? <StoreBoundary onFail={onFail}>
          <Suspense fallback={<div className="splash"><img src="/assets/logo.svg" alt="Muscle Up" />Loading the 3D store…</div>}>
            <Store onFail={onFail} />
          </Suspense>
        </StoreBoundary>
      : <>
          <Header />
          {notice && <div className="notice wrap" role="status">{notice}<button aria-label="Dismiss" onClick={() => setNotice('')}><X size={20} /></button></div>}
          {path === '/shop' ? <Shop key={routeKey} /> : <Home />}
          <Footer />
        </>
    }
    <ShoppingDialogs />
    {toast && <div role="status" className="toast">
      <CheckCircle2 size={21} /><span>{toast}</span>
      <button onClick={() => open('cart')}>View cart</button>
      <button aria-label="Dismiss" onClick={() => setToast('')}><X size={18} /></button>
    </div>}
  </ShopContext.Provider>
}
