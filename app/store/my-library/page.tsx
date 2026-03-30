import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import dbConnect from '@/lib/db/mongodb'
import { Order, Product } from '@/lib/db/models'
import { redirect } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import Image from 'next/image'
import Link from 'next/link'
import { formatDate } from '@/lib/utils'

export default async function LibraryPage() {
  const session = await getServerSession(authOptions)

  if (!session || session.user.role !== 'buyer') {
    redirect('/login?callbackUrl=/my-library')
  }

  await dbConnect()
  const orders = await Order.find({
    buyerId: session.user.id,
    status: 'PAID'
  }).sort({ createdAt: -1 })

  // Flatten orders into items with product info
  const purchasedItems: any[] = []
  
  for (const order of orders) {
    for (const item of order.items) {
      const product = await Product.findById(item.productId)
      if (product) {
        purchasedItems.push({
          id: `${order.id}-${product.id}`,
          createdAt: order.createdAt,
          product: product,
          order: order
        })
      }
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 md:py-20">
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-12 gap-6 text-center md:text-left">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight mb-2">My Library</h1>
          <p className="text-slate-400">Welcome back, {session.user.name}. Here are your purchases.</p>
        </div>
        <Link href="/">
          <Button variant="outline" className="rounded-full">
            Browse More Products
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {purchasedItems.length > 0 ? (
          purchasedItems.map((item) => (
            <div 
              key={item.id} 
              className="bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row gap-6 items-center"
            >
              <div className="relative w-full md:w-48 aspect-video rounded-xl overflow-hidden flex-shrink-0">
                {item.product.thumbnailUrl ? (
                  <Image 
                    src={item.product.thumbnailUrl} 
                    alt={item.product.title} 
                    fill 
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-slate-800 flex items-center justify-center">
                    <svg className="w-8 h-8 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                )}
              </div>

              <div className="flex-grow text-center md:text-left">
                <h3 className="text-xl font-bold text-white mb-1">{item.product.title}</h3>
                <p className="text-slate-500 text-sm mb-4">
                  Purchased on {formatDate(item.createdAt)} • Order #{item.order.id.slice(-8)}
                </p>
                <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                  {item.product.type === 'DOWNLOAD' ? (
                    <a href={`/api/download/${item.product.id}`} download>
                      <Button variant="primary" className="rounded-full shadow-lg shadow-emerald-500/10">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Download Product
                      </Button>
                    </a>
                  ) : (
                    <a href={item.product.fileUrl || '#'} target="_blank" rel="noopener noreferrer">
                      <Button variant="primary" className="rounded-full shadow-lg shadow-violet-500/10">
                        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                        </svg>
                        Go to Course
                      </Button>
                    </a>
                  )}
                  <Link href={`/product/${item.product.id}`}>
                    <Button variant="outline" className="rounded-full">
                      View Product Page
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-24 bg-slate-900/20 border-2 border-dashed border-slate-800 rounded-3xl">
            <div className="w-20 h-20 bg-slate-800/50 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg className="w-10 h-10 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Your library is empty</h3>
            <p className="text-slate-500 mb-8">You haven't purchased any products yet.</p>
            <Link href="/">
              <Button variant="primary" className="rounded-full px-8">
                Start Shopping →
              </Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
