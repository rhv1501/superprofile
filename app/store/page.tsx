import dbConnect from '@/lib/db/mongodb'
import { Product, StoreSettings } from '@/lib/db/models'
import { Button } from '@/components/ui/Button'
import Link from 'next/link'
import Image from 'next/image'

export default async function StorefrontPage() {
  await dbConnect()
  const settings = await StoreSettings.findOne()
  const productsList = await Product.find({
    isPublished: true,
  }).sort({ sortOrder: 1 })

  const storeName = settings?.storeName || 'My Store'

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 md:py-20">
      {/* Hero Section */}
      <div className="text-center mb-16 relative">
        <div className="absolute top-[-50px] left-1/2 -translate-x-1/2 w-64 h-64 bg-violet-600/10 blur-[80px] -z-10 rounded-full"></div>
        
        {settings?.avatarUrl ? (
          <div className="mb-6 inline-block p-1 rounded-full bg-gradient-to-tr from-violet-500 to-pink-500">
            <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-[#0a0a0f]">
              <Image 
                src={settings.avatarUrl} 
                alt={storeName} 
                fill 
                className="object-cover"
              />
            </div>
          </div>
        ) : (
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-violet-600 to-pink-600 mx-auto mb-6 flex items-center justify-center text-3xl font-bold text-white shadow-xl shadow-violet-500/20">
            {storeName.charAt(0)}
          </div>
        )}

        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">
          {storeName}
        </h1>
        <p className="text-lg md:text-xl text-slate-400 max-w-2xl mx-auto mb-8 font-medium">
          {settings?.tagline || 'Level up with my premium digital products.'}
        </p>

        {settings?.bio && (
          <p className="text-slate-500 max-w-xl mx-auto mb-10 leading-relaxed">
            {settings.bio}
          </p>
        )}

        <div className="flex flex-wrap justify-center gap-4">
          <Button variant="primary" size="lg" className="rounded-full px-8">
            Browse Products
          </Button>
          <Link href="/login">
            <Button variant="outline" size="lg" className="rounded-full px-8">
              My Library
            </Button>
          </Link>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {productsList.length > 0 ? (
          productsList.map((product) => (
            <Link key={product.id} href={`/product/${product.id}`} className="group">
              <div className="bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-2xl overflow-hidden hover:border-violet-500/50 transition-all hover:shadow-xl hover:shadow-violet-500/5 flex flex-col h-full">
                {product.thumbnailUrl && (
                  <div className="relative aspect-video w-full overflow-hidden">
                    <Image 
                      src={product.thumbnailUrl} 
                      alt={product.title} 
                      fill 
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                )}
                <div className="p-6 flex flex-col grow">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold text-white group-hover:text-violet-400 transition-colors">
                      {product.title}
                    </h3>
                    <span className="text-lg font-bold text-emerald-400">
                      ₹{(product.price / 100).toLocaleString('en-IN')}
                    </span>
                  </div>
                  <p className="text-slate-400 text-sm line-clamp-2 mb-6 grow">
                    {product.description || 'No description provided.'}
                  </p>
                  <Button variant="secondary" className="w-full group-hover:bg-violet-600 transition-colors">
                    View Details
                  </Button>
                </div>
              </div>
            </Link>
          ))
        ) : (
          <div className="col-span-full py-20 text-center border-2 border-dashed border-slate-800 rounded-3xl">
            <p className="text-slate-500 text-lg">No products available yet. Stay tuned!</p>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="mt-24 pt-12 border-t border-slate-900 text-center">
        <p className="text-slate-600 text-sm mb-4">
          Powered by Digital Creator Platform
        </p>
        <a 
          href={`https://${process.env.NEXT_PUBLIC_ADMIN_DOMAIN || 'admin.mithali.com'}/login`}
          className="text-slate-700 hover:text-slate-500 text-xs transition-colors"
        >
          Admin Login
        </a>
      </footer>
    </div>
  )
}
