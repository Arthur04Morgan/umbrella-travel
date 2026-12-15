'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState, useTransition } from 'react'
import type {
  Country,
  DestinationCard,
  Rating,
  TravelerReview,
} from '@/payload-types'
import {
  logoutStaff,
  updateCountry,
  updateDestinationCard,
  updateRating,
  updateTravelerReview,
} from '@/app/(frontend)/actions'
import { UmbrellaLoader } from '@/components/UmbrellaLoader'

type Tab = 'countries' | 'cards' | 'ratings' | 'reviews'
type Result = { error?: string; success: boolean }

function countryName(value: string | Country) {
  return typeof value === 'object' ? value.nameUk : 'Країна'
}

function EditorForm({
  action,
  children,
}: {
  action: (data: FormData) => Promise<Result>
  children: React.ReactNode
}) {
  const router = useRouter()
  const [message, setMessage] = useState('')
  const [pending, startTransition] = useTransition()

  return (
    <form
      className="grid gap-4 border border-white/10 bg-[#151619] p-5"
      onSubmit={(event) => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        startTransition(async () => {
          const result = await action(form)
          setMessage(result.success ? 'Збережено' : result.error ?? 'Помилка')
          if (result.success) router.refresh()
        })
      }}
    >
      {children}
      <div className="flex items-center justify-between border-t border-white/10 pt-4">
        <span className={`text-xs ${message === 'Збережено' ? 'text-emerald-400' : 'text-red-300'}`}>
          {message}
        </span>
        <button
          className="bg-[#e31b23] px-5 py-3 text-[10px] font-semibold tracking-[0.15em] text-white disabled:opacity-40"
          disabled={pending}
          type="submit"
        >
          {pending ? 'ЗБЕРІГАЄМО…' : 'ЗБЕРЕГТИ'}
        </button>
      </div>
    </form>
  )
}

const inputClass =
  'mt-2 block w-full border border-white/10 bg-[#202125] px-3 py-3 text-sm text-white outline-none focus:border-[#e31b23]'
const labelClass = 'block text-[9px] font-semibold tracking-[0.14em] text-zinc-500'

export function StaffPanel({
  cards,
  countries,
  ratings,
  reviews,
  userName,
}: {
  cards: DestinationCard[]
  countries: Country[]
  ratings: Rating[]
  reviews: TravelerReview[]
  userName: string
}) {
  const router = useRouter()
  const [opening, setOpening] = useState(true)
  const [tab, setTab] = useState<Tab>('countries')
  const [query, setQuery] = useState('')
  const [loggingOut, startLogout] = useTransition()

  useEffect(() => {
    const timer = window.setTimeout(() => setOpening(false), 1650)
    return () => window.clearTimeout(timer)
  }, [])

  const visibleCountries = countries.filter((country) =>
    `${country.nameUk} ${country.nameEn}`.toLowerCase().includes(query.toLowerCase()),
  )

  const tabs: { id: Tab; label: string; count: number }[] = [
    { count: countries.length, id: 'countries', label: 'Країни' },
    { count: cards.length, id: 'cards', label: 'Картки напрямків' },
    { count: ratings.length, id: 'ratings', label: 'Рейтинги' },
    { count: reviews.length, id: 'reviews', label: 'Відгуки' },
  ]

  return (
    <main className="min-h-screen bg-[#0b0c0e] text-white">
      {opening && (
        <UmbrellaLoader
          detail="Синхронізуємо країни, рейтинги та відгуки"
          long
          title="Відкриваємо панель співробітників"
        />
      )}
      <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0b0c0e]/95 px-5 py-4 backdrop-blur-xl md:px-10">
        <div className="mx-auto flex max-w-[1500px] items-center gap-5">
          <div>
            <p className="text-[9px] tracking-[0.22em] text-[#e31b23]">UMBRELLA CORPORATION</p>
            <h1 className="mt-1 font-[Manrope] text-xl font-light">Контент-панель</h1>
          </div>
          <div className="ml-auto hidden text-right text-xs text-zinc-500 sm:block">
            Сесію відкрито
            <strong className="mt-1 block text-zinc-200">{userName}</strong>
          </div>
          <button
            className="border border-white/15 px-4 py-3 text-[9px] tracking-[0.14em] text-zinc-300 hover:border-[#e31b23] hover:text-white"
            disabled={loggingOut}
            onClick={() =>
              startLogout(async () => {
                await logoutStaff()
                router.push('/staff')
                router.refresh()
              })
            }
            type="button"
          >
            ВИЙТИ
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] px-5 py-8 md:px-10">
        <div className="mb-8 grid gap-6 border border-white/10 bg-[#111214] p-6 md:grid-cols-[1fr_auto]">
          <div>
            <p className="text-[10px] tracking-[0.2em] text-[#e31b23]">LIVE CONTENT</p>
            <h2 className="mt-3 font-[Manrope] text-3xl font-light md:text-5xl">
              Керуйте подорожами без зміни коду
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-400">
              Збережені зміни інвалідують кеш і автоматично стають доступними наступним відвідувачам.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-px self-start bg-white/10">
            <div className="bg-[#191a1d] p-4 text-center">
              <b className="font-[Manrope] text-2xl font-light">{countries.length}</b>
              <small className="mt-1 block text-[8px] tracking-[0.12em] text-zinc-500">КРАЇН</small>
            </div>
            <div className="bg-[#191a1d] p-4 text-center">
              <b className="font-[Manrope] text-2xl font-light">{reviews.length}</b>
              <small className="mt-1 block text-[8px] tracking-[0.12em] text-zinc-500">ВІДГУКІВ</small>
            </div>
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {tabs.map((item) => (
            <button
              className={`border px-4 py-3 text-[10px] tracking-[0.12em] transition ${
                tab === item.id
                  ? 'border-[#e31b23] bg-[#e31b23] text-white'
                  : 'border-white/10 bg-[#151619] text-zinc-400 hover:border-white/30'
              }`}
              key={item.id}
              onClick={() => setTab(item.id)}
              type="button"
            >
              {item.label} <span className="ml-2 opacity-60">{item.count}</span>
            </button>
          ))}
        </div>

        {tab === 'countries' && (
          <section>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <p className="text-[10px] tracking-[0.18em] text-[#e31b23]">01 / COUNTRIES</p>
                <h2 className="mt-2 font-[Manrope] text-3xl font-light">Каталог країн</h2>
              </div>
              <input
                className="w-full max-w-xs border border-white/10 bg-[#151619] px-4 py-3 text-sm outline-none focus:border-[#e31b23]"
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Пошук країни…"
                value={query}
              />
            </div>
            <div className="grid gap-4 xl:grid-cols-2">
              {visibleCountries.map((country) => (
                <EditorForm action={updateCountry} key={country.id}>
                  <input name="id" type="hidden" value={country.id} />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className={labelClass}>
                      НАЗВА УКРАЇНСЬКОЮ
                      <input className={inputClass} defaultValue={country.nameUk} name="nameUk" required />
                    </label>
                    <label className={labelClass}>
                      НАЗВА АНГЛІЙСЬКОЮ
                      <input className={inputClass} defaultValue={country.nameEn} name="nameEn" required />
                    </label>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className={labelClass}>
                      ОПИС УКРАЇНСЬКОЮ
                      <textarea className={inputClass} defaultValue={country.summaryUk ?? ''} name="summaryUk" rows={3} />
                    </label>
                    <label className={labelClass}>
                      ОПИС АНГЛІЙСЬКОЮ
                      <textarea className={inputClass} defaultValue={country.summaryEn ?? ''} name="summaryEn" rows={3} />
                    </label>
                  </div>
                  <label className="flex items-center gap-3 text-xs text-zinc-300">
                    <input defaultChecked={country.featured ?? false} name="featured" type="checkbox" />
                    Показувати серед обраних напрямків
                  </label>
                </EditorForm>
              ))}
            </div>
          </section>
        )}

        {tab === 'cards' && (
          <section className="grid gap-4 xl:grid-cols-2">
            {cards.map((card) => (
              <EditorForm action={updateDestinationCard} key={card.id}>
                <input name="id" type="hidden" value={card.id} />
                <div className="flex items-center justify-between">
                  <strong className="font-[Manrope] font-normal">{countryName(card.country)}</strong>
                  <label className="flex items-center gap-2 text-xs text-zinc-400">
                    <input defaultChecked={card.active ?? true} name="active" type="checkbox" />
                    Активна
                  </label>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className={labelClass}>
                    ЗАГОЛОВОК UA
                    <input className={inputClass} defaultValue={card.titleUk} name="titleUk" required />
                  </label>
                  <label className={labelClass}>
                    ЗАГОЛОВОК EN
                    <input className={inputClass} defaultValue={card.titleEn} name="titleEn" required />
                  </label>
                  <label className={labelClass}>
                    ОПИС UA
                    <textarea className={inputClass} defaultValue={card.descriptionUk ?? ''} name="descriptionUk" rows={3} />
                  </label>
                  <label className={labelClass}>
                    ОПИС EN
                    <textarea className={inputClass} defaultValue={card.descriptionEn ?? ''} name="descriptionEn" rows={3} />
                  </label>
                </div>
              </EditorForm>
            ))}
          </section>
        )}

        {tab === 'ratings' && (
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {ratings.map((rating) => (
              <EditorForm action={updateRating} key={rating.id}>
                <input name="id" type="hidden" value={rating.id} />
                <h3 className="font-[Manrope] text-2xl font-light">{rating.labelUk}</h3>
                <div className="grid grid-cols-2 gap-4">
                  <label className={labelClass}>
                    ОЦІНКА 1–5
                    <input className={inputClass} defaultValue={rating.score} max="5" min="1" name="score" step="0.1" type="number" />
                  </label>
                  <label className={labelClass}>
                    КІЛЬКІСТЬ ВІДГУКІВ
                    <input className={inputClass} defaultValue={rating.reviewCount} min="0" name="reviewCount" type="number" />
                  </label>
                </div>
              </EditorForm>
            ))}
          </section>
        )}

        {tab === 'reviews' && (
          <section className="grid gap-4 xl:grid-cols-2">
            {reviews.map((review) => (
              <EditorForm action={updateTravelerReview} key={review.id}>
                <input name="id" type="hidden" value={review.id} />
                <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
                  <label className={labelClass}>
                    ІМ’Я
                    <input className={inputClass} defaultValue={review.travelerName} name="travelerName" required />
                  </label>
                  <label className={labelClass}>
                    ОЦІНКА
                    <input className={inputClass} defaultValue={review.rating} max="5" min="1" name="rating" type="number" />
                  </label>
                </div>
                <label className={labelClass}>
                  ВІДГУК
                  <textarea className={inputClass} defaultValue={review.comment} minLength={10} name="comment" required rows={4} />
                </label>
                <label className="flex items-center gap-3 text-xs text-zinc-300">
                  <input defaultChecked={review.approved ?? false} name="approved" type="checkbox" />
                  Опублікований для відвідувачів
                </label>
              </EditorForm>
            ))}
          </section>
        )}
      </div>
    </main>
  )
}
