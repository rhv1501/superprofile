'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { signIn } from 'next-auth/react'
import { toast } from 'react-hot-toast'
import { Loader2, ShieldCheck, AlertCircle } from 'lucide-react'

export default function MagicLinkVerifyPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [status, setStatus] = useState<'verifying' | 'error'>('verifying')

  useEffect(() => {
    const email = searchParams.get('email')
    const token = searchParams.get('token')

    if (!email || !token) {
      setStatus('error')
      toast.error('Invalid link')
      return
    }

    const verify = async () => {
      const result = await signIn('buyer-magic-link', {
        email,
        token,
        callbackUrl: '/my-library',
        redirect: false
      })

      if (result?.error) {
        setStatus('error')
        toast.error('Login failed. Link may be expired or used.')
      } else {
        toast.success('Logged in successfully!')
        router.push('/my-library')
      }
    }

    verify()
  }, [searchParams, router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f] p-4 text-white">
      <div className="w-full max-w-md bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-3xl p-10 text-center shadow-2xl">
        {status === 'verifying' ? (
          <div className="space-y-6">
            <div className="w-20 h-20 bg-violet-500/10 rounded-full flex items-center justify-center mx-auto text-violet-400">
              <Loader2 className="w-10 h-10 animate-spin" />
            </div>
            <div>
              <h1 className="text-2xl font-bold mb-2">Authenticating</h1>
              <p className="text-slate-400">Verifying your magic link, please wait...</p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto text-red-500">
              <AlertCircle className="w-10 h-10" />
            </div>
            <div>
              <h1 className="text-2xl font-bold mb-2">Verification Failed</h1>
              <p className="text-slate-400">This link is invalid or has expired.</p>
            </div>
            <button 
              onClick={() => router.push('/login')}
              className="px-8 h-12 bg-slate-800 hover:bg-slate-700 rounded-xl font-bold transition-all"
            >
              Back to Login
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
