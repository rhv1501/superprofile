import dbConnect from '@/lib/db/mongodb'
import { Product } from '@/lib/db/models'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'
import Link from 'next/link'
import { ArrowLeft, Save, Upload } from 'lucide-react'
import { getAdminUrl } from '@/lib/utils'
import { FileUpload } from '@/components/FileUpload'

import { ProductForm } from './ProductForm'

export default async function NewProductPage({ 
  params, 
  searchParams 
}: { 
  params: Promise<{ id?: string }>,
  searchParams: Promise<{ edit?: string }>
}) {
  const { id } = await params
  // const { edit } = await searchParams

  await dbConnect()
  const isEdit = !!id
  const product = isEdit ? await Product.findById(id) : null
  const allProducts = await Product.find({
    _id: { $ne: id || undefined }
  })

  async function handleSubmit(formData: FormData) {
    'use server'
    await dbConnect()

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const pricePaise = Math.round(parseFloat(formData.get('price') as string) * 100)
    const comparePricePaise = formData.get('comparePrice') 
      ? Math.round(parseFloat(formData.get('comparePrice') as string) * 100) 
      : null
    const type = formData.get('type') as any
    const fileUrl = formData.get('fileUrl') as string
    const thumbnailUrl = formData.get('thumbnailUrl') as string
    const isPublished = formData.get('isPublished') === 'on'
    const upsellProductId = formData.get('upsellProductId') as string || null
    
    // Cross-sell IDs (Array of strings in Mongoose)
    const crossSellIds = formData.getAll('crossSellIds') as string[]

    if (isEdit && id) {
      await Product.findByIdAndUpdate(id, {
        title,
        description,
        price: pricePaise,
        comparePrice: comparePricePaise,
        type,
        fileUrl,
        thumbnailUrl,
        isPublished,
        upsellProductId,
        crossSellIds,
      })
    } else {
      await Product.create({
        title,
        description,
        price: pricePaise,
        comparePrice: comparePricePaise,
        type,
        fileUrl,
        thumbnailUrl,
        isPublished,
        upsellProductId,
        crossSellIds,
      })
    }

    revalidatePath('/dashboard/products')
    revalidatePath('/store')
    redirect(getAdminUrl('/dashboard/products'))
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex items-center gap-4">
        <Link href="/dashboard/products">
          <button className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white transition-all">
            <ArrowLeft className="w-5 h-5" />
          </button>
        </Link>
        <h2 className="text-3xl font-extrabold text-white tracking-tight">
          {isEdit ? 'Edit Product' : 'Create New Product'}
        </h2>
      </div>

      <ProductForm 
        product={JSON.parse(JSON.stringify(product))} 
        allProducts={JSON.parse(JSON.stringify(allProducts))} 
        isEdit={isEdit} 
        handleSubmit={handleSubmit} 
      />
    </div>
  )
}
