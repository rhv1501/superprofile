'use client'

import { Suspense, useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { toast } from 'react-hot-toast'
import Link from 'next/link'

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/my-library'
  
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState<'magic-link' | 'password'>('magic-link')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleMagicLink = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/auth/magic-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error)

      toast.success('Login link sent! Please check your email.')
    } catch (error: any) {
      toast.error(error.message || 'Failed to send magic link')
    } finally {
      setLoading(false)
    }
  }

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const result = await signIn('buyer-credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        toast.error('Invalid email or password')
      } else {
        toast.success('Welcome back!')
        router.push(callbackUrl)
        router.refresh()
      }
    } catch (error) {
      toast.error('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {mode === 'magic-link' ? (
        <form onSubmit={handleMagicLink} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="mithali@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button
            type="submit"
            className="w-full h-12 text-lg font-semibold mt-2"
            isLoading={loading}
          >
            Send Login Link
          </Button>
          <button 
            type="button" 
            onClick={() => setMode('password')}
            className="w-full text-xs text-slate-500 hover:text-slate-300 transition-colors"
          >
            I have a password
          </button>
        </form>
      ) : (
        <form onSubmit={handlePasswordLogin} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            placeholder="mithali@example.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Password"
            type="password"
            placeholder="••••••••"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button
            type="submit"
            className="w-full h-12 text-lg font-semibold mt-2"
            isLoading={loading}
          >
            Log In
          </Button>
          <button 
            type="button" 
            onClick={() => setMode('magic-link')}
            className="w-full text-xs text-slate-500 hover:text-slate-300 transition-colors"
          >
            Send me a login link instead
          </button>
        </form>
      )}
    </div>
  )
}

export default function BuyerLoginPage() {

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f] p-4 relative overflow-hidden">
      {/* Background Blobs */}
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-violet-600/10 blur-[120px] rounded-full"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-pink-600/10 blur-[120px] rounded-full"></div>

      <div className="w-full max-w-md relative">
        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-white mb-2 tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-pink-400">
              Access My Library
            </h1>
            <p className="text-slate-400 text-sm">Enter your email to view your purchases</p>
          </div>

          <Suspense fallback={
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          }>
            <LoginForm />
          </Suspense>

          <footer className="mt-8 pt-6 border-t border-slate-800/50 text-center">
            <p className="text-sm text-slate-400">
              Don't have an account?{' '}
              <Link href="/register" className="text-violet-400 font-semibold hover:text-violet-300">
                Sign Up
              </Link>
            </p>
          </footer>
        </div>
      </div>
    </div>
  )
}
