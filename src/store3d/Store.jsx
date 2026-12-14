import { useLayoutEffect, useRef, useState } from 'react'
import {
  ArrowRight, Check, ChevronRight, CircleHelp, Hand, Keyboard, Layers3, LogOut,
  Map, MousePointerClick, Move, RotateCcw, Settings2, ShoppingBag, Store as StoreIcon, X,
} from 'lucide-react'
import { categories, productById, rupees } from '../data/products'
import { useShop } from '../context/ShopContext'
import { useCart } from '../context/CartContext'
import { read, save } from '../utils/storage'
import { CartButton, Link, Logo } from '../components/Navigation'
import Dialog from '../components/Dialog'
import Scene from './Scene'
import './store.css'

const qualities = ['low','medium','high']
function initialQuality() {
  const settings = read('quality')
  if (qualities.includes(settings)) return settings
  return matchMedia('(pointer:coarse)').matches || navigator.hardwareConcurrency <= 4 ? 'low' : 'medium'
}

function Joystick({ control }) {
  const stick = useRef(null)
  const active = useRef(null)
  function move(event) {
    if (event.pointerId !== active.current) return
    const bounds = event.currentTarget.getBoundingClientRect()
    const dx = event.clientX-bounds.left-bounds.width/2, dy = event.clientY-bounds.top-bounds.height/2
    const radius = bounds.width*.305
    const scale = Math.max(Math.hypot(dx,dy),radius)
    control.stick.x = dx/scale
    control.stick.y = dy/scale
    stick.current.style.transform = 'translate(' + dx*radius/scale + 'px,' + dy*radius/scale + 'px)'
    control.wake?.()
  }
  function start(event) {
    if (active.current !== null) return
    active.current = event.pointerId
    event.currentTarget.setPointerCapture(event.pointerId)
    control.interact()
    move(event)
  }
  function end(event) {
    if (active.current !== event.pointerId) return
    control.stick.x = control.stick.y = 0
    active.current = null
    stick.current.style.transform = ''
  }
  return <div className="joystick" aria-label="Movement joystick" onPointerDown={start}
    onPointerMove={move} onLostPointerCapture={end} onPointerUp={end} onPointerCancel={end}>
    <div ref={stick}><Move size={20} /></div>
  </div>
}

function Hints() {
  return <div className="tips">
    <div className="keyboard-tip"><Keyboard />WASD or arrow keys to move</div>
    <div className="touch-tip"><Move />Use the joystick to move</div>
    <div><Hand />Drag to look around</div>
    <div><MousePointerClick />Select a product to shop</div>
  </div>
}

function label(hit) {
  const p = productById[hit]
  if (p) return p.title + '  ·  ' + rupees(p.price)
  if (hit.startsWith('section:')) return 'Visit ' + categories.find(c => c.id === hit.slice(8)).title
  return { cart: 'View cart', exit: 'Exit store', checkout:'Go to checkout' }[hit]
}

export default function Store({ onFail }) {
  const { open, overlay, navigate } = useShop()
  const { items } = useCart()
  const [ready, setReady] = useState(false)
  const [panel, setPanel] = useState('')
  const [tips, setTips] = useState(() => !read('seen-tips',false))
  const [quality, setQuality] = useState(initialQuality)
  const [hover, setHover] = useState(null)
  const control = useRef({ stick:{x:0,y:0}, items:[] }).current

  function dismiss() {
    if (!tips) return
    save('seen-tips',true)
    setTips(false)
  }

  function go(id) {
    setPanel('')
    control.go?.(id)
  }

  useLayoutEffect(() => {
    control.hover = setHover
    control.interact = dismiss
    control.select = hit => {
      if (hit === 'exit') navigate('/')
      else if (hit === 'cart') open('cart')
      else if (hit === 'checkout') open('checkout')
      else if (hit.startsWith('section:')) go(hit.slice(8))
      else if (productById[hit]) open('product',productById[hit])
    }
    control.paused = !!(overlay || panel)
    if (control.paused) control.stop?.()
  })

  useLayoutEffect(() => {
    control.quality = quality
    control.resize?.()
  }, [control,quality])

  useLayoutEffect(() => {
    control.items = items.flatMap(row => Array(Math.min(6,row.qty)).fill(row.id)).slice(0,6)
    control.redrawCart?.()
  }, [control,items])

  function settings() {
    dismiss()
    setPanel('settings')
  }

  return <main className="virtual-store">
    <header className="store-header">
      <Logo />
      <div className="store-links">
        <Link className="normal-link" href="/shop"><ShoppingBag size={18} />Shop Normally</Link>
        <CartButton />
        <Link className="exit" href="/"><LogOut size={18} />Exit Store</Link>
      </div>
    </header>
    <div className="stage">
      <Scene control={control} ready={setReady} onFail={onFail} />
      {!ready && <div className="splash"><img src="/assets/logo.svg" alt="Muscle Up" />Preparing the showroom…</div>}
      {ready && <>
        <div className="store-tools">
          <button className="icon glass" title="Reset position" aria-label="Reset position" onClick={() => go('entrance')}><RotateCcw size={20} /></button>
          <button className="icon glass" title="Settings and controls" aria-label="Settings and controls" onClick={settings}><Settings2 size={21} /></button>
        </div>
        {tips && !overlay && !panel && <aside className="instructions glass">
          <button className="icon" aria-label="Dismiss controls" onClick={dismiss}><X size={17} /></button>
          <h3>Explore the store</h3>
          <Hints />
          <button className="got-it" onClick={dismiss}>Got it <Check size={16} /></button>
        </aside>}
        {!tips && hover && <div className="hover-card glass">{label(hover)}</div>}
        <Joystick control={control} />
        <div className="store-actions">
          <button className="button glass" onClick={() => { dismiss(); setPanel('categories') }}><Map size={21} />Categories</button>
          <button className="button primary" onClick={() => go('checkout')}>Checkout <ArrowRight size={19} /></button>
        </div>
      </>}
    </div>
    {panel && <Dialog name={panel === 'settings' ? 'Store settings' : 'Visit a section'} className="store-panel" close={() => setPanel('')}>
      {panel === 'settings' ? <>
        <h2>Store Settings</h2>
        <h3><Layers3 size={18} />Graphics quality</h3>
        <div className="options quality">
          {qualities.map(key => <button key={key} aria-pressed={quality===key} onClick={() => {
            setQuality(key)
            save('quality',key)
          }}>{key[0].toUpperCase() + key.slice(1)}</button>)}
        </div>
        <h3><CircleHelp size={18} />Controls</h3>
        <Hints />
        <button className="button secondary" onClick={() => go('entrance')}><RotateCcw size={18} />Reset position</button>
        <Link className="button primary" href="/shop"><ShoppingBag size={18} />Shop Normally</Link>
      </> : <>
        <h2>Visit a section</h2>
        <div className="shortcuts">
          {categories.map(category => <button key={category.id} onClick={() => go(category.rack || category.id)}>
            <img src={productById[category.image].image} alt="" />{category.title}<ChevronRight size={18} />
          </button>)}
        </div>
        <button className="button primary" onClick={() => go('checkout')}><StoreIcon size={19} />Billing counter</button>
      </>}
    </Dialog>}
  </main>
}
