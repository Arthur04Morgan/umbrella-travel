import 'server-only'

import type { Row } from '@libsql/client'
import { getDb } from './db'
import type {
  Country,
  DestinationCard,
  Rating,
  Region,
  TravelerReview,
  TripRequest,
} from './types'

function str(value: unknown, fallback = ''): string {
  return value == null ? fallback : String(value)
}

function nullableStr(value: unknown): string | null {
  return value == null ? null : String(value)
}

function mapCountry(row: Row): Country {
  return {
    id: str(row.id),
    nameUk: str(row.name_uk),
    nameEn: str(row.name_en),
    slug: str(row.slug),
    region: str(row.region) as Region,
    summaryUk: nullableStr(row.summary_uk),
    summaryEn: nullableStr(row.summary_en),
    imageUrl: nullableStr(row.image_url),
    featured: Boolean(Number(row.featured ?? 0)),
    sortOrder: Number(row.sort_order ?? 0),
  }
}

export async function getPublicTravelContent() {
  const db = await getDb()

  const [countriesRes, cardsRes, ratingsRes, reviewsRes] = await Promise.all([
    db.execute('SELECT * FROM countries ORDER BY sort_order ASC, name_uk ASC'),
    db.execute('SELECT * FROM destination_cards WHERE active = 1 ORDER BY sort_order ASC'),
    db.execute('SELECT * FROM ratings ORDER BY sort_order ASC'),
    db.execute('SELECT * FROM traveler_reviews WHERE approved = 1 ORDER BY created_at DESC LIMIT 50'),
  ])

  const countries = countriesRes.rows.map(mapCountry)
  const countryMap = new Map(countries.map((c) => [c.id, c]))

  const cards: DestinationCard[] = cardsRes.rows.map((row) => {
    const countryId = str(row.country_id)
    return {
      id: str(row.id),
      countryId,
      country: countryMap.get(countryId) ?? null,
      titleUk: str(row.title_uk),
      titleEn: str(row.title_en),
      descriptionUk: nullableStr(row.description_uk),
      descriptionEn: nullableStr(row.description_en),
      imageUrl: nullableStr(row.image_url),
      active: Boolean(Number(row.active ?? 0)),
      sortOrder: Number(row.sort_order ?? 0),
    }
  })

  const ratings: Rating[] = ratingsRes.rows.map((row) => ({
    id: str(row.id),
    countryId: str(row.country_id),
    labelUk: str(row.label_uk),
    labelEn: str(row.label_en),
    score: Number(row.score ?? 5),
    reviewCount: Number(row.review_count ?? 0),
    sortOrder: Number(row.sort_order ?? 0),
  }))

  const reviews: TravelerReview[] = reviewsRes.rows.map((row) => {
    const countryId = str(row.country_id)
    return {
      id: str(row.id),
      travelerName: str(row.traveler_name),
      countryId,
      country: countryMap.get(countryId) ?? null,
      rating: Number(row.rating ?? 5),
      comment: str(row.comment),
      approved: Boolean(Number(row.approved ?? 0)),
      createdAt: str(row.created_at),
    }
  })

  return { cards, countries, ratings, reviews }
}

export async function getStaffTravelContent() {
  const db = await getDb()

  const [countriesRes, cardsRes, ratingsRes, reviewsRes, tripsRes] = await Promise.all([
    db.execute('SELECT * FROM countries ORDER BY sort_order ASC, name_uk ASC'),
    db.execute('SELECT * FROM destination_cards ORDER BY sort_order ASC'),
    db.execute('SELECT * FROM ratings ORDER BY sort_order ASC'),
    db.execute('SELECT * FROM traveler_reviews ORDER BY created_at DESC LIMIT 100'),
    db.execute('SELECT * FROM trip_requests ORDER BY created_at DESC LIMIT 100'),
  ])

  const countries = countriesRes.rows.map(mapCountry)
  const countryMap = new Map(countries.map((c) => [c.id, c]))

  const cards: DestinationCard[] = cardsRes.rows.map((row) => {
    const countryId = str(row.country_id)
    return {
      id: str(row.id),
      countryId,
      country: countryMap.get(countryId) ?? null,
      titleUk: str(row.title_uk),
      titleEn: str(row.title_en),
      descriptionUk: nullableStr(row.description_uk),
      descriptionEn: nullableStr(row.description_en),
      imageUrl: nullableStr(row.image_url),
      active: Boolean(Number(row.active ?? 0)),
      sortOrder: Number(row.sort_order ?? 0),
    }
  })

  const ratings: Rating[] = ratingsRes.rows.map((row) => ({
    id: str(row.id),
    countryId: str(row.country_id),
    labelUk: str(row.label_uk),
    labelEn: str(row.label_en),
    score: Number(row.score ?? 5),
    reviewCount: Number(row.review_count ?? 0),
    sortOrder: Number(row.sort_order ?? 0),
  }))

  const reviews: TravelerReview[] = reviewsRes.rows.map((row) => {
    const countryId = str(row.country_id)
    return {
      id: str(row.id),
      travelerName: str(row.traveler_name),
      countryId,
      country: countryMap.get(countryId) ?? null,
      rating: Number(row.rating ?? 5),
      comment: str(row.comment),
      approved: Boolean(Number(row.approved ?? 0)),
      createdAt: str(row.created_at),
    }
  })

  const tripRequests: TripRequest[] = tripsRes.rows.map((row) => ({
    id: str(row.id),
    countryId: str(row.country_id),
    countryName: str(row.country_name),
    travelerName: str(row.traveler_name),
    contact: str(row.contact),
    startDate: str(row.start_date),
    endDate: str(row.end_date),
    travelersCount: Number(row.travelers_count ?? 2),
    status: str(row.status, 'new') as TripRequest['status'],
    createdAt: str(row.created_at),
  }))

  return { cards, countries, ratings, reviews, tripRequests }
}
