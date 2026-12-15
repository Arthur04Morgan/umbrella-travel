'use server'

import { appAuth } from '@/lib/app-auth'
import { getPayloadClient } from '@/lib/payload'

type ActionResult = {
  error?: string
  success: boolean
}

function text(value: FormDataEntryValue | null, maxLength: number) {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLength)
}

function id(value: FormDataEntryValue | null) {
  const normalized = text(value, 128)
  return normalized || null
}

async function requireStaff() {
  const user = await appAuth.currentUser()
  if (!user || !user.roles.includes('staff')) return null
  return user
}

export async function logoutStaff(): Promise<ActionResult> {
  await appAuth.logout()
  return { success: true }
}

export async function submitTravelerReview(formData: FormData): Promise<ActionResult> {
  const travelerName = text(formData.get('travelerName'), 100)
  const comment = text(formData.get('comment'), 1200)
  const countrySlug = text(formData.get('countrySlug'), 160)
  const rating = Number(formData.get('rating'))

  if (
    travelerName.length < 2 ||
    comment.length < 10 ||
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5 ||
    !countrySlug
  ) {
    return { error: 'Перевірте ім’я, країну, оцінку та текст відгуку.', success: false }
  }

  const payload = await getPayloadClient()
  const countries = await payload.find({
    collection: 'countries',
    limit: 1,
    overrideAccess: false,
    where: {
      slug: {
        equals: countrySlug,
      },
    },
  })
  const country = countries.docs[0]

  if (!country) {
    return { error: 'Обрана країна більше недоступна.', success: false }
  }

  try {
    await payload.create({
      collection: 'traveler-reviews',
      data: {
        comment,
        country: country.id,
        rating,
        travelerName,
      },
      overrideAccess: false,
    })
    return { success: true }
  } catch {
    return { error: 'Не вдалося зберегти відгук. Спробуйте ще раз.', success: false }
  }
}

export async function updateCountry(formData: FormData): Promise<ActionResult> {
  const user = await requireStaff()
  const countryID = id(formData.get('id'))
  if (!user || !countryID) return { error: 'Сесію завершено.', success: false }

  const nameUk = text(formData.get('nameUk'), 120)
  const nameEn = text(formData.get('nameEn'), 120)
  if (!nameUk || !nameEn) return { error: 'Назви обома мовами обов’язкові.', success: false }

  const payload = await getPayloadClient()
  await payload.update({
    collection: 'countries',
    id: countryID,
    data: {
      featured: formData.get('featured') === 'on',
      nameEn,
      nameUk,
      summaryEn: text(formData.get('summaryEn'), 500),
      summaryUk: text(formData.get('summaryUk'), 500),
    },
    overrideAccess: false,
    user,
  })
  return { success: true }
}

export async function updateDestinationCard(formData: FormData): Promise<ActionResult> {
  const user = await requireStaff()
  const cardID = id(formData.get('id'))
  if (!user || !cardID) return { error: 'Сесію завершено.', success: false }

  const titleUk = text(formData.get('titleUk'), 140)
  const titleEn = text(formData.get('titleEn'), 140)
  if (!titleUk || !titleEn) return { error: 'Заголовки обома мовами обов’язкові.', success: false }

  const payload = await getPayloadClient()
  await payload.update({
    collection: 'destination-cards',
    id: cardID,
    data: {
      active: formData.get('active') === 'on',
      descriptionEn: text(formData.get('descriptionEn'), 600),
      descriptionUk: text(formData.get('descriptionUk'), 600),
      titleEn,
      titleUk,
    },
    overrideAccess: false,
    user,
  })
  return { success: true }
}

export async function updateRating(formData: FormData): Promise<ActionResult> {
  const user = await requireStaff()
  const ratingID = id(formData.get('id'))
  const score = Number(formData.get('score'))
  const reviewCount = Number(formData.get('reviewCount'))
  if (!user || !ratingID) return { error: 'Сесію завершено.', success: false }
  if (score < 1 || score > 5 || reviewCount < 0) {
    return { error: 'Оцінка має бути 1–5, кількість — не менше 0.', success: false }
  }

  const payload = await getPayloadClient()
  await payload.update({
    collection: 'ratings',
    id: ratingID,
    data: {
      reviewCount: Math.round(reviewCount),
      score: Math.round(score * 10) / 10,
    },
    overrideAccess: false,
    user,
  })
  return { success: true }
}

export async function updateTravelerReview(formData: FormData): Promise<ActionResult> {
  const user = await requireStaff()
  const reviewID = id(formData.get('id'))
  const travelerName = text(formData.get('travelerName'), 100)
  const comment = text(formData.get('comment'), 1200)
  const rating = Number(formData.get('rating'))
  if (!user || !reviewID) return { error: 'Сесію завершено.', success: false }
  if (!travelerName || comment.length < 10 || rating < 1 || rating > 5) {
    return { error: 'Перевірте ім’я, оцінку та текст відгуку.', success: false }
  }

  const payload = await getPayloadClient()
  await payload.update({
    collection: 'traveler-reviews',
    id: reviewID,
    data: {
      approved: formData.get('approved') === 'on',
      comment,
      rating: Math.round(rating),
      travelerName,
    },
    overrideAccess: false,
    user,
  })
  return { success: true }
}
