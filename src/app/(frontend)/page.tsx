import { TravelExperience } from '@/components/TravelExperience'
import { getPublicTravelContent } from '@/lib/travel-data'

export default async function HomePage() {
  const content = await getPublicTravelContent()
  return <TravelExperience {...content} />
}
