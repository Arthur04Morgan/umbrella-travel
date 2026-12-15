import { redirect } from 'next/navigation'
import { StaffPanel } from '@/components/StaffPanel'
import { appAuth } from '@/lib/app-auth'
import { getStaffTravelContent } from '@/lib/travel-data'

export const dynamic = 'force-dynamic'

export default async function StaffPanelPage() {
  const user = await appAuth.currentUser()
  if (!user?.roles.includes('staff')) redirect('/staff')

  const content = await getStaffTravelContent()
  return <StaffPanel {...content} userName={user.name} />
}
