import dbConnect from '@/lib/db/mongodb'
import { Product } from '@/lib/db/models'
import { Button } from '@/components/ui/Button'
import { formatCurrency, formatDate, getStoreUrl } from '@/lib/utils'
import { 
  Package, 
  Plus, 
  MoreVertical, 
  Edit, 
  Trash, 
  Eye, 
  EyeOff, 
  ExternalLink 
} from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

export default async function ProductsPage() {
  await dbConnect()
  const productsList = await Product.find().sort({ createdAt: -1 })

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight mb-1">Products</h2>
          <p className="text-slate-400">Manage your digital products, courses, and links.</p>
        </div>
        <Link href="/dashboard/products/new">
          <Button variant="primary" className="rounded-xl px-6 h-12 font-bold shadow-lg shadow-violet-500/20">
            <Plus className="w-5 h-5 mr-2" />
            Add Product
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {productsList.length > 0 ? (
          productsList.map((product: any) => (
            <div 
              key={product.id} 
              className="bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-2xl p-4 flex items-center gap-6 group hover:border-slate-700 transition-all"
            >
              {/* Product Thumbnail */}
              <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-slate-800 flex-shrink-0">
                {product.thumbnailUrl ? (
                  <Image 
                    src={product.thumbnailUrl} 
                    alt={product.title} 
                    fill 
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package className="w-8 h-8 text-slate-700" />
                  </div>
                )}
              </div>

              {/* Product Info */}
              <div className="flex-grow">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="text-lg font-bold text-white group-hover:text-violet-400 transition-colors">
                    {product.title}
                  </h3>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    product.isPublished ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-slate-500/10 text-slate-500 border border-slate-500/20'
                  }`}>
                    {product.isPublished ? 'Live' : 'Draft'}
                  </span>
                  <span className="bg-slate-800 text-slate-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-slate-700 uppercase tracking-wider">
                    {product.type}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-slate-500">
                  <span className="text-emerald-400 font-bold">{formatCurrency(product.price)}</span>
                  <span>Created on {formatDate(product.createdAt)}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <Link href={`/dashboard/products/edit/${product.id}`}>
                  <button className="p-2.5 rounded-xl bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800 transition-all">
                    <Edit className="w-5 h-5" />
                  </button>
                </Link>
                <a href={getStoreUrl(`/product/${product.id}`)} target="_blank" rel="noopener noreferrer">
                  <button className="p-2.5 rounded-xl bg-slate-800/50 text-slate-400 hover:text-white hover:bg-slate-800 transition-all">
                    <ExternalLink className="w-5 h-5" />
                  </button>
                </a>
                <button className="p-2.5 rounded-xl bg-slate-800/50 text-red-400/70 hover:text-red-400 hover:bg-red-400/10 transition-all">
                  <Trash className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="py-20 text-center border-2 border-dashed border-slate-800 rounded-3xl">
            <div className="w-16 h-16 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
              <Package className="w-8 h-8 text-slate-600" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No products yet</h3>
            <p className="text-slate-500 mb-8">Create your first digital product to start selling.</p>
            <Link href="/dashboard/products/new">
              <Button variant="primary" className="rounded-xl px-8 shadow-xl shadow-violet-500/20">
                Create Product
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
