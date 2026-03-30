import dbConnect from '@/lib/db/mongodb'
import { Buyer, Order } from '@/lib/db/models'
import { formatDate } from '@/lib/utils'
import { Users, Mail, ShoppingBag } from 'lucide-react'

export default async function AdminBuyersPage() {
  await dbConnect()
  const buyers = await Buyer.find().sort({ createdAt: -1 })
  
  const buyersWithStats = await Promise.all(buyers.map(async (buyer) => {
    const orderCount = await Order.countDocuments({ 
      buyerId: buyer.id,
      status: 'PAID'
    })
    return {
      id: buyer.id,
      name: buyer.name,
      email: buyer.email,
      createdAt: buyer.createdAt,
      orderCount
    }
  }))

  const buyersList = buyersWithStats


  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight mb-1">Buyers</h2>
        <p className="text-slate-400">Total of {buyersList.length} registered customers.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {buyersList.length > 0 ? (
          buyersList.map((buyer: any) => (
            <div key={buyer.id} className="bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-3xl p-6 hover:border-slate-700 transition-all group">
              <div className="flex items-start justify-between mb-6">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-indigo-500/10">
                  {buyer.name.charAt(0)}
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 uppercase tracking-widest font-bold mb-1">Purchases</div>
                  <div className="text-2xl font-black text-white">{buyer.orderCount}</div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors uppercase tracking-tight">{buyer.name}</h3>
                  <div className="flex items-center gap-2 text-slate-400 text-sm">
                    <Mail className="w-3.5 h-3.5" />
                    {buyer.email}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800/50 flex justify-between items-center text-[10px] uppercase font-bold tracking-widest text-slate-600">
                  <span>Joined {formatDate(buyer.createdAt)}</span>
                  <button className="flex items-center gap-1 text-indigo-400 hover:text-indigo-300 transition-colors">
                    View History <ShoppingBag className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full py-24 text-center border-2 border-dashed border-slate-800 rounded-3xl">
             <Users className="w-16 h-16 mx-auto mb-4 opacity-10" />
             <p className="text-slate-500">No registered buyers yet.</p>
          </div>
        )}
      </div>
    </div>
  )
}
