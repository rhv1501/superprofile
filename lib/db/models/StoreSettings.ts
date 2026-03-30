import mongoose, { Schema, Document, model, models } from 'mongoose';

export interface IStoreSettings extends Document {
  storeName: string;
  slug: string;
  tagline?: string;
  bio?: string;
  avatarUrl?: string;
  bannerUrl?: string;
  brandColor: string;
  accentColor: string;
  metaPixelId?: string;
  gtmId?: string;
  ga4Id?: string;
  ogImageUrl?: string;
  emailFromName: string;
  emailFromAddress?: string;
  socialInstagram?: string;
  socialYoutube?: string;
  socialTwitter?: string;
  socialLinkedin?: string;
  createdAt: Date;
  updatedAt: Date;
}

const StoreSettingsSchema = new Schema<IStoreSettings>({
  storeName: { type: String, default: 'My Store' },
  slug: { type: String, default: 'store', unique: true },
  tagline: String,
  bio: String,
  avatarUrl: String,
  bannerUrl: String,
  brandColor: { type: String, default: '#7c3aed' },
  accentColor: { type: String, default: '#db2777' },
  metaPixelId: String,
  gtmId: String,
  ga4Id: String,
  ogImageUrl: String,
  emailFromName: { type: String, default: 'My Store' },
  emailFromAddress: String,
  socialInstagram: String,
  socialYoutube: String,
  socialTwitter: String,
  socialLinkedin: String,
}, { timestamps: true });

export const StoreSettings = models.StoreSettings || model<IStoreSettings>('StoreSettings', StoreSettingsSchema);
