import dbConnect from '@/lib/db/mongodb'
import { Product } from '@/lib/db/models'
import { Button } from '@/components/ui/Button'
import { formatCurrency } from '@/lib/utils'
import Link from 'next/link'
import Image from 'next/image'
import { CheckCircle2, Download, ExternalLink, ArrowRight } from 'lucide-react'
import { TrackEvent } from '@/components/tracking/TrackEvent'

export default async function ThankYouPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ orderId: string, productId: string }> 
}) {
  const { orderId, productId } = await searchParams
  await dbConnect()
  
  const product = await Product.findById(productId)
  const upsell = product?.upsellProductId ? await Product.findById(product.upsellProductId) : null

  // Fetch cross-sells if no upsell is set
  const crossSells = upsell ? [] : await Product.find({
    isPublished: true,
    _id: { $ne: productId }
  }).limit(3)

  return (
    <div className="max-w-4xl mx-auto px-4 py-16 md:py-24">
      <TrackEvent 
        event="purchase" 
        data={{ 
          orderId: orderId, 
          value: product?.price || 0, 
          productIds: [productId] 
        }} 
      />
      {/* Success Banner */}
      <div className="text-center mb-16">
        <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-6 text-emerald-400">
          <CheckCircle2 className="w-12 h-12" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-4">
          Payment Successful! 🎉
        </h1>
        <p className="text-lg text-slate-400 max-w-xl mx-auto">
          Thank you for your purchase. We've sent a receipt to your email.
          You can access your product below.
        </p>
      </div>

      {/* Main Action Call */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 mb-16 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-violet-600/5 blur-[80px] -z-10"></div>
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="text-center md:text-left">
            <h2 className="text-2xl font-bold text-white mb-2">{product?.title}</h2>
            <p className="text-slate-400 text-sm mb-0">Your product is ready for access.</p>
          </div>
          <div className="flex gap-4">
            {product?.type === 'DOWNLOAD' ? (
              <a href={`/api/download/${product.id}`} download>
                <Button className="rounded-full px-8 h-12 font-bold shadow-lg shadow-emerald-500/10 bg-emerald-600 hover:bg-emerald-500">
                  <Download className="w-5 h-5 mr-2" />
                  Download Product
                </Button>
              </a>
            ) : (
              <Link href={product?.fileUrl || '#'}>
                <Button className="rounded-full px-8 h-12 font-bold">
                  <ExternalLink className="w-5 h-5 mr-2" />
                  Access Content
                </Button>
              </Link>
            )}
            <Link href="/my-library">
              <Button variant="outline" className="rounded-full px-8 h-12">
                My Library
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Upsell Section */}
      {upsell && (
        <div className="pt-12 border-t border-slate-900">
          <div className="flex items-center justify-between mb-10">
            <div>
              <span className="bg-pink-500/10 text-pink-400 text-[10px] font-bold px-3 py-1 rounded-full border border-pink-500/20 uppercase tracking-widest mb-3 inline-block">
                Wait! Special Offer
              </span>
              <h2 className="text-3xl font-bold text-white">One-time upgrade available...</h2>
            </div>
            <ArrowRight className="w-8 h-8 text-slate-700 hidden md:block" />
          </div>

          <div className="bg-gradient-to-br from-slate-900 to-indigo-950/30 border border-violet-500/30 rounded-3xl p-1 md:p-2">
            <div className="bg-slate-950/80 rounded-[1.4rem] p-6 md:p-10 flex flex-col md:flex-row gap-10 items-center">
              <div className="relative w-full md:w-64 aspect-square rounded-2xl overflow-hidden shadow-2xl">
                {upsell.thumbnailUrl ? (
                  <Image src={upsell.thumbnailUrl} alt={upsell.title} fill className="object-cover" />
                ) : (
                  <div className="w-full h-full bg-slate-800"></div>
                )}
              </div>
              <div className="flex-grow text-center md:text-left">
                <h3 className="text-2xl font-bold text-white mb-4">{upsell.title}</h3>
                <p className="text-slate-400 mb-8 max-w-lg leading-relaxed">
                  {upsell.description?.slice(0, 150)}...
                </p>
                <div className="flex flex-col md:flex-row items-center gap-6">
                  <Link href={`/checkout?productId=${upsell.id}`}>
                    <Button variant="primary" size="lg" className="rounded-xl px-12 h-14 font-extrabold text-lg">
                      Add to My Order for {formatCurrency(upsell.price)}
                    </Button>
                  </Link>
                  <span className="text-slate-500 text-sm italic">Limited time offer</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cross-Sell Fallback */}
      {!upsell && crossSells.length > 0 && (
        <div className="pt-12 border-t border-slate-900">
          <h2 className="text-2xl font-bold text-white mb-8">Other products you'll love...</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {crossSells.map((p: any) => (
              <Link key={p.id} href={`/product/${p.id}`}>
                <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 hover:border-violet-500/30 transition-all group">
                  <div className="relative aspect-video rounded-xl overflow-hidden mb-4 bg-slate-800">
                    {p.thumbnailUrl && <Image src={p.thumbnailUrl} alt={p.title} fill className="object-cover group-hover:scale-105 transition-transform" />}
                  </div>
                  <h3 className="font-bold text-white mb-1 group-hover:text-violet-400 transition-colors text-sm">{p.title}</h3>
                  <p className="text-emerald-400 font-bold text-xs">{formatCurrency(p.price)}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
