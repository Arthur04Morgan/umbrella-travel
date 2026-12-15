import 'server-only'

import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { createClient, type Client, type InStatement } from '@libsql/client'
import {
  SEED_COUNTRIES,
  SEED_DESTINATION_CARDS,
  SEED_RATINGS,
  SEED_REVIEWS,
} from './seed-data'

const globalForDb = globalThis as unknown as {
  __umbrellaLibsql?: Client
  __umbrellaLibsqlReady?: Promise<void>
}

export function hashPassword(password: string, salt?: string): string {
  const usedSalt = salt || crypto.randomBytes(16).toString('hex')
  const derived = crypto.scryptSync(password, usedSalt, 64).toString('hex')
  return `${usedSalt}:${derived}`
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hashHex] = storedHash.split(':')
  if (!salt || !hashHex) return false
  const derived = crypto.scryptSync(password, salt, 64)
  const expected = Buffer.from(hashHex, 'hex')
  if (derived.length !== expected.length) return false
  return crypto.timingSafeEqual(derived, expected)
}

function resolveConnectionConfig(): { url: string; authToken?: string; isLocalFile: boolean } {
  const remoteUrl = process.env.TURSO_DATABASE_URL?.trim() || process.env.DATABASE_URL?.trim()
  if (remoteUrl) {
    return {
      url: remoteUrl,
      authToken: process.env.TURSO_AUTH_TOKEN?.trim() || undefined,
      isLocalFile: remoteUrl.startsWith('file:'),
    }
  }

  const configuredPath = process.env.DATABASE_PATH?.trim()
  const dbPath = configuredPath
    ? path.resolve(/*turbopackIgnore: true*/ configuredPath)
    : path.join(/*turbopackIgnore: true*/ process.cwd(), 'data', 'umbrella.db')
  fs.mkdirSync(path.dirname(/*turbopackIgnore: true*/ dbPath), { recursive: true })
  return {
    url: pathToFileURL(dbPath).href,
    isLocalFile: true,
  }
}

function getClient(): Client {
  if (!globalForDb.__umbrellaLibsql) {
    const config = resolveConnectionConfig()
    globalForDb.__umbrellaLibsql = createClient({
      url: config.url,
      authToken: config.authToken,
    })
  }
  return globalForDb.__umbrellaLibsql
}

async function initializeDatabase(client: Client) {
  const config = resolveConnectionConfig()
  if (config.isLocalFile) {
    try {
      await client.execute('PRAGMA journal_mode = WAL')
    } catch {
      // Ignore if WAL is unsupported in this runtime
    }
  }
  await client.execute('PRAGMA foreign_keys = ON')

  await client.executeMultiple(`
    CREATE TABLE IF NOT EXISTS countries (
      id TEXT PRIMARY KEY,
      name_uk TEXT NOT NULL,
      name_en TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      region TEXT NOT NULL,
      summary_uk TEXT,
      summary_en TEXT,
      image_url TEXT,
      featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS destination_cards (
      id TEXT PRIMARY KEY,
      country_id TEXT NOT NULL REFERENCES countries(id) ON DELETE CASCADE,
      title_uk TEXT NOT NULL,
      title_en TEXT NOT NULL,
      description_uk TEXT,
      description_en TEXT,
      image_url TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ratings (
      id TEXT PRIMARY KEY,
      country_id TEXT NOT NULL UNIQUE REFERENCES countries(id) ON DELETE CASCADE,
      label_uk TEXT NOT NULL,
      label_en TEXT NOT NULL,
      score REAL NOT NULL,
      review_count INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS traveler_reviews (
      id TEXT PRIMARY KEY,
      traveler_name TEXT NOT NULL,
      country_id TEXT NOT NULL REFERENCES countries(id) ON DELETE CASCADE,
      rating INTEGER NOT NULL,
      comment TEXT NOT NULL,
      approved INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS trip_requests (
      id TEXT PRIMARY KEY,
      country_id TEXT NOT NULL REFERENCES countries(id) ON DELETE CASCADE,
      country_name TEXT NOT NULL,
      traveler_name TEXT NOT NULL,
      contact TEXT NOT NULL,
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      travelers_count INTEGER NOT NULL DEFAULT 2,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS staff_users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      roles TEXT NOT NULL DEFAULT '["staff"]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `)

  const countryCountRes = await client.execute('SELECT COUNT(*) as count FROM countries')
  const countryCount = Number(countryCountRes.rows[0]?.count ?? 0)

  if (countryCount === 0) {
    const statements: InStatement[] = []

    for (const c of SEED_COUNTRIES) {
      statements.push({
        sql: `
          INSERT INTO countries (id, name_uk, name_en, slug, region, summary_uk, summary_en, image_url, featured, sort_order)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        args: [
          c.id,
          c.nameUk,
          c.nameEn,
          c.slug,
          c.region,
          c.summaryUk,
          c.summaryEn,
          c.imageUrl,
          c.featured ? 1 : 0,
          c.sortOrder,
        ],
      })
    }

    for (const card of SEED_DESTINATION_CARDS) {
      statements.push({
        sql: `
          INSERT INTO destination_cards (id, country_id, title_uk, title_en, description_uk, description_en, image_url, active, sort_order)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `,
        args: [
          card.id,
          card.countryId,
          card.titleUk,
          card.titleEn,
          card.descriptionUk,
          card.descriptionEn,
          card.imageUrl,
          card.active ? 1 : 0,
          card.sortOrder,
        ],
      })
    }

    for (const rating of SEED_RATINGS) {
      statements.push({
        sql: `
          INSERT INTO ratings (id, country_id, label_uk, label_en, score, review_count, sort_order)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        args: [
          rating.id,
          rating.countryId,
          rating.labelUk,
          rating.labelEn,
          rating.score,
          rating.reviewCount,
          rating.sortOrder,
        ],
      })
    }

    for (const review of SEED_REVIEWS) {
      statements.push({
        sql: `
          INSERT INTO traveler_reviews (id, traveler_name, country_id, rating, comment, approved, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `,
        args: [
          review.id,
          review.travelerName,
          review.countryId,
          review.rating,
          review.comment,
          review.approved ? 1 : 0,
          review.createdAt,
        ],
      })
    }

    statements.push({
      sql: 'INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)',
      args: ['varied_map_counts_v2', '1'],
    })

    await client.batch(statements, 'write')
  }

  const staffCountRes = await client.execute('SELECT COUNT(*) as count FROM staff_users')
  const staffCount = Number(staffCountRes.rows[0]?.count ?? 0)

  if (staffCount === 0) {
    const defaultPassword = process.env.STAFF_PASSWORD || 'umbrella2026'
    await client.execute({
      sql: `
        INSERT INTO staff_users (id, email, name, password_hash, roles)
        VALUES (?, ?, ?, ?, ?)
      `,
      args: [
        'staff-1',
        'staff@umbrella.travel',
        'Umbrella Staff',
        hashPassword(defaultPassword),
        JSON.stringify(['staff']),
      ],
    })
  }

  const v2Res = await client.execute({
    sql: 'SELECT value FROM app_meta WHERE key = ?',
    args: ['varied_map_counts_v2'],
  })

  if (v2Res.rows.length === 0) {
    const migrateStatements: InStatement[] = SEED_COUNTRIES.map((c) => ({
      sql: 'UPDATE countries SET featured = ?, image_url = ? WHERE id = ?',
      args: [c.featured ? 1 : 0, c.imageUrl, c.id],
    }))
    migrateStatements.push({
      sql: 'INSERT OR REPLACE INTO app_meta (key, value) VALUES (?, ?)',
      args: ['varied_map_counts_v2', '1'],
    })
    await client.batch(migrateStatements, 'write')
  }
}

export async function getDb(): Promise<Client> {
  const client = getClient()
  if (!globalForDb.__umbrellaLibsqlReady) {
    globalForDb.__umbrellaLibsqlReady = initializeDatabase(client).catch((err) => {
      globalForDb.__umbrellaLibsqlReady = undefined
      throw err
    })
  }
  await globalForDb.__umbrellaLibsqlReady
  return client
}
