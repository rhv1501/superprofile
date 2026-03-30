import mongoose, { Schema, Document, model, models } from 'mongoose';

export interface IProduct extends Document {
  title: string;
  description?: string;
  price: number; // in paise
  comparePrice?: number;
  type: 'DOWNLOAD' | 'LINK' | 'COURSE';
  fileUrl?: string;
  fileKey?: string;
  thumbnailUrl?: string;
  isPublished: boolean;
  isFeatured: boolean;
  sortOrder: number;
  upsellProductId?: string; // Reference to another Product ID (Mongoose ObjectId as string)
  crossSellIds: string[]; // Array of strings (Mongoose ObjectId)
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>({
  title: { type: String, required: true },
  description: String,
  price: { type: Number, required: true },
  comparePrice: Number,
  type: { type: String, enum: ['DOWNLOAD', 'LINK', 'COURSE'], default: 'DOWNLOAD' },
  fileUrl: String,
  fileKey: String,
  thumbnailUrl: String,
  isPublished: { type: Boolean, default: false },
  isFeatured: { type: Boolean, default: false },
  sortOrder: { type: Number, default: 0 },
  upsellProductId: String,
  crossSellIds: [String],
}, { timestamps: true });

export const Product = models.Product || model<IProduct>('Product', ProductSchema);
