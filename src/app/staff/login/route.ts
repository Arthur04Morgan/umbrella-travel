import { appAuth } from '@/lib/app-auth'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const formData = await request.formData()
  const passwordValue = formData.get('password')
  const password = typeof passwordValue === 'string' ? passwordValue.slice(0, 128) : ''

  if (password.length < 6) {
    return new Response(null, {
      headers: { Location: '/staff?error=invalid' },
      status: 303,
    })
  }

  try {
    const session = await appAuth.login(password)
    if (!session?.user.roles.includes('staff')) throw new Error('Not staff')

    const response = new NextResponse(null, {
      headers: { Location: '/staff/panel' },
      status: 303,
    })
    return appAuth.setSession(response, session.token)
  } catch {
    return new Response(null, {
      headers: { Location: '/staff?error=invalid' },
      status: 303,
    })
  }
}
