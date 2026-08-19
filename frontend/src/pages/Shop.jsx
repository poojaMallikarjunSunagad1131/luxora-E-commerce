import { useEffect, useState } from 'react'
import ProductCard from '../components/ProductCard'
import { getProducts } from '../services/api'

const Shop = () => {
  const [products, setProducts] = useState([])

  useEffect(() => {
    getProducts().then((res) => setProducts(res.data))
  }, [])

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] border border-white/10 bg-slate-900/80 p-8">
        <h1 className="text-3xl font-semibold text-white">Shop Luxora</h1>
        <p className="mt-2 text-slate-400">Browse premium picks for everyday luxury.</p>
      </div>
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {products.map((product) => <ProductCard key={product.id} product={product} />)}
      </div>
    </div>
  )
}

export default Shop
