import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-options'
import dbConnect from '@/lib/db/mongodb'
import { Product, Order } from '@/lib/db/models'
import fs from 'fs'
import path from 'path'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const { productId } = await params
    const session = await getServerSession(authOptions)

    if (!session || (session.user.role !== 'buyer' && session.user.role !== 'admin')) {
      return new NextResponse('Unauthorized', { status: 401 })
    }

    await dbConnect()
    
    const isAdmin = session.user.role === 'admin'
    
    // Verify ownership for buyers
    if (!isAdmin) {
      const order = await Order.findOne({
        buyerId: session.user.id,
        status: 'PAID',
        'items.productId': productId
      })

      if (!order) {
        return new NextResponse('Not purchased', { status: 403 })
      }
    }

    const product = await Product.findById(productId)

    if (!product || !product.fileUrl) {
      return new NextResponse('No file available', { status: 404 })
    }

    // If it's an external link, just redirect
    if (product.type === 'LINK' && product.fileUrl) {
      return NextResponse.redirect(new URL(product.fileUrl))
    }

    // Handle both external (Vercel Blob/Google Drive) and local URLs
    if (product.fileUrl) {
      if (product.fileUrl.startsWith('http')) {
        return NextResponse.redirect(new URL(product.fileUrl))
      }
      
      // Local file fallback (legacy)
      const fileName = product.fileUrl.startsWith('/uploads/') 
        ? product.fileUrl.replace('/uploads/', '') 
        : product.fileUrl
        
      const filePath = path.join(process.cwd(), 'public', 'uploads', fileName)
      
      if (fs.existsSync(filePath)) {
        const fileBuffer = fs.readFileSync(filePath)
        const ext = path.extname(fileName).toLowerCase()
        const contentType = ext === '.pdf' ? 'application/pdf' : 'application/octet-stream'
        
        return new NextResponse(fileBuffer, {
          headers: {
            'Content-Type': contentType,
            'Content-Disposition': `attachment; filename="${product.title.replace(/\s+/g, '_')}${ext}"`,
          },
        })
      }
    }

    return new NextResponse('File not found on server', { status: 404 })
  } catch (error) {
    console.error('Download error:', error)
    return new NextResponse('Internal Server Error', { status: 500 })
  }
}
