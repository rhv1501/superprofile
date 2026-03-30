import { getServerSession } from 'next-auth'
import { authOptions } from './auth-options'
import dbConnect from './db/mongodb'
import { StoreSettings } from './db/models'

export async function getStoreSettings() {
  await dbConnect()
  const settings = await StoreSettings.findOne()
  return settings
}

export async function getAdminSession() {
  const session = await getServerSession(authOptions)
  if (!session || session.user?.role !== 'admin') {
    return null
  }
  return session
}
