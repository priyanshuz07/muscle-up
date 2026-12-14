import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowDownWideNarrow, Box, ChevronDown, Search, SearchX, X } from 'lucide-react'
import { categories, categoryNames, products } from '../data/products'
import ProductCard from '../components/ProductCard'
import { Link } from '../components/Navigation'

const sorts = { featured: 'Featured', asc: 'Price: Low to high', desc: 'Price: High to low' }

export default function Shop() {
  const params = new URLSearchParams(location.search)
  const [filters, setFilters] = useState(() => ({
    q: params.get('q') || '',
    category: Object.hasOwn(categoryNames, params.get('category')) ? params.get('category') : '',
    sort: Object.hasOwn(sorts, params.get('sort')) ? params.get('sort') : 'featured',
  }))
  const { q, category, sort } = filters
  const chips = useRef(null)
  useLayoutEffect(() => {
    const row = chips.current
    const active = row.querySelector('[aria-pressed=true]')
    if (active && row.scrollWidth > row.clientWidth) {
      const left = active.getBoundingClientRect().left - row.getBoundingClientRect().left
      if (left < 0 || left + active.offsetWidth > row.clientWidth) {
        row.scrollLeft += left + (active.offsetWidth - row.clientWidth) / 2
      }
    }
  }, [category])
  function filter(change) {
    const values = { ...filters, ...change }
    setFilters(values)
    const query = new URLSearchParams()
    for (const [key, value] of Object.entries(values)) {
      if (value && value !== 'featured') query.set(key, value)
    }
    history.replaceState({}, '', '/shop' + (query.size ? '?' + query : ''))
  }

  const results = products.filter(p => {
    const text = [p.name, categoryNames[p.category], p.size, ...p.flavors].join(' ').toLowerCase()
    return (!category || category === p.category) && q.trim().toLowerCase().split(/\s+/).every(term => text.includes(term))
  })
  if (sort !== 'featured') results.sort((a, b) => (sort === 'asc' ? 1 : -1) * (a.price - b.price))

  return <main className="wrap catalog">
    <div className="section-heading">
      <h1>Shop <span>Products</span></h1>
      <Link className="button secondary compact" href="/store"><Box size={19} className="lime" />3D Store</Link>
    </div>
    <div className="tools">
      <div className="search">
        <Search size={21} />
        <input type="text" autoFocus={params.has('search')} value={q} placeholder="Search products or flavours" aria-label="Search products"
               onChange={e => filter({ q: e.target.value })} />
        {q && <button onClick={() => filter({ q: '' })} className="icon" aria-label="Clear search"><X size={18} /></button>}
      </div>
      <label className="sort"><ArrowDownWideNarrow size={19} />
        <span>{sorts[sort]}</span>
        <select aria-label="Sort products" value={sort} onChange={e => filter({ sort: e.target.value })}>
          {Object.entries(sorts).map(([key, name]) => <option value={key} key={key}>{name}</option>)}
        </select>
        <ChevronDown size={17} />
      </label>
    </div>
    <div className="filters" ref={chips}>
      {[{ id: '', title: 'All products' }, ...categories].map(c => <button key={c.id} onClick={() => filter({ category: c.id })} aria-pressed={category === c.id}>{c.title}</button>)}
    </div>
    <p role="status" className="result-count">{results.length} {results.length === 1 ? 'product' : 'products'}</p>
    {results.length ? <div className="product-grid">
      {results.map(p => <ProductCard key={p.id} product={p} />)}
    </div> : <div className="empty">
      <SearchX size={36} />
      <h2>No products found</h2>
      <button className="button secondary" onClick={() => filter({ category: '', q: '' })}>Clear filters</button>
    </div>}
  </main>
}
