import dbConnect from '@/lib/db/mongodb'
import { Product } from '@/lib/db/models'
import { Button } from '@/components/ui/Button'
import { formatCurrency } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { ShoppingCart, CheckCircle, ShieldCheck, Zap } from 'lucide-react'

export default async function ProductDetailPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const { id } = await params
  await dbConnect()
  const product = await Product.findById(id)

  if (!product || !product.isPublished) {
    notFound()
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12 md:py-24">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
        {/* Product Visuals */}
        <div className="space-y-6">
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 shadow-2xl">
            {product.thumbnailUrl ? (
              <Image 
                src={product.thumbnailUrl} 
                alt={product.title} 
                fill 
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Zap className="w-20 h-20 text-slate-800" />
              </div>
            )}
          </div>
          
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 text-center">
              <CheckCircle className="w-5 h-5 text-emerald-400 mx-auto mb-2" />
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Instant Access</span>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 text-center">
              <ShieldCheck className="w-5 h-5 text-violet-400 mx-auto mb-2" />
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Secure Payment</span>
            </div>
            <div className="bg-slate-900/50 p-4 rounded-2xl border border-slate-800 text-center">
              <Zap className="w-5 h-5 text-pink-400 mx-auto mb-2" />
              <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500">Lifetime Support</span>
            </div>
          </div>
        </div>

        {/* Product Details */}
        <div className="space-y-8">
          <div>
            <div className="inline-block px-3 py-1 bg-violet-600/10 text-violet-400 rounded-full text-[10px] font-bold uppercase tracking-widest border border-violet-500/20 mb-4">
              {product.type}
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-white leading-tight mb-4">
              {product.title}
            </h1>
            <div className="flex items-center gap-4">
              <span className="text-3xl font-black text-emerald-400">
                {formatCurrency(product.price)}
              </span>
              {product.comparePrice && (
                <span className="text-xl text-slate-600 line-through font-medium">
                  {formatCurrency(product.comparePrice)}
                </span>
              )}
            </div>
          </div>

          <div className="prose prose-invert max-w-none text-slate-400 leading-relaxed">
            {product.description || 'No description available for this product yet.'}
          </div>

          <div className="pt-8 space-y-4">
            <Link href={`/checkout?productId=${product.id}`}>
              <Button size="lg" className="w-full h-16 text-xl font-black rounded-2xl shadow-2xl shadow-violet-600/20 group">
                Purchase Now
                <ShoppingCart className="w-6 h-6 ml-3 group-hover:translate-x-1 transition-transform" />
              </Button>
            </Link>
            <p className="text-center text-xs text-slate-600">
              By purchasing, you agree to our terms and conditions.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
