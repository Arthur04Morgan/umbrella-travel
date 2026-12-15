import 'server-only'

import { unstable_cache } from 'next/cache'
import type {
  Country,
  DestinationCard,
  Rating,
  TravelerReview,
  User,
} from '@/payload-types'
import { getPayloadClient } from '@/lib/payload'

async function readPublicTravelContent() {
  const payload = await getPayloadClient()
  const [countries, cards, ratings, reviews] = await Promise.all([
    payload.find({
      collection: 'countries',
      depth: 1,
      limit: 200,
      overrideAccess: false,
      pagination: false,
      sort: '_order',
    }),
    payload.find({
      collection: 'destination-cards',
      depth: 2,
      limit: 30,
      overrideAccess: false,
      pagination: false,
      sort: '_order',
      where: {
        active: {
          equals: true,
        },
      },
    }),
    payload.find({
      collection: 'ratings',
      depth: 1,
      limit: 30,
      overrideAccess: false,
      pagination: false,
      sort: '_order',
    }),
    payload.find({
      collection: 'traveler-reviews',
      depth: 1,
      limit: 30,
      overrideAccess: false,
      pagination: false,
      sort: '-createdAt',
    }),
  ])

  return {
    cards: cards.docs as DestinationCard[],
    countries: countries.docs as Country[],
    ratings: ratings.docs as Rating[],
    reviews: reviews.docs as TravelerReview[],
  }
}

export const getPublicTravelContent = unstable_cache(
  readPublicTravelContent,
  ['umbrella-public-content'],
  {
    revalidate: 60 * 60 * 24 * 30,
    tags: [
      'umbrella-content',
      'countries',
      'destination-cards',
      'ratings',
      'traveler-reviews',
    ],
  },
)

export async function getStaffTravelContent(user: User) {
  const payload = await getPayloadClient()
  const [countries, cards, ratings, reviews] = await Promise.all([
    payload.find({
      collection: 'countries',
      depth: 1,
      limit: 200,
      overrideAccess: false,
      pagination: false,
      sort: '_order',
      user,
    }),
    payload.find({
      collection: 'destination-cards',
      depth: 2,
      limit: 100,
      overrideAccess: false,
      pagination: false,
      sort: '_order',
      user,
    }),
    payload.find({
      collection: 'ratings',
      depth: 1,
      limit: 100,
      overrideAccess: false,
      pagination: false,
      sort: '_order',
      user,
    }),
    payload.find({
      collection: 'traveler-reviews',
      depth: 1,
      limit: 100,
      overrideAccess: false,
      pagination: false,
      sort: '-createdAt',
      user,
    }),
  ])

  return {
    cards: cards.docs as DestinationCard[],
    countries: countries.docs as Country[],
    ratings: ratings.docs as Rating[],
    reviews: reviews.docs as TravelerReview[],
  }
}
