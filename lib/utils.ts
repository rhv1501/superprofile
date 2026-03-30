export function formatCurrency(paise: number): string {
  return `₹${(paise / 100).toLocaleString('en-IN')}`
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ')
}

export function generateOrderId(): string {
  return `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
}

export function getStoreUrl(path: string = ''): string {
  const isDev = process.env.NODE_ENV === 'development'
  const domain = process.env.NEXT_PUBLIC_STORE_DOMAIN || 'mithali.com'
  const protocol = isDev ? 'http' : 'https'
  const port = isDev ? ':3000' : ''
  return `${protocol}://${domain}${port}${path}`
}

export function getAdminUrl(path: string = ''): string {
  const isDev = process.env.NODE_ENV === 'development'
  const domain = process.env.NEXT_PUBLIC_ADMIN_DOMAIN || 'admin.mithali.com'
  const protocol = isDev ? 'http' : 'https'
  const port = isDev ? ':3000' : ''
  return `${protocol}://${domain}${port}${path}`
}
