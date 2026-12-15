import Image from 'next/image'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { StaffLoginForm } from '@/components/StaffLoginForm'
import { appAuth } from '@/lib/app-auth'
import { embeddedAssets } from '@/lib/umbrella-assets'

export const dynamic = 'force-dynamic'

export default async function StaffLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const user = await appAuth.currentUser()
  if (user?.roles.includes('staff')) redirect('/staff/panel')
  const { error } = await searchParams

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-[#090a0c] px-5 py-16">
      <Image
        alt=""
        className="object-cover opacity-20"
        fill
        priority
        sizes="100vw"
        src={embeddedAssets.heroRainUmbrella}
        unoptimized
      />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(90,8,12,.32),rgba(5,5,6,.92)_64%)]" />
      <div className="relative z-10 flex w-full flex-col items-center">
        <Link className="mb-7 text-[10px] tracking-[0.16em] text-zinc-500 hover:text-white" href="/">
          ← ПОВЕРНУТИСЯ НА САЙТ
        </Link>
        <StaffLoginForm error={error === 'invalid'} />
      </div>
    </main>
  )
}
