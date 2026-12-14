import { Plus } from 'lucide-react'
import { useShop } from '../context/ShopContext'
import { rupees } from '../data/products'

export default function ProductCard({ product }) {
  const { open, addToCart } = useShop()
  return <article className="product-card">
    <button className="product-info" onClick={() => open('product', product)} aria-label={product.name + ', view details'}>
      <span className="product-art">
        <img src={product.image} loading="lazy" alt="" />
      </span>
      <span className="product-size">{product.size}</span>
      <h3>{product.title}</h3>
    </button>
    <div className="product-buy">
      <strong>{rupees(product.price)}</strong>
      <button onClick={() => addToCart(product)} aria-label={'Add ' + product.title + ' to cart'}>
        <Plus size={17} /><span>Add to cart</span>
      </button>
    </div>
  </article>
}
