import 'server-only'

import { cookies } from 'next/headers'
import type { NextResponse } from 'next/server'
import { JWTAuthentication, type AuthCollectionSlug } from 'payload'
import type { User } from '@/payload-types'
import { getPayloadClient } from '@/lib/payload'

const APP_SESSION_COOKIE = 'app-session'
const STAFF_EMAIL = 'staff@umbrella.travel'

function sessionCookieOptions() {
  const secureContext =
    process.env.NODE_ENV === 'production' || Boolean(process.env.FIGMA_PUBLIC_URL)

  return {
    httpOnly: true,
    maxAge: 8 * 60 * 60,
    partitioned: secureContext,
    path: '/',
    sameSite: secureContext ? ('none' as const) : ('lax' as const),
    secure: secureContext,
  }
}

export function createAppAuth(appUserCollection: AuthCollectionSlug) {
  return {
    async login(password: string) {
      const payload = await getPayloadClient()
      const result = await payload.login({
        collection: appUserCollection,
        data: {
          email: STAFF_EMAIL,
          password,
        },
        overrideAccess: false,
      })

      if (!result.token || result.user?.collection !== appUserCollection) {
        return null
      }

      return {
        token: result.token,
        user: result.user as User,
      }
    },

    setSession(response: NextResponse, token: string) {
      response.cookies.set(APP_SESSION_COOKIE, token, sessionCookieOptions())
      return response
    },

    async logout() {
      const cookieStore = await cookies()
      cookieStore.delete(APP_SESSION_COOKIE)
    },

    async currentUser(): Promise<User | null> {
      const token = (await cookies()).get(APP_SESSION_COOKIE)?.value
      if (!token) return null

      const payload = await getPayloadClient()
      const authHeaders = new Headers({
        Authorization: `JWT ${token}`,
      })
      const { user } = await JWTAuthentication({
        canSetHeaders: false,
        headers: authHeaders,
        payload,
        strategyName: 'app-users-jwt',
      })

      if (!user || user.collection !== appUserCollection) return null
      return user as User
    },
  }
}

export const appAuth = createAppAuth('users')
