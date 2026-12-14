import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Box, ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react'
import { Link } from '../components/Navigation'
import ProductCard from '../components/ProductCard'
import { productById, sections } from '../data/products'
import { useShop } from '../context/ShopContext'

const featured = [
  ['premium-whey', 'creatine', 'pre-workout', 'shaker'],
  ['mass-gainer', 'whey-isolate', 'bcaa', 'bar-pack'],
  ['plant-protein', 'multivitamin', 'chocolate-whey', 'gloves'],
]

function Hero() {
  const { open } = useShop()
  return <section className="hero">
    <div className="hero-visual">
      <img src="/assets/showroom.webp" width="1536" height="1024" fetchPriority="high" alt="Muscle Up whey, creatine and shaker in the showroom" />
      {['creatine','premium-whey','shaker'].map(id =>
        <button key={id} className={'hotspot ' + id} onClick={() => open('product', productById[id])}
                aria-label={'View ' + productById[id].title} />)}
    </div>
    <div className="wrap hero-inner">
      <div className="hero-copy">
        <div className="eyebrow"><i className="slashes" />Fuel Your Strength.</div>
        <h1><span>Experience a</span> <span>New Way to</span> <span>Shop Fitness.</span></h1>
        <p>Step inside our virtual supplement store. Explore products in 3D or shop the classic way.</p>
        <div className="hero-buttons">
          <Link className="button primary" href="/store"><Box size={22} />Enter 3D Store<ArrowRight className="arrow" size={20} /></Link>
          <Link className="button secondary" href="/shop"><ShoppingBag size={20} />Shop Normally</Link>
        </div>
      </div>
    </div>
  </section>
}

export default function Home() {
  const [slide, setSlide] = useState(0)
  const move = step => setSlide((slide + featured.length + step) % featured.length)
  return <main>
    <Hero />
    <div className="wrap collections">
      <section>
        <div className="section-heading">
          <h2>Shop by Category</h2>
          <Link className="all-link" href="/shop">View all <ArrowRight size={18} /></Link>
        </div>
        <div className="category-grid">
          {sections.map(c => <Link href={'/shop?category=' + c.id} key={c.id} className={'category-tile tile-' + c.id} aria-label={c.title}>
            <img alt="" src={productById[c.image].image} />
            <h3>{c.lines[0]}<br />{c.lines[1]}</h3>
            <ArrowUpRight size={22} />
          </Link>)}
        </div>
      </section>
      <section>
        <div className="section-heading">
          <h2>Featured Products</h2>
          <div className="carousel-controls">
            <button onClick={() => move(-1)} aria-label="Previous products"><ChevronLeft size={19} /></button>
            <button onClick={() => move(1)} aria-label="Next products"><ChevronRight size={19} /></button>
          </div>
        </div>
        <div className="product-grid" aria-live="polite">
          {featured[slide].map(id => <ProductCard key={id} product={productById[id]} />)}
        </div>
      </section>
    </div>
  </main>
}
