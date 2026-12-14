import { useState } from 'react'
import { ArrowRight, Check, CreditCard, Info, Minus, Plus, ShoppingBag, ShoppingCart, Smartphone, Trash2, Wallet } from 'lucide-react'
import { useShop } from '../context/ShopContext'
import { MAX_QTY, useCart } from '../context/CartContext'
import { categoryNames, rupees } from '../data/products'
import Dialog from './Dialog'

function Quantity({ qty, change, max = MAX_QTY }) {
  return <div className="quantity">
    <button aria-label="Decrease quantity" onClick={() => change(qty - 1)} disabled={qty <= 1}><Minus size={16} /></button>
    <output>{qty}</output>
    <button aria-label="Increase quantity" onClick={() => change(qty + 1)} disabled={qty >= max}><Plus size={16} /></button>
  </div>
}

function ProductDetails({ product }) {
  const { addToCart } = useShop()
  const { items } = useCart()
  const [qty, setQty] = useState(1)
  const [flavor, setFlavor] = useState(product.flavors[0] || '')
  const remaining = MAX_QTY - (items.find(i => i.id === product.id && i.flavor === flavor)?.qty ?? 0)
  return <div className="details">
    <div className="details-image"><img src={product.image} alt={product.name} /></div>
    <div className="details-copy">
      <div className="eyebrow">{categoryNames[product.category]}</div>
      <h2>{product.name}</h2>
      <div className="details-price">{rupees(product.price)}<span>{product.size}</span></div>
      <p>{product.description}</p>
      {!!product.flavors.length && <fieldset>
        <legend>Flavour</legend>
        <div className="options">
          {product.flavors.map(f => <button key={f} onClick={() => { setFlavor(f); setQty(1) }} aria-pressed={flavor === f}>{f}</button>)}
        </div>
      </fieldset>}
      <div className="details-buy">
        <Quantity qty={qty} change={setQty} max={remaining} />
        <button className="button primary" disabled={!remaining} onClick={() => addToCart(product, flavor, qty)}>
          <ShoppingCart size={19} />{remaining ? 'Add to Cart' : 'Cart limit reached'}
        </button>
      </div>
    </div>
  </div>
}

function Totals() {
  const { subtotal, delivery, total } = useCart()
  return <div className="totals">
    <div><span>Subtotal</span><strong>{rupees(subtotal)}</strong></div>
    <div><span>Demo delivery</span><strong>{delivery ? rupees(delivery) : 'Free'}</strong></div>
    <div><span>Total</span><strong>{rupees(total)}</strong></div>
  </div>
}

function CartItems({ editable }) {
  const { items, update } = useCart()
  return items.map(({ product, flavor, qty }, index) =>
    <div className="cart-row" key={product.id + flavor}>
      <div className="thumb"><img src={product.image} alt="" /></div>
      <div className="item">
        <h3>{product.title}</h3>
        <p>{[product.size, flavor].filter(Boolean).join(' · ')}</p>
        {editable ? <div className="cart-qty">
          <Quantity qty={qty} change={value => update(index, value)} />
          <button className="icon" aria-label={'Remove ' + product.title} onClick={() => update(index, 0)}><Trash2 size={16} /></button>
        </div> : <small>{qty} × {rupees(product.price)}</small>}
      </div>
      <div className="line-price"><strong>{rupees(qty * product.price)}</strong>
        {editable && qty > 1 && <small>{rupees(product.price)} each</small>}
      </div>
    </div>)
}

function Cart() {
  const { open } = useShop()
  const { count } = useCart()
  return <>
    <div className="dialog-head"><h2>Your Cart <span>({count})</span></h2></div>
    {count ? <>
      <div className="basket-list"><CartItems editable /></div>
      <div className="basket-actions">
        <Totals />
        <button className="button primary" onClick={() => open('checkout')}>Proceed to Checkout <ArrowRight size={19} /></button>
        <button className="text-link" onClick={() => open(null)}>Continue Shopping</button>
      </div>
    </> : <div className="empty">
      <ShoppingBag size={36} />
      <h3>Your cart is empty</h3>
      <p>Choose a product to get started.</p>
      <button className="button primary" onClick={() => open(null)}>Continue Shopping</button>
    </div>}
  </>
}

const payments = [
  ['UPI', Smartphone], ['Card', CreditCard], ['Cash on delivery', Wallet],
]

function Checkout() {
  const { open } = useShop()
  const { clear, count } = useCart()
  function submit(event) {
    event.preventDefault()
    const id = crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8, '0').toUpperCase()
    event.currentTarget.reset()
    clear()
    open('success', 'MU-' + id)
  }
  if (!count) return <>
    <div className="dialog-head"><h2>Checkout</h2></div>
    <div className="empty">
      <ShoppingBag size={36} />
      <h3>Your cart is empty</h3>
      <p>Add a product before placing a demo order.</p>
      <button className="button primary" onClick={() => open(null)}>Continue Shopping</button>
    </div>
  </>

  return <>
    <div className="dialog-head"><h2>Checkout</h2></div>
    <div className="checkout-wrap">
      <div className="demo-message"><Info size={19} />Demo only. No real payment or delivery will take place. Your details won’t be saved or sent.</div>
      <div className="checkout-columns">
        <div className="summary">
          <div><h3>Order summary</h3><button className="text-link" onClick={() => open('cart')}>Edit cart</button></div>
          <div className="summary-items"><CartItems /></div>
          <Totals />
        </div>
        <form onSubmit={submit} autoComplete="off">
          <h3>Delivery details</h3>
          <label>Full name<input required pattern=".*\S.*" title="Enter your name" autoComplete="off" maxLength={80} placeholder="Your name" /></label>
          <label>Mobile number<input type="tel" inputMode="tel" required pattern="(?:\+?91[ ]?)?[0-9]{10}" title="Enter a 10-digit mobile number, optionally starting with +91" maxLength={14} autoComplete="off" placeholder="10-digit mobile number" /></label>
          <label>Delivery address<textarea required rows="2" maxLength={300} autoComplete="off" placeholder="Street, city and PIN code"
            onChange={e => e.target.setCustomValidity(e.target.value.trim() ? '' : 'Enter a delivery address')} /></label>
          <fieldset>
            <legend>Payment method</legend>
            <div className="options payment">
              {payments.map(([method, Icon], index) => <label key={method}>
                <input type="radio" name="payment" value={method} defaultChecked={index === 0} /><Icon size={17} />{method}
              </label>)}
            </div>
          </fieldset>
          <button className="button primary" type="submit">Place Demo Order<ArrowRight size={19} /></button>
        </form>
      </div>
    </div>
  </>
}

function Confirmation({ id }) {
  const { open } = useShop()
  return <div className="confirmation">
    <div><Check size={36} /></div>
    <h2>Demo Order Placed</h2>
    <p>Your demo order ID is <strong>{id}</strong>.</p>
    <p>No payment was taken. Nothing will be shipped.</p>
    <button className="button primary" onClick={() => open(null)}>Continue Shopping</button>
  </div>
}

const titles = { cart: 'Your cart', product: 'Product details', checkout: 'Checkout', success: 'Demo order placed' }

export default function ShoppingDialogs() {
  const { overlay, open } = useShop()
  if (!overlay) return null
  const { type, data } = overlay
  return <Dialog name={titles[type]} key={type} className={type} close={() => open(null)}>
    {type === 'product' && <ProductDetails product={data} />}
    {type === 'cart' && <Cart />}
    {type === 'checkout' && <Checkout />}
    {type === 'success' && <Confirmation id={data} />}
  </Dialog>
}
