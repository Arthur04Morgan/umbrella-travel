import 'server-only'

import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import type { NextResponse } from 'next/server'
import { getDb, verifyPassword } from './db'
import type { StaffUser } from './types'

const APP_SESSION_COOKIE = 'app-session'
const STAFF_EMAIL = 'staff@umbrella.travel'
const SESSION_TTL_SECONDS = 8 * 60 * 60

function getSessionSecret(): string {
  return process.env.SESSION_SECRET || 'umbrella-travel-local-dev-secret-change-in-production'
}

function signToken(payload: { sub: string; email: string; name: string; roles: string[]; exp: number }): string {
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url')
  const sig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(body)
    .digest('base64url')
  return `${body}.${sig}`
}

function verifyToken(token: string): StaffUser | null {
  const parts = token.split('.')
  if (parts.length !== 2) return null
  const [body, sig] = parts
  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(body)
    .digest('base64url')

  const sigBuf = Buffer.from(sig, 'utf8')
  const expectedBuf = Buffer.from(expectedSig, 'utf8')
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null
  }

  try {
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as {
      sub: string
      email: string
      name: string
      roles: string[]
      exp: number
    }
    if (!decoded.exp || Date.now() / 1000 > decoded.exp) return null
    return {
      id: decoded.sub,
      email: decoded.email,
      name: decoded.name,
      roles: decoded.roles,
    }
  } catch {
    return null
  }
}

function sessionCookieOptions() {
  const secureCookie =
    process.env.COOKIE_SECURE === 'true' ||
    Boolean(process.env.VERCEL) ||
    Boolean(process.env.NEXT_PUBLIC_SITE_URL?.startsWith('https://'))

  return {
    httpOnly: true,
    maxAge: SESSION_TTL_SECONDS,
    path: '/',
    sameSite: 'lax' as const,
    secure: secureCookie,
  }
}

export const appAuth = {
  async login(password: string) {
    const envPassword = process.env.STAFF_PASSWORD
    const db = await getDb()
    const res = await db.execute({
      sql: 'SELECT id, email, name, password_hash, roles FROM staff_users WHERE email = ?',
      args: [STAFF_EMAIL],
    })
    const row = res.rows[0]
    if (!row) return null

    const passwordHash = String(row.password_hash ?? '')
    const valid =
      verifyPassword(password, passwordHash) ||
      (Boolean(envPassword) && password === envPassword)

    if (!valid) return null

    const roles = JSON.parse(String(row.roles ?? '["staff"]')) as string[]
    const user: StaffUser = {
      id: String(row.id),
      email: String(row.email),
      name: String(row.name),
      roles,
    }

    const token = signToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      roles: user.roles,
      exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
    })

    return { token, user }
  },

  setSession(response: NextResponse, token: string) {
    response.cookies.set(APP_SESSION_COOKIE, token, sessionCookieOptions())
    return response
  },

  async logout() {
    const cookieStore = await cookies()
    cookieStore.delete(APP_SESSION_COOKIE)
  },

  async currentUser(): Promise<StaffUser | null> {
    const token = (await cookies()).get(APP_SESSION_COOKIE)?.value
    if (!token) return null
    return verifyToken(token)
  },
}
