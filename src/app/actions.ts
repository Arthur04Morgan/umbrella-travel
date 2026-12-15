'use server'

import crypto from 'node:crypto'
import { revalidatePath } from 'next/cache'
import { appAuth } from '@/lib/app-auth'
import { getDb } from '@/lib/db'

export type ActionResult = {
  error?: string
  success: boolean
}

function text(value: FormDataEntryValue | null, maxLength: number): string {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLength)
}

function idValue(value: FormDataEntryValue | null): string | null {
  const normalized = text(value, 128)
  return normalized || null
}

function normalizeImageUrl(value: string): string | null {
  if (!value) return null
  if (value.startsWith('https://') || value.startsWith('http://') || value.startsWith('/')) {
    return value
  }
  return null
}

async function requireStaff() {
  const user = await appAuth.currentUser()
  if (!user || !user.roles.includes('staff')) return null
  return user
}

function revalidateAll() {
  revalidatePath('/')
  revalidatePath('/staff/panel')
}

export async function logoutStaff(): Promise<ActionResult> {
  await appAuth.logout()
  return { success: true }
}

export async function submitTripRequest(formData: FormData): Promise<ActionResult> {
  const countryId = text(formData.get('countryId'), 128)
  const travelerName = text(formData.get('travelerName'), 100)
  const contact = text(formData.get('contact'), 140)
  const startDate = text(formData.get('startDate'), 32)
  const endDate = text(formData.get('endDate'), 32)
  const travelersCountRaw = Number(formData.get('travelersCount') ?? 2)
  const travelersCount = Number.isInteger(travelersCountRaw)
    ? Math.max(1, Math.min(20, travelersCountRaw))
    : 2

  if (
    !countryId ||
    travelerName.length < 2 ||
    contact.length < 3 ||
    !startDate ||
    !endDate
  ) {
    return { error: 'Перевірте ім’я, контакт та дати подорожі.', success: false }
  }

  if (endDate < startDate) {
    return { error: 'Дата завершення не може бути раніше дати початку.', success: false }
  }

  const db = await getDb()
  const countryRes = await db.execute({
    sql: 'SELECT id, name_uk FROM countries WHERE id = ?',
    args: [countryId],
  })
  const country = countryRes.rows[0]

  if (!country) {
    return { error: 'Обрана країна більше недоступна.', success: false }
  }

  try {
    await db.execute({
      sql: `
        INSERT INTO trip_requests (id, country_id, country_name, traveler_name, contact, start_date, end_date, travelers_count, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new')
      `,
      args: [
        `trip-${crypto.randomUUID()}`,
        String(country.id),
        String(country.name_uk),
        travelerName,
        contact,
        startDate,
        endDate,
        travelersCount,
      ],
    })
    revalidatePath('/staff/panel')
    return { success: true }
  } catch {
    return { error: 'Не вдалося зберегти запит. Спробуйте ще раз.', success: false }
  }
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

  const db = await getDb()
  const countryRes = await db.execute({
    sql: 'SELECT id FROM countries WHERE slug = ?',
    args: [countrySlug],
  })
  const country = countryRes.rows[0]

  if (!country) {
    return { error: 'Обрана країна більше недоступна.', success: false }
  }

  try {
    await db.execute({
      sql: `
        INSERT INTO traveler_reviews (id, traveler_name, country_id, rating, comment, approved)
        VALUES (?, ?, ?, ?, ?, 0)
      `,
      args: [
        `review-${crypto.randomUUID()}`,
        travelerName,
        String(country.id),
        rating,
        comment,
      ],
    })
    revalidatePath('/staff/panel')
    return { success: true }
  } catch {
    return { error: 'Не вдалося зберегти відгук. Спробуйте ще раз.', success: false }
  }
}

export async function updateCountry(formData: FormData): Promise<ActionResult> {
  const user = await requireStaff()
  const countryId = idValue(formData.get('id'))
  if (!user || !countryId) return { error: 'Сесію завершено.', success: false }

  const nameUk = text(formData.get('nameUk'), 120)
  const nameEn = text(formData.get('nameEn'), 120)
  if (!nameUk || !nameEn) return { error: 'Назви обома мовами обов’язкові.', success: false }

  const rawImage = text(formData.get('imageUrl'), 500)
  const imageUrl = normalizeImageUrl(rawImage)
  if (rawImage && !imageUrl) {
    return { error: 'URL фото має починатися з https://, http:// або /.', success: false }
  }

  const db = await getDb()
  await db.execute({
    sql: `
      UPDATE countries
      SET name_uk = ?, name_en = ?, summary_uk = ?, summary_en = ?, image_url = COALESCE(?, image_url), featured = ?, updated_at = datetime('now')
      WHERE id = ?
    `,
    args: [
      nameUk,
      nameEn,
      text(formData.get('summaryUk'), 500),
      text(formData.get('summaryEn'), 500),
      imageUrl,
      formData.get('featured') === 'on' ? 1 : 0,
      countryId,
    ],
  })

  revalidateAll()
  return { success: true }
}

export async function createCountry(formData: FormData): Promise<ActionResult> {
  const user = await requireStaff()
  if (!user) return { error: 'Сесію завершено.', success: false }

  const nameUk = text(formData.get('nameUk'), 120)
  const nameEn = text(formData.get('nameEn'), 120)
  const region = text(formData.get('region'), 40)
  if (!nameUk || !nameEn || !region) {
    return { error: 'Вкажіть назву обома мовами та регіон.', success: false }
  }

  const slugBase =
    nameEn
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'country'
  const slug = `${slugBase}-${crypto.randomUUID().slice(0, 6)}`
  const rawImage = text(formData.get('imageUrl'), 500)
  const imageUrl = normalizeImageUrl(rawImage)
  if (rawImage && !imageUrl) {
    return { error: 'URL фото має починатися з https://, http:// або /.', success: false }
  }

  const db = await getDb()
  const maxRes = await db.execute(
    'SELECT COALESCE(MAX(sort_order), 0) as maxOrder FROM countries',
  )
  const maxOrder = Number(maxRes.rows[0]?.maxOrder ?? 0)

  await db.execute({
    sql: `
      INSERT INTO countries (id, name_uk, name_en, slug, region, summary_uk, summary_en, image_url, featured, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    args: [
      `country-${slug}`,
      nameUk,
      nameEn,
      slug,
      region,
      text(formData.get('summaryUk'), 500) ||
        `Авторський маршрут країною ${nameUk} з індивідуальним супроводом Umbrella Corporation.`,
      text(formData.get('summaryEn'), 500) ||
        `Signature Umbrella Corporation route across ${nameEn} with curated local experiences.`,
      imageUrl,
      formData.get('featured') === 'on' ? 1 : 0,
      maxOrder + 1,
    ],
  })

  revalidateAll()
  return { success: true }
}

export async function toggleCountryFeatured(countryId: string, featured: boolean): Promise<ActionResult> {
  const user = await requireStaff()
  if (!user || !countryId) return { error: 'Сесію завершено.', success: false }

  const db = await getDb()
  await db.execute({
    sql: `UPDATE countries SET featured = ?, updated_at = datetime('now') WHERE id = ?`,
    args: [featured ? 1 : 0, countryId],
  })
  revalidateAll()
  return { success: true }
}

export async function setRegionFeatured(region: string, featured: boolean): Promise<ActionResult> {
  const user = await requireStaff()
  if (!user || !region) return { error: 'Сесію завершено.', success: false }

  const db = await getDb()
  await db.execute({
    sql: `UPDATE countries SET featured = ?, updated_at = datetime('now') WHERE region = ?`,
    args: [featured ? 1 : 0, region],
  })
  revalidateAll()
  return { success: true }
}

export async function deleteCountry(countryId: string): Promise<ActionResult> {
  const user = await requireStaff()
  if (!user || !countryId) return { error: 'Сесію завершено.', success: false }

  const db = await getDb()
  await db.execute({ sql: 'DELETE FROM countries WHERE id = ?', args: [countryId] })
  revalidateAll()
  return { success: true }
}

export async function createDestinationCard(formData: FormData): Promise<ActionResult> {
  const user = await requireStaff()
  if (!user) return { error: 'Сесію завершено.', success: false }

  const countryId = idValue(formData.get('countryId'))
  const titleUk = text(formData.get('titleUk'), 140)
  const titleEn = text(formData.get('titleEn'), 140)
  if (!countryId || !titleUk || !titleEn) {
    return { error: 'Оберіть країну та вкажіть заголовки обома мовами.', success: false }
  }

  const db = await getDb()
  const countryRes = await db.execute({
    sql: 'SELECT id, image_url FROM countries WHERE id = ?',
    args: [countryId],
  })
  const country = countryRes.rows[0]
  if (!country) return { error: 'Країну не знайдено.', success: false }

  const rawImage = text(formData.get('imageUrl'), 500)
  const imageUrl =
    normalizeImageUrl(rawImage) ?? (country.image_url ? String(country.image_url) : null)
  const maxRes = await db.execute(
    'SELECT COALESCE(MAX(sort_order), 0) as maxOrder FROM destination_cards',
  )
  const maxOrder = Number(maxRes.rows[0]?.maxOrder ?? 0)

  await db.execute({
    sql: `
      INSERT INTO destination_cards (id, country_id, title_uk, title_en, description_uk, description_en, image_url, active, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    args: [
      `card-${crypto.randomUUID()}`,
      countryId,
      titleUk,
      titleEn,
      text(formData.get('descriptionUk'), 600),
      text(formData.get('descriptionEn'), 600),
      imageUrl,
      formData.get('active') === 'on' ? 1 : 0,
      maxOrder + 1,
    ],
  })

  revalidateAll()
  return { success: true }
}

export async function updateDestinationCard(formData: FormData): Promise<ActionResult> {
  const user = await requireStaff()
  const cardId = idValue(formData.get('id'))
  if (!user || !cardId) return { error: 'Сесію завершено.', success: false }

  const titleUk = text(formData.get('titleUk'), 140)
  const titleEn = text(formData.get('titleEn'), 140)
  if (!titleUk || !titleEn) return { error: 'Заголовки обома мовами обов’язкові.', success: false }

  const rawImage = text(formData.get('imageUrl'), 500)
  const imageUrl = normalizeImageUrl(rawImage)
  if (rawImage && !imageUrl) {
    return { error: 'URL фото має починатися з https://, http:// або /.', success: false }
  }

  const db = await getDb()
  await db.execute({
    sql: `
      UPDATE destination_cards
      SET title_uk = ?, title_en = ?, description_uk = ?, description_en = ?, image_url = COALESCE(?, image_url), active = ?, updated_at = datetime('now')
      WHERE id = ?
    `,
    args: [
      titleUk,
      titleEn,
      text(formData.get('descriptionUk'), 600),
      text(formData.get('descriptionEn'), 600),
      imageUrl,
      formData.get('active') === 'on' ? 1 : 0,
      cardId,
    ],
  })

  revalidateAll()
  return { success: true }
}

export async function toggleDestinationCardActive(cardId: string, active: boolean): Promise<ActionResult> {
  const user = await requireStaff()
  if (!user || !cardId) return { error: 'Сесію завершено.', success: false }

  const db = await getDb()
  await db.execute({
    sql: `UPDATE destination_cards SET active = ?, updated_at = datetime('now') WHERE id = ?`,
    args: [active ? 1 : 0, cardId],
  })
  revalidateAll()
  return { success: true }
}

export async function deleteDestinationCard(cardId: string): Promise<ActionResult> {
  const user = await requireStaff()
  if (!user || !cardId) return { error: 'Сесію завершено.', success: false }

  const db = await getDb()
  await db.execute({ sql: 'DELETE FROM destination_cards WHERE id = ?', args: [cardId] })
  revalidateAll()
  return { success: true }
}

export async function upsertRating(formData: FormData): Promise<ActionResult> {
  const user = await requireStaff()
  if (!user) return { error: 'Сесію завершено.', success: false }

  const ratingId = idValue(formData.get('id'))
  const countryId = idValue(formData.get('countryId'))
  const score = Number(formData.get('score'))
  const reviewCount = Number(formData.get('reviewCount'))

  if (!Number.isFinite(score) || score < 1 || score > 5 || !Number.isFinite(reviewCount) || reviewCount < 0) {
    return { error: 'Оцінка має бути 1–5, кількість — не менше 0.', success: false }
  }

  const roundedScore = Math.round(score * 10) / 10
  const roundedCount = Math.round(reviewCount)
  const db = await getDb()

  if (ratingId) {
    await db.execute({
      sql: `UPDATE ratings SET score = ?, review_count = ?, updated_at = datetime('now') WHERE id = ?`,
      args: [roundedScore, roundedCount, ratingId],
    })
  } else {
    if (!countryId) return { error: 'Оберіть країну.', success: false }
    const countryRes = await db.execute({
      sql: 'SELECT id, name_uk, name_en FROM countries WHERE id = ?',
      args: [countryId],
    })
    const country = countryRes.rows[0]
    if (!country) return { error: 'Країну не знайдено.', success: false }

    const existingRes = await db.execute({
      sql: 'SELECT id FROM ratings WHERE country_id = ?',
      args: [countryId],
    })
    const existing = existingRes.rows[0]

    if (existing) {
      await db.execute({
        sql: `UPDATE ratings SET score = ?, review_count = ?, updated_at = datetime('now') WHERE id = ?`,
        args: [roundedScore, roundedCount, String(existing.id)],
      })
    } else {
      const maxRes = await db.execute(
        'SELECT COALESCE(MAX(sort_order), 0) as maxOrder FROM ratings',
      )
      const maxOrder = Number(maxRes.rows[0]?.maxOrder ?? 0)
      await db.execute({
        sql: `
          INSERT INTO ratings (id, country_id, label_uk, label_en, score, review_count, sort_order)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        args: [
          `rating-${crypto.randomUUID()}`,
          String(country.id),
          String(country.name_uk),
          String(country.name_en),
          roundedScore,
          roundedCount,
          maxOrder + 1,
        ],
      })
    }
  }

  revalidateAll()
  return { success: true }
}

export async function deleteRating(ratingId: string): Promise<ActionResult> {
  const user = await requireStaff()
  if (!user || !ratingId) return { error: 'Сесію завершено.', success: false }

  const db = await getDb()
  await db.execute({ sql: 'DELETE FROM ratings WHERE id = ?', args: [ratingId] })
  revalidateAll()
  return { success: true }
}

export async function updateTravelerReview(formData: FormData): Promise<ActionResult> {
  const user = await requireStaff()
  const reviewId = idValue(formData.get('id'))
  const travelerName = text(formData.get('travelerName'), 100)
  const comment = text(formData.get('comment'), 1200)
  const rating = Number(formData.get('rating'))
  if (!user || !reviewId) return { error: 'Сесію завершено.', success: false }
  if (!travelerName || comment.length < 10 || !Number.isFinite(rating) || rating < 1 || rating > 5) {
    return { error: 'Перевірте ім’я, оцінку та текст відгуку.', success: false }
  }

  const db = await getDb()
  await db.execute({
    sql: `UPDATE traveler_reviews SET traveler_name = ?, comment = ?, rating = ?, approved = ? WHERE id = ?`,
    args: [
      travelerName,
      comment,
      Math.round(rating),
      formData.get('approved') === 'on' ? 1 : 0,
      reviewId,
    ],
  })

  revalidateAll()
  return { success: true }
}

export async function toggleReviewApproval(reviewId: string, approved: boolean): Promise<ActionResult> {
  const user = await requireStaff()
  if (!user || !reviewId) return { error: 'Сесію завершено.', success: false }

  const db = await getDb()
  await db.execute({
    sql: 'UPDATE traveler_reviews SET approved = ? WHERE id = ?',
    args: [approved ? 1 : 0, reviewId],
  })
  revalidateAll()
  return { success: true }
}

export async function deleteTravelerReview(reviewId: string): Promise<ActionResult> {
  const user = await requireStaff()
  if (!user || !reviewId) return { error: 'Сесію завершено.', success: false }

  const db = await getDb()
  await db.execute({ sql: 'DELETE FROM traveler_reviews WHERE id = ?', args: [reviewId] })
  revalidateAll()
  return { success: true }
}

export async function updateTripRequestStatus(
  tripId: string,
  status: 'new' | 'contacted' | 'archived',
): Promise<ActionResult> {
  const user = await requireStaff()
  if (!user || !tripId) return { error: 'Сесію завершено.', success: false }

  const db = await getDb()
  await db.execute({
    sql: 'UPDATE trip_requests SET status = ? WHERE id = ?',
    args: [status, tripId],
  })
  revalidatePath('/staff/panel')
  return { success: true }
}

export async function deleteTripRequest(tripId: string): Promise<ActionResult> {
  const user = await requireStaff()
  if (!user || !tripId) return { error: 'Сесію завершено.', success: false }

  const db = await getDb()
  await db.execute({ sql: 'DELETE FROM trip_requests WHERE id = ?', args: [tripId] })
  revalidatePath('/staff/panel')
  return { success: true }
}
