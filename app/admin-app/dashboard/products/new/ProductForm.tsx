'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { FileUpload } from '@/components/FileUpload'
import { Save, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

interface ProductFormProps {
  product: any
  allProducts: any[]
  isEdit: boolean
  handleSubmit: (formData: FormData) => Promise<void>
}

export function ProductForm({ product, allProducts, isEdit, handleSubmit }: ProductFormProps) {
  const [productType, setProductType] = useState(product?.type || 'DOWNLOAD')

  return (
    <form action={handleSubmit} className="space-y-6 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Info */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-6">
            <Input 
              label="Product Title" 
              name="title" 
              defaultValue={product?.title} 
              required 
              placeholder="e.g. Masterclass on Digital Marketing"
            />
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-400 ml-1">Description</label>
              <textarea 
                name="description"
                defaultValue={product?.description || ''}
                className="w-full rounded-2xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 focus:ring-2 focus:ring-violet-500/50 min-h-[200px]"
              />
            </div>
          </section>

          <section className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-6">
            <h3 className="text-lg font-bold text-white">Pricing & Type</h3>
            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="Price (INR)" 
                name="price" 
                type="number" 
                step="0.01"
                defaultValue={product ? product.price / 100 : ''} 
                required 
              />
              <Input 
                label="Compare Price (Optional)" 
                name="comparePrice" 
                type="number" 
                step="0.01"
                defaultValue={product?.comparePrice ? product.comparePrice / 100 : ''} 
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-slate-400 ml-1">Product Type</label>
              <select 
                name="type"
                value={productType}
                onChange={(e) => setProductType(e.target.value)}
                className="w-full h-11 rounded-xl border border-slate-800 bg-slate-900 px-4 text-sm text-slate-100 focus:ring-2 focus:ring-violet-500/50 appearance-none"
              >
                <option value="DOWNLOAD">Digital Download (PDF, Zip)</option>
                <option value="LINK">External Link / Access</option>
                <option value="COURSE">Online Course</option>
              </select>
            </div>
          </section>

          <section className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-6">
            <h3 className="text-lg font-bold text-white">Assets</h3>
            <FileUpload 
              label="Thumbnail Image" 
              name="thumbnailUrl" 
              defaultValue={product?.thumbnailUrl || ''} 
              accept="image/*"
            />
            
            {productType === 'DOWNLOAD' ? (
              <FileUpload 
                label="Digital Asset / File" 
                name="fileUrl" 
                defaultValue={product?.fileUrl || ''} 
              />
            ) : (
              <Input 
                label={productType === 'COURSE' ? 'Course URL' : 'External Access URL'} 
                name="fileUrl" 
                defaultValue={product?.fileUrl || ''} 
                placeholder="https://example.com/access"
                required
              />
            )}
          </section>
        </div>

        {/* Sidebar / Upsells */}
        <div className="space-y-6">
          <section className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-white">Status</label>
              <input 
                type="checkbox" 
                name="isPublished" 
                defaultChecked={product ? product.isPublished : true}
                className="w-5 h-5 accent-violet-600"
              />
            </div>
            <p className="text-xs text-slate-500 italic">Published products are visible on the storefront.</p>
          </section>

          <section className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-6">
            <h3 className="text-sm font-bold text-white">Upsell Post-Purchase</h3>
            <select 
              name="upsellProductId"
              defaultValue={product?.upsellProductId || ''}
              className="w-full h-10 rounded-lg border border-slate-800 bg-slate-900 px-3 text-xs text-slate-100 focus:ring-2 focus:ring-violet-500/50"
            >
              <option value="">None</option>
              {allProducts.map((p: any) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </select>
          </section>

          <section className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 space-y-6">
            <h3 className="text-sm font-bold text-white">Cross-sell Recommendations</h3>
            <div className="max-h-40 overflow-y-auto space-y-2 pr-2 custom-scrollbar">
              {allProducts.map((p: any) => (
                <label key={p.id} className="flex items-center gap-2 text-xs text-slate-400 hover:text-slate-200 cursor-pointer">
                  <input 
                    type="checkbox" 
                    name="crossSellIds" 
                    value={p.id}
                    defaultChecked={product?.crossSellIds?.includes(p.id)}
                    className="accent-pink-600"
                  />
                  {p.title}
                </label>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="flex justify-end pt-4 gap-4 bg-[#0a0a0f]/80 backdrop-blur-md sticky bottom-0 py-4 border-t border-slate-800 -mx-4 px-4">
        <Link href="/dashboard/products">
          <Button variant="outline" type="button" className="px-8 rounded-xl h-12">Cancel</Button>
        </Link>
        <Button type="submit" className="px-10 h-12 text-lg font-bold rounded-xl shadow-xl shadow-violet-500/20">
          <Save className="w-5 h-5 mr-2" />
          {isEdit ? 'Update Product' : 'Create Product'}
        </Button>
      </div>
    </form>
  )
}
