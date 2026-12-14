import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, Box, ChevronDown, Menu, Search, ShoppingCart, X } from 'lucide-react'
import { useCart } from '../context/CartContext'
import { useShop } from '../context/ShopContext'
import { categories } from '../data/products'

export function Link({ href, onClick, children, ...props }) {
  const { navigate } = useShop()
  return <a href={href} {...props} onClick={event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    onClick?.()
    navigate(href)
  }}>{children}</a>
}

export function Logo() {
  return <Link className="brand" href="/" aria-label="Muscle Up home">
    <img src="/assets/logo.svg" width="283" height="44" alt="Muscle Up" />
  </Link>
}

export function CartButton() {
  const { count } = useCart()
  const { open } = useShop()
  return <button className="cart-button" onClick={() => open('cart')} aria-label={'Cart, ' + count + ' items'}>
    <ShoppingCart size={21} /><span>Cart</span><b>{count}</b>
  </button>
}

export function Header() {
  const { path } = useShop()
  const [menu, setMenu] = useState(false)
  const [dropdown, setDropdown] = useState(false)
  const header = useRef(null)
  const close = () => { setDropdown(false); setMenu(false) }

  useEffect(() => {
    function outside(event) {
      if (!header.current.contains(event.target) || event.target.closest('a,.header-actions button:not(.menu-toggle)')) close()
    }
    function escape(event) { if (event.key === 'Escape') close() }
    document.addEventListener('click', outside)
    document.addEventListener('keydown', escape)
    window.addEventListener('popstate', close)
    return () => {
      document.removeEventListener('click', outside)
      document.removeEventListener('keydown', escape)
      window.removeEventListener('popstate', close)
    }
  }, [])

  return <header className="site-header" ref={header}>
    <div className="wrap header-inner">
      <Logo />
      <nav aria-label="Main" className={menu ? 'expanded' : ''}>
        <Link href="/" aria-current={path === '/' ? 'page' : undefined}>Home</Link>
        <Link href="/shop" aria-current={path === '/shop' ? 'page' : undefined}>Shop</Link>
        <div className="category-nav">
          <button onClick={() => setDropdown(!dropdown)} aria-expanded={dropdown}>Categories <ChevronDown size={16} /></button>
          {dropdown && <div className="dropdown">
            {categories.map(c => <Link key={c.id} href={'/shop?category=' + c.id}>
              {c.title}<ArrowUpRight size={15} />
            </Link>)}
          </div>}
        </div>
        <Link href="/store"><Box size={19} className="lime" />3D Store</Link>
      </nav>
      <div className="header-actions">
        <Link className="search-link icon" href="/shop?search=1" aria-label="Search products"><Search size={23} /></Link>
        <span className="divider" />
        <CartButton />
        <button className="icon menu-toggle" aria-label="Menu" aria-expanded={menu} onClick={() => {setMenu(!menu); setDropdown(false)}}>
          {menu ? <X /> : <Menu />}
        </button>
      </div>
    </div>
  </header>
}

export function Footer() {
  return <footer className="site-footer">
    <div className="wrap">
      <Logo />
      <div className="footer-links"><Link href="/shop">Shop all</Link><Link href="/store">3D Store</Link></div>
      <small>© {new Date().getFullYear()} Muscle Up · Demo store</small>
    </div>
  </footer>
}
