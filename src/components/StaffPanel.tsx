'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useMemo, useState, useTransition } from 'react'
import {
  createCountry,
  createDestinationCard,
  deleteCountry,
  deleteDestinationCard,
  deleteRating,
  deleteTravelerReview,
  deleteTripRequest,
  logoutStaff,
  setRegionFeatured,
  toggleCountryFeatured,
  toggleDestinationCardActive,
  toggleReviewApproval,
  updateCountry,
  updateDestinationCard,
  updateTravelerReview,
  updateTripRequestStatus,
  upsertRating,
  type ActionResult,
} from '@/app/actions'
import type {
  Country,
  DestinationCard,
  Rating,
  Region,
  TravelerReview,
  TripRequest,
} from '@/lib/types'

type Section = 'requests' | 'reviews' | 'countries' | 'cards' | 'ratings'

type DrawerState =
  | { type: 'country'; item: Country | null }
  | { type: 'card'; item: DestinationCard | null }
  | { type: 'rating'; item: Rating | null }
  | { type: 'review'; item: TravelerReview }
  | null

const regionLabels: Record<Region, string> = {
  europe: 'Європа',
  asia: 'Азія',
  africa: 'Африка',
  'north-america': 'Північна Америка',
  'south-america': 'Південна Америка',
  australia: 'Австралія та Океанія',
}

const statusLabels: Record<TripRequest['status'], { label: string; style: string }> = {
  new: { label: 'Нова', style: 'border-[#e31b23]/50 bg-[#e31b23]/15 text-red-200' },
  contacted: { label: 'В роботі', style: 'border-amber-500/40 bg-amber-500/10 text-amber-200' },
  archived: { label: 'Архів', style: 'border-white/15 bg-white/5 text-zinc-400' },
}

const inputClass =
  'mt-1.5 block w-full rounded-md border border-white/10 bg-[#191b1f] px-3.5 py-2.5 text-sm text-white outline-none transition focus:border-[#e31b23]'
const labelClass = 'block text-[11px] font-medium tracking-[0.06em] text-zinc-400'

function DrawerFooter({ pending, onCancel }: { pending: boolean; onCancel: () => void }) {
  return (
    <div className="flex justify-end gap-2 border-t border-white/10 pt-4">
      <button
        className="rounded-md border border-white/15 px-4 py-2 text-xs text-zinc-300"
        onClick={onCancel}
        type="button"
      >
        Скасувати
      </button>
      <button
        className="rounded-md bg-[#e31b23] px-5 py-2 text-xs font-semibold text-white hover:bg-[#ff3038] disabled:opacity-50"
        disabled={pending}
        type="submit"
      >
        {pending ? 'Зберігаємо…' : 'Зберегти'}
      </button>
    </div>
  )
}

function RegionFilterPills({
  value,
  onChange,
}: {
  value: 'all' | Region
  onChange: (next: 'all' | Region) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
          value === 'all'
            ? 'border-[#e31b23] bg-[#e31b23] text-white'
            : 'border-white/10 bg-[#17191e] text-zinc-400 hover:text-white'
        }`}
        onClick={() => onChange('all')}
        type="button"
      >
        Усі регіони
      </button>
      {(Object.keys(regionLabels) as Region[]).map((region) => (
        <button
          className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
            value === region
              ? 'border-[#e31b23] bg-[#e31b23] text-white'
              : 'border-white/10 bg-[#17191e] text-zinc-400 hover:text-white'
          }`}
          key={region}
          onClick={() => onChange(region)}
          type="button"
        >
          {regionLabels[region]}
        </button>
      ))}
    </div>
  )
}

export function StaffPanel({
  cards,
  countries,
  ratings,
  reviews,
  tripRequests,
  userName,
}: {
  cards: DestinationCard[]
  countries: Country[]
  ratings: Rating[]
  reviews: TravelerReview[]
  tripRequests: TripRequest[]
  userName: string
}) {
  const router = useRouter()
  const [section, setSection] = useState<Section>('requests')
  const [drawer, setDrawer] = useState<DrawerState>(null)
  const [toast, setToast] = useState<{ text: string; ok: boolean } | null>(null)
  const [pending, startTransition] = useTransition()

  // Filters
  const [requestFilter, setRequestFilter] = useState<'all' | TripRequest['status']>('all')
  const [reviewFilter, setReviewFilter] = useState<'all' | 'pending' | 'approved'>('all')
  const [regionFilter, setRegionFilter] = useState<'all' | Region>('all')
  const [onlyFeatured, setOnlyFeatured] = useState(false)
  const [cardRegionFilter, setCardRegionFilter] = useState<'all' | Region>('all')
  const [query, setQuery] = useState('')

  const newRequestsCount = useMemo(
    () => tripRequests.filter((r) => r.status === 'new').length,
    [tripRequests],
  )
  const pendingReviewsCount = useMemo(
    () => reviews.filter((r) => !r.approved).length,
    [reviews],
  )
  const featuredCountriesCount = useMemo(
    () => countries.filter((c) => c.featured).length,
    [countries],
  )
  const regionStats = useMemo(
    () =>
      (Object.keys(regionLabels) as Region[]).map((region) => {
        const list = countries.filter((c) => c.region === region)
        const onMap = list.filter((c) => c.featured).length
        return { region, total: list.length, onMap }
      }),
    [countries],
  )
  const activeCardsCount = useMemo(
    () => cards.filter((c) => c.active).length,
    [cards],
  )

  const showToast = (text: string, ok = true) => {
    setToast({ text, ok })
    window.setTimeout(() => {
      setToast((current) => (current?.text === text ? null : current))
    }, 3200)
  }

  const runAction = (
    fn: () => Promise<ActionResult>,
    successText: string,
    closeDrawer = false,
  ) => {
    startTransition(async () => {
      const result = await fn()
      if (result.success) {
        if (closeDrawer) setDrawer(null)
        showToast(successText, true)
        router.refresh()
      } else {
        showToast(result.error ?? 'Сталася помилка.', false)
      }
    })
  }

  const normalizedQuery = query.trim().toLowerCase()

  const filteredRequests = useMemo(() => {
    return tripRequests.filter((req) => {
      if (requestFilter !== 'all' && req.status !== requestFilter) return false
      if (!normalizedQuery) return true
      return `${req.travelerName} ${req.countryName} ${req.contact}`
        .toLowerCase()
        .includes(normalizedQuery)
    })
  }, [tripRequests, requestFilter, normalizedQuery])

  const filteredReviews = useMemo(() => {
    return reviews.filter((rev) => {
      if (reviewFilter === 'pending' && rev.approved) return false
      if (reviewFilter === 'approved' && !rev.approved) return false
      if (!normalizedQuery) return true
      return `${rev.travelerName} ${rev.comment} ${rev.country?.nameUk ?? ''}`
        .toLowerCase()
        .includes(normalizedQuery)
    })
  }, [reviews, reviewFilter, normalizedQuery])

  const filteredCountries = useMemo(() => {
    return countries.filter((country) => {
      if (regionFilter !== 'all' && country.region !== regionFilter) return false
      if (onlyFeatured && !country.featured) return false
      if (!normalizedQuery) return true
      return `${country.nameUk} ${country.nameEn} ${country.slug}`
        .toLowerCase()
        .includes(normalizedQuery)
    })
  }, [countries, regionFilter, onlyFeatured, normalizedQuery])

  const filteredCards = useMemo(() => {
    return cards.filter((card) => {
      if (cardRegionFilter !== 'all' && card.country?.region !== cardRegionFilter) return false
      if (!normalizedQuery) return true
      return `${card.titleUk} ${card.titleEn} ${card.country?.nameUk ?? ''}`
        .toLowerCase()
        .includes(normalizedQuery)
    })
  }, [cards, cardRegionFilter, normalizedQuery])

  const filteredRatings = useMemo(() => {
    return ratings.filter((r) => {
      if (!normalizedQuery) return true
      return `${r.labelUk} ${r.labelEn}`.toLowerCase().includes(normalizedQuery)
    })
  }, [ratings, normalizedQuery])

  const navItems: {
    id: Section
    label: string
    hint: string
    badge?: number
    badgeAlert?: boolean
  }[] = [
    {
      id: 'requests',
      label: 'Заявки на тур',
      hint: `${tripRequests.length} усього`,
      badge: newRequestsCount || undefined,
      badgeAlert: newRequestsCount > 0,
    },
    {
      id: 'reviews',
      label: 'Модерація відгуків',
      hint: `${reviews.length} усього`,
      badge: pendingReviewsCount || undefined,
      badgeAlert: pendingReviewsCount > 0,
    },
    {
      id: 'countries',
      label: 'Каталог країн',
      hint: `${countries.length} країн`,
    },
    {
      id: 'cards',
      label: 'Картки напрямків',
      hint: `${activeCardsCount} / ${cards.length} активні`,
    },
    {
      id: 'ratings',
      label: 'Рейтинги',
      hint: `${ratings.length} позицій`,
    },
  ]

  const switchSection = (next: Section) => {
    setSection(next)
    setQuery('')
    setDrawer(null)
  }

  return (
    <div className="min-h-screen bg-[#0a0b0d] text-zinc-100">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0d0e11]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-md border border-[#e31b23]/50 bg-[#e31b23]/15 text-xs font-semibold text-[#e31b23]">
              U
            </span>
            <div>
              <p className="text-[10px] font-semibold tracking-[0.22em] text-[#e31b23]">
                UMBRELLA ADMIN
              </p>
              <h1 className="font-[Manrope] text-base font-medium text-white sm:text-lg">
                Панель керування контентом
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <div className="hidden text-right text-xs text-zinc-400 md:block">
              <span className="block text-[10px] text-zinc-500">Співробітник</span>
              <strong className="font-medium text-zinc-200">{userName}</strong>
            </div>
            <Link
              className="rounded-md border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-medium text-zinc-200 transition hover:border-white/30 hover:bg-white/10"
              href="/"
            >
              ← На сайт
            </Link>
            <button
              className="rounded-md border border-red-500/30 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-200 transition hover:bg-red-500/20 disabled:opacity-50"
              disabled={pending}
              onClick={() =>
                startTransition(async () => {
                  await logoutStaff()
                  router.push('/staff')
                  router.refresh()
                })
              }
              type="button"
            >
              Вийти
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
        {/* KPI Overview Strip */}
        <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
          <button
            className="rounded-lg border border-white/10 bg-[#121418] p-4 text-left transition hover:border-[#e31b23]/50"
            onClick={() => {
              switchSection('requests')
              setRequestFilter('new')
            }}
            type="button"
          >
            <span className="text-[11px] text-zinc-400">Нові заявки на тур</span>
            <div className="mt-2 flex items-baseline justify-between">
              <strong className="font-[Manrope] text-2xl font-semibold text-white">
                {newRequestsCount}
              </strong>
              <span className="text-[11px] text-[#e31b23]">Переглянути →</span>
            </div>
          </button>

          <button
            className="rounded-lg border border-white/10 bg-[#121418] p-4 text-left transition hover:border-amber-500/50"
            onClick={() => {
              switchSection('reviews')
              setReviewFilter('pending')
            }}
            type="button"
          >
            <span className="text-[11px] text-zinc-400">Відгуки на модерації</span>
            <div className="mt-2 flex items-baseline justify-between">
              <strong className="font-[Manrope] text-2xl font-semibold text-white">
                {pendingReviewsCount}
              </strong>
              <span className="text-[11px] text-amber-300">Перевірити →</span>
            </div>
          </button>

          <button
            className="rounded-lg border border-white/10 bg-[#121418] p-4 text-left transition hover:border-white/30"
            onClick={() => {
              switchSection('countries')
              setOnlyFeatured(true)
            }}
            type="button"
          >
            <span className="text-[11px] text-zinc-400">Країни на мапі регіонів</span>
            <div className="mt-2 flex items-baseline justify-between">
              <strong className="font-[Manrope] text-2xl font-semibold text-white">
                {featuredCountriesCount}
                <span className="ml-1 text-sm font-normal text-zinc-500">
                  / {countries.length}
                </span>
              </strong>
              <span className="text-[11px] text-zinc-400">Розширити →</span>
            </div>
          </button>

          <button
            className="rounded-lg border border-white/10 bg-[#121418] p-4 text-left transition hover:border-white/30"
            onClick={() => switchSection('cards')}
            type="button"
          >
            <span className="text-[11px] text-zinc-400">Активні картки мапи</span>
            <div className="mt-2 flex items-baseline justify-between">
              <strong className="font-[Manrope] text-2xl font-semibold text-white">
                {activeCardsCount}
                <span className="ml-1 text-sm font-normal text-zinc-500">
                  / {cards.length}
                </span>
              </strong>
              <span className="text-[11px] text-zinc-400">Редагувати →</span>
            </div>
          </button>
        </div>

        {/* Main Workspace: Sidebar + Content */}
        <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
          {/* Sidebar Navigation */}
          <aside className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {navItems.map((item) => {
              const active = section === item.id
              return (
                <button
                  className={`flex shrink-0 items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition lg:w-full ${
                    active
                      ? 'border-[#e31b23]/70 bg-[#e31b23]/15 text-white'
                      : 'border-white/10 bg-[#121418] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
                  }`}
                  key={item.id}
                  onClick={() => switchSection(item.id)}
                  type="button"
                >
                  <div>
                    <div className="text-sm font-medium">{item.label}</div>
                    <div className="mt-0.5 text-[11px] text-zinc-500">{item.hint}</div>
                  </div>
                  {item.badge !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        item.badgeAlert
                          ? 'bg-[#e31b23] text-white'
                          : 'bg-white/10 text-zinc-300'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </aside>

          {/* Content Area */}
          <main className="min-w-0 rounded-xl border border-white/10 bg-[#111317] p-4 sm:p-6">
            {/* Section 1: Trip Requests */}
            {section === 'requests' && (
              <div>
                <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-[Manrope] text-2xl font-medium text-white">
                      Заявки мандрівників
                    </h2>
                    <p className="mt-1 text-xs text-zinc-400">
                      Вхідні анкети з форми «Моя подорож». Змінюйте статус в один клік.
                    </p>
                  </div>
                  <input
                    className="w-full rounded-md border border-white/10 bg-[#181a1f] px-3.5 py-2 text-sm text-white outline-none focus:border-[#e31b23] sm:w-64"
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Пошук за ім’ям, країною…"
                    value={query}
                  />
                </div>

                <div className="mb-5 flex flex-wrap gap-2">
                  {(
                    [
                      ['all', `Усі (${tripRequests.length})`],
                      ['new', `Нові (${newRequestsCount})`],
                      ['contacted', 'В роботі'],
                      ['archived', 'Архів'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                        requestFilter === key
                          ? 'border-[#e31b23] bg-[#e31b23] text-white'
                          : 'border-white/10 bg-[#17191e] text-zinc-400 hover:text-white'
                      }`}
                      key={key}
                      onClick={() => setRequestFilter(key)}
                      type="button"
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {filteredRequests.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-white/10 p-10 text-center text-sm text-zinc-500">
                    За обраним фільтром заявок немає.
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {filteredRequests.map((req) => (
                      <div
                        className="flex flex-col justify-between gap-4 rounded-lg border border-white/10 bg-[#16181d] p-4 md:flex-row md:items-center"
                        key={req.id}
                      >
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <strong className="font-[Manrope] text-base font-medium text-white">
                              {req.travelerName}
                            </strong>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${statusLabels[req.status].style}`}
                            >
                              {statusLabels[req.status].label}
                            </span>
                            <span className="rounded bg-white/5 px-2 py-0.5 text-xs text-zinc-300">
                              {req.countryName}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-zinc-400">
                            <span>Контакт: {req.contact}</span>
                            <span>
                              Дати: {req.startDate} → {req.endDate}
                            </span>
                            <span>Мандрівників: {req.travelersCount}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            aria-label="Статус заявки"
                            className="rounded-md border border-white/15 bg-[#1d2026] px-3 py-1.5 text-xs text-white outline-none focus:border-[#e31b23]"
                            disabled={pending}
                            onChange={(e) =>
                              runAction(
                                () =>
                                  updateTripRequestStatus(
                                    req.id,
                                    e.target.value as TripRequest['status'],
                                  ),
                                'Статус заявки оновлено',
                              )
                            }
                            value={req.status}
                          >
                            <option value="new">Нова</option>
                            <option value="contacted">В роботі</option>
                            <option value="archived">Архів</option>
                          </select>
                          <button
                            className="rounded-md border border-red-500/25 px-3 py-1.5 text-xs text-red-300 transition hover:bg-red-500/15 disabled:opacity-40"
                            disabled={pending}
                            onClick={() =>
                              runAction(
                                () => deleteTripRequest(req.id),
                                'Заявку видалено',
                              )
                            }
                            type="button"
                          >
                            Видалити
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Section 2: Reviews Moderation */}
            {section === 'reviews' && (
              <div>
                <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-[Manrope] text-2xl font-medium text-white">
                      Модерація відгуків
                    </h2>
                    <p className="mt-1 text-xs text-zinc-400">
                      Публікуйте або приховуйте відгуки мандрівників без зайвих форм.
                    </p>
                  </div>
                  <input
                    className="w-full rounded-md border border-white/10 bg-[#181a1f] px-3.5 py-2 text-sm text-white outline-none focus:border-[#e31b23] sm:w-64"
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Пошук за автором або текстом…"
                    value={query}
                  />
                </div>

                <div className="mb-5 flex flex-wrap gap-2">
                  {(
                    [
                      ['all', `Усі (${reviews.length})`],
                      ['pending', `На модерації (${pendingReviewsCount})`],
                      ['approved', `Опубліковані (${reviews.length - pendingReviewsCount})`],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      className={`rounded-md border px-3 py-1.5 text-xs font-medium transition ${
                        reviewFilter === key
                          ? 'border-[#e31b23] bg-[#e31b23] text-white'
                          : 'border-white/10 bg-[#17191e] text-zinc-400 hover:text-white'
                      }`}
                      key={key}
                      onClick={() => setReviewFilter(key)}
                      type="button"
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {filteredReviews.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-white/10 p-10 text-center text-sm text-zinc-500">
                    Відгуків за цим фільтром немає.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {filteredReviews.map((rev) => (
                      <article
                        className="rounded-lg border border-white/10 bg-[#16181d] p-4"
                        key={rev.id}
                      >
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                          <div>
                            <div className="flex flex-wrap items-center gap-2.5">
                              <strong className="font-[Manrope] text-base font-medium text-white">
                                {rev.travelerName}
                              </strong>
                              <span className="rounded bg-white/5 px-2 py-0.5 text-xs text-zinc-300">
                                {rev.country?.nameUk ?? 'Без країни'}
                              </span>
                              <span className="text-xs text-[#ff4048]">
                                {'★'.repeat(rev.rating)}
                                {'☆'.repeat(5 - rev.rating)}
                              </span>
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                                  rev.approved
                                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                                    : 'border-amber-500/40 bg-amber-500/10 text-amber-200'
                                }`}
                              >
                                {rev.approved ? 'Опубліковано' : 'На модерації'}
                              </span>
                            </div>
                            <p className="mt-2.5 text-sm leading-6 text-zinc-300">
                              {rev.comment}
                            </p>
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <button
                              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition disabled:opacity-40 ${
                                rev.approved
                                  ? 'border-white/15 bg-white/5 text-zinc-300 hover:bg-white/10'
                                  : 'border-emerald-500/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                              }`}
                              disabled={pending}
                              onClick={() =>
                                runAction(
                                  () => toggleReviewApproval(rev.id, !rev.approved),
                                  rev.approved ? 'Відгук приховано' : 'Відгук опубліковано',
                                )
                              }
                              type="button"
                            >
                              {rev.approved ? 'Приховати' : 'Опублікувати'}
                            </button>
                            <button
                              className="rounded-md border border-white/15 px-3 py-1.5 text-xs text-zinc-200 transition hover:border-white/35"
                              onClick={() => setDrawer({ type: 'review', item: rev })}
                              type="button"
                            >
                              Редагувати
                            </button>
                            <button
                              className="rounded-md border border-red-500/25 px-3 py-1.5 text-xs text-red-300 transition hover:bg-red-500/15 disabled:opacity-40"
                              disabled={pending}
                              onClick={() =>
                                runAction(
                                  () => deleteTravelerReview(rev.id),
                                  'Відгук видалено',
                                )
                              }
                              type="button"
                            >
                              Видалити
                            </button>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Section 3: Countries Table */}
            {section === 'countries' && (
              <div>
                <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-[Manrope] text-2xl font-medium text-white">
                      Каталог країн ({filteredCountries.length})
                    </h2>
                    <p className="mt-1 text-xs text-zinc-400">
                      Вмикайте країни кнопкою «На мапі», щоб розширити список при кліку на регіон на карті, або додайте нову країну.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="flex cursor-pointer items-center gap-2 rounded-md border border-white/10 bg-[#17191e] px-3 py-2 text-xs text-zinc-300">
                      <input
                        checked={onlyFeatured}
                        onChange={(e) => setOnlyFeatured(e.target.checked)}
                        type="checkbox"
                      />
                      Тільки на мапі
                    </label>
                    <input
                      className="w-full rounded-md border border-white/10 bg-[#181a1f] px-3.5 py-2 text-sm text-white outline-none focus:border-[#e31b23] sm:w-52"
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Пошук країни…"
                      value={query}
                    />
                    <button
                      className="rounded-md bg-[#e31b23] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#ff3038]"
                      onClick={() => setDrawer({ type: 'country', item: null })}
                      type="button"
                    >
                      + Додати країну
                    </button>
                  </div>
                </div>

                {/* Live Region Counts & Bulk Expand Bar */}
                <div className="mb-4 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
                  {regionStats.map(({ region, total, onMap }) => {
                    const selected = regionFilter === region
                    return (
                      <button
                        className={`rounded-lg border px-3 py-2.5 text-left transition ${
                          selected
                            ? 'border-[#e31b23] bg-[#e31b23]/15 text-white'
                            : 'border-white/10 bg-[#16181d] text-zinc-300 hover:border-white/25'
                        }`}
                        key={region}
                        onClick={() =>
                          setRegionFilter(selected ? 'all' : region)
                        }
                        type="button"
                      >
                        <div className="truncate text-xs font-medium">
                          {regionLabels[region]}
                        </div>
                        <div className="mt-1 flex items-baseline justify-between text-[11px] text-zinc-400">
                          <span>На мапі:</span>
                          <strong className="text-white">
                            {onMap} / {total}
                          </strong>
                        </div>
                      </button>
                    )
                  })}
                </div>

                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <RegionFilterPills onChange={setRegionFilter} value={regionFilter} />

                  {regionFilter !== 'all' && (
                    <div className="flex items-center gap-2">
                      <button
                        className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-200 transition hover:bg-emerald-500/20"
                        disabled={pending}
                        onClick={() =>
                          runAction(
                            () => setRegionFeatured(regionFilter, true),
                            `${regionLabels[regionFilter]}: увімкнено всі країни на мапі`,
                          )
                        }
                        type="button"
                      >
                        Увімкнути всі в регіоні
                      </button>
                      <button
                        className="rounded-md border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-zinc-300 transition hover:bg-white/10"
                        disabled={pending}
                        onClick={() =>
                          runAction(
                            () => setRegionFeatured(regionFilter, false),
                            `${regionLabels[regionFilter]}: країни приховано з мапи`,
                          )
                        }
                        type="button"
                      >
                        Приховати всі
                      </button>
                    </div>
                  )}
                </div>

                <div className="overflow-x-auto rounded-lg border border-white/10">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="border-b border-white/10 bg-[#16181d] text-[11px] uppercase tracking-wider text-zinc-400">
                      <tr>
                        <th className="px-4 py-3 font-medium">Країна</th>
                        <th className="px-4 py-3 font-medium">Регіон</th>
                        <th className="hidden px-4 py-3 font-medium md:table-cell">Опис</th>
                        <th className="px-4 py-3 font-medium">На мапі регіону</th>
                        <th className="px-4 py-3 text-right font-medium">Дії</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredCountries.map((country) => (
                        <tr
                          className="transition hover:bg-white/[0.03]"
                          key={country.id}
                        >
                          <td className="px-4 py-3">
                            <div className="font-medium text-white">{country.nameUk}</div>
                            <div className="text-xs text-zinc-500">{country.nameEn}</div>
                          </td>
                          <td className="px-4 py-3 text-xs text-zinc-300">
                            {regionLabels[country.region]}
                          </td>
                          <td className="hidden max-w-md truncate px-4 py-3 text-xs text-zinc-400 md:table-cell">
                            {country.summaryUk || '—'}
                          </td>
                          <td className="px-4 py-3">
                            <button
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                                country.featured
                                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                                  : 'border-white/10 bg-white/5 text-zinc-400 hover:text-white'
                              }`}
                              disabled={pending}
                              onClick={() =>
                                runAction(
                                  () => toggleCountryFeatured(country.id, !country.featured),
                                  country.featured
                                    ? `${country.nameUk}: прибрано з мапи регіону`
                                    : `${country.nameUk}: додано на мапу регіону`,
                                )
                              }
                              type="button"
                            >
                              {country.featured ? '✓ На мапі' : 'Приховано'}
                            </button>
                          </td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex gap-2">
                              <button
                                className="rounded-md border border-white/15 bg-[#181a1f] px-3 py-1.5 text-xs text-zinc-200 transition hover:border-[#e31b23] hover:text-white"
                                onClick={() => setDrawer({ type: 'country', item: country })}
                                type="button"
                              >
                                Редагувати
                              </button>
                              <button
                                className="rounded-md border border-red-500/25 px-2.5 py-1.5 text-xs text-red-300 transition hover:bg-red-500/15"
                                disabled={pending}
                                onClick={() =>
                                  runAction(
                                    () => deleteCountry(country.id),
                                    `Країну «${country.nameUk}» видалено`,
                                  )
                                }
                                type="button"
                              >
                                Видалити
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Section 4: Destination Cards */}
            {section === 'cards' && (
              <div>
                <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-[Manrope] text-2xl font-medium text-white">
                      Картки напрямків ({filteredCards.length})
                    </h2>
                    <p className="mt-1 text-xs text-zinc-400">
                      Картки, що показуються після кліку на регіон на мапі світу.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      className="w-full rounded-md border border-white/10 bg-[#181a1f] px-3.5 py-2 text-sm text-white outline-none focus:border-[#e31b23] sm:w-56"
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Пошук картки…"
                      value={query}
                    />
                    <button
                      className="rounded-md bg-[#e31b23] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#ff3038]"
                      onClick={() => setDrawer({ type: 'card', item: null })}
                      type="button"
                    >
                      + Додати картку
                    </button>
                  </div>
                </div>

                <div className="mb-5">
                  <RegionFilterPills onChange={setCardRegionFilter} value={cardRegionFilter} />
                </div>

                <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                  {filteredCards.map((card) => (
                    <div
                      className="flex flex-col justify-between overflow-hidden rounded-lg border border-white/10 bg-[#16181d]"
                      key={card.id}
                    >
                      <div>
                        <div className="relative h-36 w-full bg-[#1d2026]">
                          {(card.imageUrl || card.country?.imageUrl) && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              alt={card.titleUk}
                              className="h-full w-full object-cover opacity-85"
                              src={card.imageUrl || card.country?.imageUrl || ''}
                            />
                          )}
                          <span
                            className={`absolute right-3 top-3 rounded-full border px-2.5 py-0.5 text-[11px] font-medium backdrop-blur-md ${
                              card.active
                                ? 'border-emerald-400/50 bg-emerald-950/70 text-emerald-200'
                                : 'border-white/20 bg-black/70 text-zinc-300'
                            }`}
                          >
                            {card.active ? 'Активна' : 'Прихована'}
                          </span>
                        </div>
                        <div className="p-4">
                          <div className="text-[11px] text-[#e31b23]">
                            {card.country ? regionLabels[card.country.region] : 'Регіон'}
                          </div>
                          <h3 className="mt-1 font-[Manrope] text-lg font-medium text-white">
                            {card.titleUk}
                          </h3>
                          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-zinc-400">
                            {card.descriptionUk || 'Без опису'}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 border-t border-white/10 px-4 py-3">
                        <button
                          className="rounded border border-white/15 px-2.5 py-1 text-xs text-zinc-300 hover:bg-white/10"
                          disabled={pending}
                          onClick={() =>
                            runAction(
                              () => toggleDestinationCardActive(card.id, !card.active),
                              card.active ? 'Картку приховано' : 'Картку активовано',
                            )
                          }
                          type="button"
                        >
                          {card.active ? 'Приховати' : 'Активувати'}
                        </button>
                        <div className="flex items-center gap-2">
                          <button
                            className="rounded border border-white/15 bg-white/5 px-3 py-1 text-xs text-white hover:border-[#e31b23]"
                            onClick={() => setDrawer({ type: 'card', item: card })}
                            type="button"
                          >
                            Редагувати
                          </button>
                          <button
                            className="rounded border border-red-500/25 px-2.5 py-1 text-xs text-red-300 hover:bg-red-500/15"
                            disabled={pending}
                            onClick={() =>
                              runAction(
                                () => deleteDestinationCard(card.id),
                                'Картку видалено',
                              )
                            }
                            type="button"
                          >
                            Видалити
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section 5: Ratings */}
            {section === 'ratings' && (
              <div>
                <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-[Manrope] text-2xl font-medium text-white">
                      Рейтинг напрямків ({filteredRatings.length})
                    </h2>
                    <p className="mt-1 text-xs text-zinc-400">
                      Відображається на екрані «Рейтинг і відгуки».
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <input
                      className="w-full rounded-md border border-white/10 bg-[#181a1f] px-3.5 py-2 text-sm text-white outline-none focus:border-[#e31b23] sm:w-56"
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Пошук за країною…"
                      value={query}
                    />
                    <button
                      className="rounded-md bg-[#e31b23] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#ff3038]"
                      onClick={() => setDrawer({ type: 'rating', item: null })}
                      type="button"
                    >
                      + Додати рейтинг
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-lg border border-white/10">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="border-b border-white/10 bg-[#16181d] text-[11px] uppercase tracking-wider text-zinc-400">
                      <tr>
                        <th className="px-4 py-3 font-medium">#</th>
                        <th className="px-4 py-3 font-medium">Країна</th>
                        <th className="px-4 py-3 font-medium">Оцінка</th>
                        <th className="px-4 py-3 font-medium">Відгуків</th>
                        <th className="px-4 py-3 text-right font-medium">Дії</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredRatings.map((item, idx) => (
                        <tr className="hover:bg-white/[0.03]" key={item.id}>
                          <td className="px-4 py-3 text-xs text-[#e31b23]">
                            {String(idx + 1).padStart(2, '0')}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium text-white">{item.labelUk}</div>
                            <div className="text-xs text-zinc-500">{item.labelEn}</div>
                          </td>
                          <td className="px-4 py-3 font-medium text-white">
                            {item.score.toFixed(1)} <span className="text-[#ff4048]">★</span>
                          </td>
                          <td className="px-4 py-3 text-zinc-300">{item.reviewCount}</td>
                          <td className="px-4 py-3 text-right">
                            <div className="inline-flex gap-2">
                              <button
                                className="rounded-md border border-white/15 bg-[#181a1f] px-3 py-1.5 text-xs text-zinc-200 hover:border-[#e31b23]"
                                onClick={() => setDrawer({ type: 'rating', item })}
                                type="button"
                              >
                                Редагувати
                              </button>
                              <button
                                className="rounded-md border border-red-500/25 px-3 py-1.5 text-xs text-red-300 hover:bg-red-500/15"
                                disabled={pending}
                                onClick={() =>
                                  runAction(
                                    () => deleteRating(item.id),
                                    'Рейтинг видалено',
                                  )
                                }
                                type="button"
                              >
                                Видалити
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Slide-over Editor Drawer */}
      {drawer && (
        <div
          aria-modal="true"
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
          onClick={() => setDrawer(null)}
          role="dialog"
        >
          <div
            className="h-full w-full max-w-lg overflow-y-auto border-l border-white/10 bg-[#121418] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <p className="text-[10px] font-semibold tracking-[0.2em] text-[#e31b23]">
                  РЕДАКТОР
                </p>
                <h3 className="mt-1 font-[Manrope] text-xl font-medium text-white">
                  {drawer.type === 'country' &&
                    (drawer.item ? `Країна: ${drawer.item.nameUk}` : 'Нова країна')}
                  {drawer.type === 'card' &&
                    (drawer.item ? `Картка: ${drawer.item.titleUk}` : 'Нова картка напрямку')}
                  {drawer.type === 'rating' &&
                    (drawer.item ? `Рейтинг: ${drawer.item.labelUk}` : 'Додати рейтинг країни')}
                  {drawer.type === 'review' && `Відгук: ${drawer.item.travelerName}`}
                </h3>
              </div>
              <button
                className="rounded-md border border-white/15 px-3 py-1.5 text-xs text-zinc-300 hover:text-white"
                onClick={() => setDrawer(null)}
                type="button"
              >
                ✕ Закрити
              </button>
            </div>

            {drawer.type === 'country' && (
              <form
                className="space-y-4"
                key={drawer.item?.id ?? 'new-country'}
                onSubmit={(e) => {
                  e.preventDefault()
                  const data = new FormData(e.currentTarget)
                  runAction(
                    () =>
                      drawer.item ? updateCountry(data) : createCountry(data),
                    drawer.item ? 'Країну оновлено' : 'Країну додано',
                    true,
                  )
                }}
              >
                {drawer.item ? (
                  <input name="id" type="hidden" value={drawer.item.id} />
                ) : (
                  <label className={labelClass}>
                    Регіон
                    <select
                      className={inputClass}
                      defaultValue={regionFilter !== 'all' ? regionFilter : 'europe'}
                      name="region"
                      required
                    >
                      {(Object.keys(regionLabels) as Region[]).map((region) => (
                        <option key={region} value={region}>
                          {regionLabels[region]}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className={labelClass}>
                    Назва (UA)
                    <input
                      className={inputClass}
                      defaultValue={drawer.item?.nameUk ?? ''}
                      name="nameUk"
                      required
                    />
                  </label>
                  <label className={labelClass}>
                    Назва (EN)
                    <input
                      className={inputClass}
                      defaultValue={drawer.item?.nameEn ?? ''}
                      name="nameEn"
                      required
                    />
                  </label>
                </div>
                <label className={labelClass}>
                  Опис (UA)
                  <textarea
                    className={inputClass}
                    defaultValue={drawer.item?.summaryUk ?? ''}
                    name="summaryUk"
                    rows={3}
                  />
                </label>
                <label className={labelClass}>
                  Опис (EN)
                  <textarea
                    className={inputClass}
                    defaultValue={drawer.item?.summaryEn ?? ''}
                    name="summaryEn"
                    rows={3}
                  />
                </label>
                <label className={labelClass}>
                  URL зображення
                  <input
                    className={inputClass}
                    defaultValue={drawer.item?.imageUrl ?? ''}
                    name="imageUrl"
                    placeholder="https://..."
                  />
                </label>
                <label className="flex items-center gap-2.5 text-sm text-zinc-300">
                  <input
                    defaultChecked={drawer.item ? drawer.item.featured : true}
                    name="featured"
                    type="checkbox"
                  />
                  Показувати на мапі при натисканні на регіон
                </label>
                <DrawerFooter onCancel={() => setDrawer(null)} pending={pending} />
              </form>
            )}

            {drawer.type === 'card' && (
              <form
                className="space-y-4"
                key={drawer.item?.id ?? 'new-card'}
                onSubmit={(e) => {
                  e.preventDefault()
                  const data = new FormData(e.currentTarget)
                  runAction(
                    () =>
                      drawer.item
                        ? updateDestinationCard(data)
                        : createDestinationCard(data),
                    drawer.item ? 'Картку оновлено' : 'Картку створено',
                    true,
                  )
                }}
              >
                {drawer.item ? (
                  <input name="id" type="hidden" value={drawer.item.id} />
                ) : (
                  <label className={labelClass}>
                    Країна
                    <select className={inputClass} name="countryId" required>
                      {countries.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nameUk} ({regionLabels[c.region]})
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className={labelClass}>
                    Заголовок (UA)
                    <input
                      className={inputClass}
                      defaultValue={drawer.item?.titleUk ?? ''}
                      name="titleUk"
                      required
                    />
                  </label>
                  <label className={labelClass}>
                    Заголовок (EN)
                    <input
                      className={inputClass}
                      defaultValue={drawer.item?.titleEn ?? ''}
                      name="titleEn"
                      required
                    />
                  </label>
                </div>
                <label className={labelClass}>
                  Опис (UA)
                  <textarea
                    className={inputClass}
                    defaultValue={drawer.item?.descriptionUk ?? ''}
                    name="descriptionUk"
                    rows={3}
                  />
                </label>
                <label className={labelClass}>
                  Опис (EN)
                  <textarea
                    className={inputClass}
                    defaultValue={drawer.item?.descriptionEn ?? ''}
                    name="descriptionEn"
                    rows={3}
                  />
                </label>
                <label className={labelClass}>
                  URL зображення (опційно)
                  <input
                    className={inputClass}
                    defaultValue={drawer.item?.imageUrl ?? ''}
                    name="imageUrl"
                    placeholder="https://..."
                  />
                </label>
                <label className="flex items-center gap-2.5 text-sm text-zinc-300">
                  <input
                    defaultChecked={drawer.item ? drawer.item.active : true}
                    name="active"
                    type="checkbox"
                  />
                  Активна на сайті
                </label>
                <DrawerFooter onCancel={() => setDrawer(null)} pending={pending} />
              </form>
            )}

            {drawer.type === 'rating' && (
              <form
                className="space-y-4"
                key={drawer.item?.id ?? 'new-rating'}
                onSubmit={(e) => {
                  e.preventDefault()
                  const data = new FormData(e.currentTarget)
                  runAction(
                    () => upsertRating(data),
                    drawer.item ? 'Рейтинг оновлено' : 'Рейтинг додано',
                    true,
                  )
                }}
              >
                {drawer.item ? (
                  <input name="id" type="hidden" value={drawer.item.id} />
                ) : (
                  <label className={labelClass}>
                    Країна
                    <select className={inputClass} name="countryId" required>
                      {countries.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nameUk}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <div className="grid grid-cols-2 gap-4">
                  <label className={labelClass}>
                    Оцінка (1–5)
                    <input
                      className={inputClass}
                      defaultValue={drawer.item?.score ?? 4.8}
                      max="5"
                      min="1"
                      name="score"
                      required
                      step="0.1"
                      type="number"
                    />
                  </label>
                  <label className={labelClass}>
                    Кількість відгуків
                    <input
                      className={inputClass}
                      defaultValue={drawer.item?.reviewCount ?? 50}
                      min="0"
                      name="reviewCount"
                      required
                      type="number"
                    />
                  </label>
                </div>
                <DrawerFooter onCancel={() => setDrawer(null)} pending={pending} />
              </form>
            )}

            {drawer.type === 'review' && (
              <form
                className="space-y-4"
                key={drawer.item.id}
                onSubmit={(e) => {
                  e.preventDefault()
                  const data = new FormData(e.currentTarget)
                  runAction(
                    () => updateTravelerReview(data),
                    'Відгук оновлено',
                    true,
                  )
                }}
              >
                <input name="id" type="hidden" value={drawer.item.id} />
                <div className="grid gap-4 sm:grid-cols-[1fr_110px]">
                  <label className={labelClass}>
                    Ім’я мандрівника
                    <input
                      className={inputClass}
                      defaultValue={drawer.item.travelerName}
                      name="travelerName"
                      required
                    />
                  </label>
                  <label className={labelClass}>
                    Оцінка
                    <input
                      className={inputClass}
                      defaultValue={drawer.item.rating}
                      max="5"
                      min="1"
                      name="rating"
                      required
                      type="number"
                    />
                  </label>
                </div>
                <label className={labelClass}>
                  Текст відгуку
                  <textarea
                    className={inputClass}
                    defaultValue={drawer.item.comment}
                    minLength={10}
                    name="comment"
                    required
                    rows={5}
                  />
                </label>
                <label className="flex items-center gap-2.5 text-sm text-zinc-300">
                  <input
                    defaultChecked={drawer.item.approved}
                    name="approved"
                    type="checkbox"
                  />
                  Опублікований для відвідувачів
                </label>
                <DrawerFooter onCancel={() => setDrawer(null)} pending={pending} />
              </form>
            )}
          </div>
        </div>
      )}

      {/* Floating Toast */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-lg border px-4 py-3 text-xs font-medium shadow-xl backdrop-blur-md ${
            toast.ok
              ? 'border-emerald-500/40 bg-emerald-950/90 text-emerald-100'
              : 'border-red-500/40 bg-red-950/90 text-red-100'
          }`}
          role="status"
        >
          {toast.text}
        </div>
      )}
    </div>
  )
}
