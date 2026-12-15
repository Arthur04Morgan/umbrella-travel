import { revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

export const travelContentTags = [
  'umbrella-content',
  'countries',
  'destination-cards',
  'ratings',
  'traveler-reviews',
] as const

function invalidateTravelContent() {
  for (const tag of travelContentTags) {
    revalidateTag(tag, 'max')
  }
}

export const revalidateTravelContentAfterChange: CollectionAfterChangeHook = () => {
  invalidateTravelContent()
}

export const revalidateTravelContentAfterDelete: CollectionAfterDeleteHook = () => {
  invalidateTravelContent()
}
