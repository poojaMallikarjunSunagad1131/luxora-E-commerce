import { Link } from 'react-router-dom'
import { ShoppingCart } from 'lucide-react'
import { useCart } from '../context/CartContext'

const ProductCard = ({ product }) => {
  const { addItem } = useCart()

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/80 shadow-2xl shadow-black/30">
      <img src={product.image_url || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'} alt={product.name} className="h-48 w-full object-cover" />
      <div className="space-y-3 p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">{product.name}</h3>
          <span className="rounded-full bg-amber-400/20 px-3 py-1 text-sm font-medium text-amber-300">₹{product.price}</span>
        </div>
        <p className="text-sm text-slate-400">{product.description}</p>
        <div className="flex items-center justify-between text-sm text-slate-400">
          <span>{product.category}</span>
          <span>{product.stock} left</span>
        </div>
        <div className="flex gap-2">
          <Link to={`/product/${product.id}`} className="flex-1 rounded-2xl border border-white/10 bg-white/10 px-4 py-2 text-center text-sm font-medium text-white transition hover:bg-white/20">View</Link>
          <button onClick={() => addItem(product.id, 1)} className="rounded-2xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300">
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProductCard
