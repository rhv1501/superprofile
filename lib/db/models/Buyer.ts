import mongoose, { Schema, Document, model, models } from 'mongoose';

export interface IBuyer extends Document {
  email: string;
  passwordHash?: string;
  name: string;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BuyerSchema = new Schema<IBuyer>({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: false },
  name: { type: String, required: true },
  isVerified: { type: Boolean, default: false },
}, { timestamps: true });

export const Buyer = models.Buyer || model<IBuyer>('Buyer', BuyerSchema);
