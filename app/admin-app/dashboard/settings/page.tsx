import dbConnect from '@/lib/db/mongodb'
import { StoreSettings } from '@/lib/db/models'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { redirect } from 'next/navigation'
import { revalidatePath } from 'next/cache'

export default async function SettingsPage() {
  await dbConnect()
  const settings = await StoreSettings.findOne()

  async function updateSettings(formData: FormData) {
    'use server'
    await dbConnect()
    
    const storeName = formData.get('storeName') as string
    const tagline = formData.get('tagline') as string
    const bio = formData.get('bio') as string
    const metaPixelId = formData.get('metaPixelId') as string
    const gtmId = formData.get('gtmId') as string
    const brandColor = formData.get('brandColor') as string

    await StoreSettings.findOneAndUpdate({}, {
      storeName,
      tagline,
      bio,
      metaPixelId,
      gtmId,
      brandColor,
    }, { upsert: true })

    revalidatePath('/dashboard/settings')
    revalidatePath('/store')
  }

  return (
    <div className="max-w-4xl space-y-10 pb-20">
      <div>
        <h2 className="text-3xl font-extrabold text-white tracking-tight mb-1">Settings</h2>
        <p className="text-slate-400">Customize your storefront and tracking pixels.</p>
      </div>

      <form action={updateSettings} className="space-y-8">
        {/* Branding Section */}
        <section className="bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-3xl p-8 space-y-6">
          <h3 className="text-xl font-bold text-white flex items-center gap-2">
            Store Branding
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input 
              label="Store Name" 
              name="storeName" 
              defaultValue={settings?.storeName} 
              required 
            />
            <Input 
              label="Brand Color" 
              name="brandColor" 
              type="color" 
              defaultValue={settings?.brandColor} 
              className="h-11 p-1"
            />
          </div>
          <Input 
            label="Tagline" 
            name="tagline" 
            defaultValue={settings?.tagline || ''} 
            placeholder="Level up your digital game" 
          />
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-400 ml-1">Bio</label>
            <textarea 
              name="bio"
              defaultValue={settings?.bio || ''}
              className="w-full rounded-2xl border border-slate-800 bg-slate-900/50 px-4 py-3 text-sm text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-violet-500/50 min-h-[120px] transition-all"
              placeholder="Tell your audience about yourself..."
            />
          </div>
        </section>

        {/* Marketing & Ads Section */}
        <section className="bg-slate-900/40 backdrop-blur-sm border border-slate-800 rounded-3xl p-8 space-y-6">
          <h3 className="text-xl font-bold text-white">Ad Tracking (Meta & Google)</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input 
              label="Meta Pixel ID" 
              name="metaPixelId" 
              defaultValue={settings?.metaPixelId || ''} 
              placeholder="e.g. 123456789012345" 
            />
            <Input 
              label="Google Tag Manager ID" 
              name="gtmId" 
              defaultValue={settings?.gtmId || ''} 
              placeholder="e.g. GTM-XXXXXXX" 
            />
          </div>
          <p className="text-xs text-slate-500 leading-relaxed italic">
            Adding these IDs will automatically inject the scripts into your public storefront and track events like PageView, AddToCart, and Purchase.
          </p>
        </section>

        <div className="flex justify-end pt-4">
          <Button type="submit" className="px-10 h-12 text-lg font-bold rounded-2xl shadow-xl shadow-violet-500/20">
            Save Changes
          </Button>
        </div>
      </form>
    </div>
  )
}
