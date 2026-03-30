import mongoose, { Schema, Document, model, models } from 'mongoose';

export interface IVerificationToken extends Document {
  email: string;
  token: string;
  expiresAt: Date;
  used: boolean;
  type: string; // 'magic-link' | 'password-reset'
  createdAt: Date;
}

const VerificationTokenSchema = new Schema<IVerificationToken>({
  email: { type: String, required: true },
  token: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true },
  used: { type: Boolean, default: false },
  type: { type: String, default: 'magic-link' },
}, { timestamps: true });

// TTL index to automatically delete expired tokens
VerificationTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const VerificationToken = models.VerificationToken || model<IVerificationToken>('VerificationToken', VerificationTokenSchema);
