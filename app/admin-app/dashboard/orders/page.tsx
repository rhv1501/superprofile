import dbConnect from '@/lib/db/mongodb'
import { Order, Product } from '@/lib/db/models'
import { formatCurrency, formatDate } from '@/lib/utils'
import { ShoppingCart } from 'lucide-react'

export default async function AdminOrdersPage() {
  await dbConnect()
  const orders = await Order.find().sort({ createdAt: -1 })

  const ordersList = await Promise.all(orders.map(async (order) => {
    const itemsWithProducts = await Promise.all(order.items.map(async (item: any) => {
      const product = await Product.findById(item.productId)
      return {
        id: item._id?.toString() || item.productId,
        product: product || { title: 'Deleted Product' }
      }
    }))
    return {
      id: order.id,
      buyerName: order.buyerName,
      buyerEmail: order.buyerEmail,
      amount: order.amount,
      status: order.status,
      createdAt: order.createdAt,
      razorpayPaymentId: order.razorpayPaymentId,
      items: itemsWithProducts
    }
  }))

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight mb-1">Orders</h2>
        <p className="text-slate-400">Total of {ordersList.length} orders processed.</p>
      </div>

      <div className="bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-900/50 border-b border-slate-800">
                <th className="px-6 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Order Details</th>
                <th className="px-6 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Customer</th>
                <th className="px-6 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Products</th>
                <th className="px-6 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Amount</th>
                <th className="px-6 py-5 text-xs font-bold text-slate-500 uppercase tracking-widest">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {ordersList.length > 0 ? (
                ordersList.map((order: any) => (
                  <tr key={order.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-6">
                      <div className="text-sm font-mono text-violet-400 font-bold mb-1">#{order.id.slice(-8)}</div>
                      <div className="text-xs text-slate-500">{formatDate(order.createdAt)}</div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="text-sm font-bold text-white mb-0.5">{order.buyerName}</div>
                      <div className="text-xs text-slate-500">{order.buyerEmail}</div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="space-y-1">
                        {order.items.map((item: any) => (
                          <div key={item.id} className="text-xs text-slate-300 flex items-center gap-2">
                             <span className="w-1.5 h-1.5 rounded-full bg-slate-700"></span>
                             {item.product.title}
                          </div>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-6">
                      <div className="text-sm font-extrabold text-white">{formatCurrency(order.amount)}</div>
                      <div className="text-[10px] text-slate-600 font-mono tracking-tighter uppercase">{order.razorpayPaymentId || 'N/A'}</div>
                    </td>
                    <td className="px-6 py-6">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                        order.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 
                        order.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-red-500/10 text-red-500'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center text-slate-600">
                    <div className="flex flex-col items-center">
                      <ShoppingCart className="w-12 h-12 mb-4 opacity-10" />
                      <p>No orders found in the database.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
