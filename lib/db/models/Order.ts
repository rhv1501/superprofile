import mongoose, { Schema, Document, model, models } from 'mongoose';

export interface IOrder extends Document {
  razorpayOrderId: string;
  razorpayPaymentId?: string;
  razorpaySignature?: string;
  amount: number;
  currency: string;
  status: 'PENDING' | 'PAID' | 'FAILED' | 'REFUNDED';
  buyerEmail: string;
  buyerName: string;
  receiptSent: boolean;
  buyerId?: string; // Reference to Buyer
  items: {
    productId: string;
    price: number;
    isUpsell: boolean;
  }[];
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>({
  razorpayOrderId: { type: String, required: true, unique: true },
  razorpayPaymentId: String,
  razorpaySignature: String,
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['PENDING', 'PAID', 'FAILED', 'REFUNDED'], default: 'PENDING' },
  buyerEmail: { type: String, required: true },
  buyerName: { type: String, required: true },
  receiptSent: { type: Boolean, default: false },
  buyerId: String,
  items: [{
    productId: { type: String, required: true },
    price: { type: Number, required: true },
    isUpsell: { type: Boolean, default: false },
  }],
}, { timestamps: true });

export const Order = models.Order || model<IOrder>('Order', OrderSchema);
