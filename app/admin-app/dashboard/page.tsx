import dbConnect from '@/lib/db/mongodb'
import { Order, Buyer, Product } from '@/lib/db/models'
import { formatCurrency, formatDate } from '@/lib/utils'
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingBag, 
  Users, 
  Package 
} from 'lucide-react'

export default async function DashboardOverview() {
  await dbConnect()

  // Fetch stats using Mongoose
  const revenueResult = await Order.aggregate([
    { $match: { status: 'PAID' } },
    { $group: { _id: null, total: { $sum: '$amount' } } }
  ])

  const totalOrders = await Order.countDocuments({ status: 'PAID' })
  const totalBuyers = await Buyer.countDocuments()
  const totalProducts = await Product.countDocuments({ isPublished: true })

  const recentOrders = await Order.find()
    .sort({ createdAt: -1 })
    .limit(5)

  const totalRevenue = revenueResult[0]?.total || 0

  const stats = [
    { name: 'Total Revenue', value: formatCurrency(totalRevenue), icon: DollarSign, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    { name: 'Paid Orders', value: totalOrders.toString(), icon: ShoppingBag, color: 'text-violet-400', bg: 'bg-violet-400/10' },
    { name: 'Total Buyers', value: totalBuyers.toString(), icon: Users, color: 'text-pink-400', bg: 'bg-pink-400/10' },
    { name: 'Live Products', value: totalProducts.toString(), icon: Package, color: 'text-blue-400', bg: 'bg-blue-400/10' },
  ]

  return (
    <div className="space-y-8 relative">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight mb-1">Dashboard</h2>
          <p className="text-slate-400">Overview of your store's performance today.</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
            <div className={`w-12 h-12 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center mb-4`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-sm font-medium text-slate-500 mb-1">{stat.name}</p>
            <h3 className="text-2xl font-bold text-white">{stat.value}</h3>
          </div>
        ))}
      </div>

      {/* Recent Orders Table */}
      <div className="bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex justify-between items-center">
          <h3 className="text-lg font-bold text-white">Recent Orders</h3>
          <button className="text-sm text-violet-400 font-medium hover:text-violet-300">View All</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-900/50">
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Order ID</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Buyer</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {recentOrders.length > 0 ? (
                recentOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="px-6 py-4 text-sm font-mono text-slate-400">#{order.id.slice(-8)}</td>
                    <td className="px-6 py-4">
                      <div className="text-sm font-medium text-white">{order.buyerName}</div>
                      <div className="text-xs text-slate-500">{order.buyerEmail}</div>
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-white">{formatCurrency(order.amount)}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        order.status === 'PAID' ? 'bg-emerald-500/10 text-emerald-400' : 
                        order.status === 'PENDING' ? 'bg-amber-500/10 text-amber-400' : 'bg-red-500/10 text-red-400'
                      }`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">{formatDate(order.createdAt)}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-slate-600 italic">No orders yet. Start selling!</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
