'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useMemo, useState, useTransition } from 'react'
import type { FormEvent } from 'react'
import type {
  Country,
  DestinationCard,
  Rating,
  Region,
  TravelerReview,
} from '@/lib/types'
import { submitTravelerReview, submitTripRequest } from '@/app/actions'
import { UmbrellaLoader } from '@/components/UmbrellaLoader'
import { embeddedAssets } from '@/lib/umbrella-assets'

type Screen = 'home' | 'map' | 'countries' | 'catalog' | 'traveler' | 'review' | 'ratings'
type Language = 'uk' | 'en'

const regions: Region[] = [
  'europe',
  'asia',
  'africa',
  'north-america',
  'south-america',
  'australia',
]

const regionNames: Record<Region, { en: string; uk: string }> = {
  africa: { en: 'Africa', uk: 'Африка' },
  asia: { en: 'Asia', uk: 'Азія' },
  australia: { en: 'Australia', uk: 'Австралія' },
  europe: { en: 'Europe', uk: 'Європа' },
  'north-america': { en: 'North America', uk: 'Північна Америка' },
  'south-america': { en: 'South America', uk: 'Південна Америка' },
}

const copy = {
  uk: {
    allCountries: 'Усі країни',
    choose: 'ОБРАТИ',
    chooseCountry: 'ОБЕРІТЬ КРАЇНУ',
    chooseRegion: 'ОБЕРІТЬ РЕГІОН',
    countries: 'країн для відкриття',
    directions: 'Напрямки',
    heroEyebrow: 'ПОДОРОЖІ ПОЗА МЕЖАМИ ЗВИЧНОГО',
    heroLead: 'Світ чекає. Незалежно від погоди.',
    heroNote: 'Від дощових вулиць Європи до далеких островів Австралії.',
    leaveReview: 'Залишити відгук',
    mapLead: 'Оберіть регіон на супутниковій мапі, щоб відкрити доступні країни.',
    mapTitle: 'Куди покличе світ?',
    myTrip: 'Моя подорож',
    ratings: 'Рейтинг і відгуки',
    regions: 'регіонів світу',
    staff: 'Панель для співробітників',
    start: 'Почати подорож',
  },
  en: {
    allCountries: 'All countries',
    choose: 'SELECT',
    chooseCountry: 'CHOOSE A COUNTRY',
    chooseRegion: 'CHOOSE A REGION',
    countries: 'countries to discover',
    directions: 'Destinations',
    heroEyebrow: 'TRAVEL BEYOND THE EVERYDAY',
    heroLead: 'The world is waiting. Whatever the weather.',
    heroNote: 'From Europe’s rainy streets to Australia’s distant islands.',
    leaveReview: 'Leave a review',
    mapLead: 'Choose a region on the satellite map to discover available countries.',
    mapTitle: 'Where will the world call you?',
    myTrip: 'My trip',
    ratings: 'Ratings & reviews',
    regions: 'world regions',
    staff: 'Employee panel',
    start: 'Start the journey',
  },
}

function mediaURL(value: string | null | undefined) {
  return value || null
}

function formatScore(score: number, language: Language) {
  return score.toFixed(1).replace('.', language === 'uk' ? ',' : '.')
}

export function TravelExperience({
  cards,
  countries,
  ratings,
  reviews,
}: {
  cards: DestinationCard[]
  countries: Country[]
  ratings: Rating[]
  reviews: TravelerReview[]
}) {
  const [screen, setScreen] = useState<Screen>('home')
  const [language, setLanguage] = useState<Language>('uk')
  const [region, setRegion] = useState<Region>('europe')
  const [countryID, setCountryID] = useState(countries[0]?.id ?? '')
  const [loading, setLoading] = useState(false)
  const [notice, setNotice] = useState('')
  const [reviewRating, setReviewRating] = useState(5)
  const [isSubmitting, startSubmitting] = useTransition()

  const c = copy[language]
  const countriesByRegion = useMemo(
    () =>
      Object.fromEntries(
        regions.map((item) => [item, countries.filter((country) => country.region === item)]),
      ) as Record<Region, Country[]>,
    [countries],
  )
  const activeCardByCountryId = useMemo(() => {
    const map = new Map<string, DestinationCard>()
    for (const card of cards) {
      if (card.active && !map.has(card.countryId)) {
        map.set(card.countryId, card)
      }
    }
    return map
  }, [cards])
  const mapCountriesByRegion = useMemo(
    () =>
      Object.fromEntries(
        regions.map((item) => {
          const regionList = countriesByRegion[item]
          const visibleOnMap = regionList.filter((country) => country.featured)
          return [item, visibleOnMap.length > 0 ? visibleOnMap : regionList.slice(0, 3)]
        }),
      ) as Record<Region, Country[]>,
    [countriesByRegion],
  )
  const currentCountry = countries.find((country) => country.id === countryID) ?? countries[0]
  const displayCountries = mapCountriesByRegion[region]

  useEffect(() => {
    const savedLanguage = window.localStorage.getItem('language')
    if (savedLanguage === 'en') setLanguage('en')
  }, [])

  useEffect(() => {
    window.localStorage.setItem('language', language)
    document.documentElement.lang = language
  }, [language])

  const countryName = (country: Country) => (language === 'en' ? country.nameEn : country.nameUk)

  const go = (next: Screen) => {
    if (screen === next || loading) return
    setLoading(true)
    window.setTimeout(() => {
      setScreen(next)
      setLoading(false)
      setNotice('')
      window.scrollTo({ behavior: 'smooth', top: 0 })
    }, 620)
  }

  const chooseRegion = (nextRegion: Region) => {
    setRegion(nextRegion)
    const first = mapCountriesByRegion[nextRegion][0] ?? countriesByRegion[nextRegion][0]
    if (first) setCountryID(first.id)
    go('countries')
  }

  const submitTrip = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    startSubmitting(async () => {
      const result = await submitTripRequest(form)
      setNotice(
        result.success
          ? language === 'en'
            ? 'Your travel request has been saved. Our team will contact you shortly.'
            : 'Ваш запит на подорож збережено. Менеджер зв’яжеться з вами найближчим часом.'
          : result.error ?? 'Помилка збереження.',
      )
      if (result.success) formElement.reset()
    })
  }

  const submitReview = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    form.set('rating', String(reviewRating))
    startSubmitting(async () => {
      const result = await submitTravelerReview(form)
      setNotice(
        result.success
          ? language === 'en'
            ? 'Thank you. The review will appear after moderation.'
            : 'Дякуємо. Відгук з’явиться після модерації.'
          : result.error ?? 'Помилка збереження.',
      )
      if (result.success) formElement.reset()
    })
  }

  if (!countries.length) {
    return (
      <main className="empty-state">
        <Image alt="" height={120} src={embeddedAssets.umbrellaMark} unoptimized width={120} />
        <p>Напрямки готуються до публікації.</p>
        <Link href="/staff">Увійти до панелі співробітників</Link>
      </main>
    )
  }

  return (
    <main className="app">
      {loading && (
        <UmbrellaLoader
          detail={language === 'en' ? 'Connecting points on the world map' : 'З’єднуємо точки на мапі світу'}
          title={language === 'en' ? 'Preparing your route' : 'Формуємо ваш маршрут'}
        />
      )}

      <header className={screen === 'home' ? 'over-hero' : ''}>
        <button className="brand" onClick={() => go('home')} type="button">
          <Image
            alt=""
            className="brandmark"
            height={32}
            src={embeddedAssets.umbrellaMark}
            unoptimized
            width={32}
          />
          <span>
            UMBRELLA<small>CORPORATION</small>
          </span>
        </button>
        <nav aria-label="Main navigation">
          <button className={screen === 'map' || screen === 'countries' ? 'active' : ''} onClick={() => go('map')} type="button">
            {c.directions}
          </button>
          <button className={screen === 'catalog' ? 'active' : ''} onClick={() => go('catalog')} type="button">
            {c.allCountries}
          </button>
          <button className={screen === 'traveler' ? 'active' : ''} onClick={() => go('traveler')} type="button">
            {c.myTrip}
          </button>
          <button className={screen === 'review' ? 'active' : ''} onClick={() => go('review')} type="button">
            {c.leaveReview}
          </button>
          <button className={screen === 'ratings' ? 'active' : ''} onClick={() => go('ratings')} type="button">
            {c.ratings}
          </button>
        </nav>
        <div className="header-tools">
          <Link className="staff-link" href="/staff">
            {c.staff}
          </Link>
          <label className="lang">
            <span className="sr-only">{language === 'en' ? 'Language' : 'Мова'}</span>
            <select
              aria-label={language === 'en' ? 'Select language' : 'Оберіть мову'}
              onChange={(event) => setLanguage(event.target.value as Language)}
              value={language}
            >
              <option value="uk">UA</option>
              <option value="en">EN</option>
            </select>
          </label>
        </div>
      </header>

      {screen === 'home' && (
        <section className="home">
          <Image
            alt="A traveler with an umbrella in the rain"
            className="hero-image"
            fill
            priority
            sizes="100vw"
            src={embeddedAssets.heroRainUmbrella}
            unoptimized
          />
          <div className="home-shade" />
          <div className="home-copy">
            <p className="eyebrow">{c.heroEyebrow}</p>
            <h1>
              Umbrella
              <br />
              Corporation
            </h1>
            <p className="lead">{c.heroLead}</p>
            <p className="hero-note">{c.heroNote}</p>
            <button className="primary" onClick={() => go('map')} type="button">
              {c.start} <span>→</span>
            </button>
          </div>
          <div className="home-stats">
            <b>
              06<small>{c.regions}</small>
            </b>
            <b>
              {countries.length}<small>{c.countries}</small>
            </b>
          </div>
          <div className="home-foot">
            <span>BEYOND THE EVERYDAY</span>
            <span>01 / 07</span>
          </div>
        </section>
      )}

      {screen === 'map' && (
        <section className="screen map-screen">
          <div className="section-head">
            <div>
              <p className="eyebrow">01 / {c.chooseRegion}</p>
              <h2>{c.mapTitle}</h2>
            </div>
            <p>{c.mapLead}</p>
          </div>
          <div className="world">
            <Image
              alt="Satellite map of the world"
              className="world-map"
              fill
              sizes="92vw"
              src={embeddedAssets.worldMap}
              unoptimized
            />
            {regions.map((item, index) => (
              <button className={`pin pin-${index}`} key={item} onClick={() => chooseRegion(item)} type="button">
                <i />
                <span>{regionNames[item][language]}</span>
                <small>
                  {mapCountriesByRegion[item].length}{' '}
                  {language === 'en' ? 'destinations' : 'напрямків'}
                </small>
              </button>
            ))}
            <div className="coordinates">SATELLITE VIEW · BLUE MARBLE / NATURAL EARTH</div>
          </div>
        </section>
      )}

      {screen === 'countries' && (
        <section className="screen country-screen">
          <div className="section-head">
            <div>
              <p className="eyebrow">02 / {c.chooseCountry}</p>
              <h2>{regionNames[region][language]}</h2>
            </div>
            <p>
              {language === 'en'
                ? `${displayCountries.length} available destinations in this region. Choose a story worth travelling for.`
                : `Доступно напрямків у регіоні: ${displayCountries.length}. Оберіть країну для подорожі.`}
            </p>
          </div>
          <div className="cards">
            {displayCountries.map((country, index) => {
              const card = activeCardByCountryId.get(country.id)
              const image = mediaURL(card?.imageUrl) ?? mediaURL(country.imageUrl)
              return (
                <button
                  className={`country-card ${countryID === country.id ? 'selected' : ''}`}
                  key={country.id}
                  onClick={() => {
                    setCountryID(country.id)
                    go('traveler')
                  }}
                  type="button"
                >
                  {image ? <Image alt={countryName(country)} fill sizes="(max-width: 900px) 100vw, 30vw" src={image} /> : <span className="card-placeholder" />}
                  <span className="card-no">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <small>{regionNames[region][language]} · UMBRELLA ROUTE</small>
                    <h3>{card ? (language === 'en' ? card.titleEn : card.titleUk) : countryName(country)}</h3>
                    <p>{card ? (language === 'en' ? card.descriptionEn : card.descriptionUk) : language === 'en' ? country.summaryEn : country.summaryUk}</p>
                  </div>
                  <b>{c.choose} ↗</b>
                </button>
              )
            })}
          </div>
          <div className="bottom-action">
            <span>{language === 'en' ? 'Looking for somewhere else?' : 'Не знайшли потрібну країну?'}</span>
            <button className="primary" onClick={() => go('catalog')} type="button">
              {c.allCountries} →
            </button>
          </div>
        </section>
      )}

      {screen === 'catalog' && (
        <section className="screen catalog-screen">
          <div className="section-head">
            <div>
              <p className="eyebrow">03 / CATALOG</p>
              <h2>{language === 'en' ? 'The whole world. Your choice.' : 'Увесь світ. Ваш вибір.'}</h2>
            </div>
            <p>{language === 'en' ? `${countries.length} destinations in one place.` : `${countries.length} напрямків в одному місці.`}</p>
          </div>
          <div className="catalog">
            {regions.map((item) => (
              <div className="region-list" key={item}>
                <div className="region-title">
                  <h3>{regionNames[item][language]}</h3>
                  <small>{countriesByRegion[item].length}</small>
                </div>
                <div>
                  {countriesByRegion[item].map((country) => (
                    <button
                      className={countryID === country.id ? 'chosen' : ''}
                      key={country.id}
                      onClick={() => {
                        setRegion(item)
                        setCountryID(country.id)
                      }}
                      type="button"
                    >
                      {countryName(country)}
                      <b>{countryID === country.id ? '✓' : '+'}</b>
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="floating-next">
            <span>{currentCountry ? countryName(currentCountry) : ''}</span>
            <button className="primary" onClick={() => go('traveler')} type="button">
              {language === 'en' ? 'Continue' : 'Продовжити'} →
            </button>
          </div>
        </section>
      )}

      {screen === 'traveler' && currentCountry && (
        <section className="screen form-screen">
          <div className="form-photo">
            {mediaURL(currentCountry.imageUrl) ? (
              <Image alt={countryName(currentCountry)} fill sizes="46vw" src={mediaURL(currentCountry.imageUrl)!} />
            ) : (
              <Image alt="" fill sizes="46vw" src={embeddedAssets.heroRainUmbrella} unoptimized />
            )}
            <div className="form-photo-copy">
              <p className="eyebrow">{language === 'en' ? 'YOUR DESTINATION' : 'ВАШ НАПРЯМОК'}</p>
              <h2>{countryName(currentCountry)}</h2>
              <span>{regionNames[currentCountry.region][language]}</span>
            </div>
          </div>
          <div className="form-wrap">
            <p className="eyebrow">04 / TRAVELER</p>
            <h2>{language === 'en' ? 'Tell us about your journey' : 'Розкажіть про вашу подорож'}</h2>
            <form onSubmit={submitTrip}>
              <input name="countryId" type="hidden" value={currentCountry.id} />
              <label>
                {language === 'en' ? 'Your name' : 'Ваше ім’я'}
                <input name="travelerName" required />
              </label>
              <label>
                {language === 'en' ? 'Contact' : 'Контакт'}
                <input name="contact" required type="text" placeholder={language === 'en' ? 'Phone or email' : 'Телефон або email'} />
              </label>
              <div className="row">
                <label>
                  {language === 'en' ? 'Start' : 'Початок'}
                  <input name="startDate" required type="date" />
                </label>
                <label>
                  {language === 'en' ? 'End' : 'Завершення'}
                  <input name="endDate" required type="date" />
                </label>
              </div>
              <label>
                {language === 'en' ? 'Travelers' : 'Кількість мандрівників'}
                <input defaultValue={2} max={20} min={1} name="travelersCount" required type="number" />
              </label>
              <button className="primary" disabled={isSubmitting} type="submit">
                {isSubmitting ? '...' : language === 'en' ? 'Prepare request' : 'Підготувати запит'} →
              </button>
            </form>
            {notice && <div className="success">{notice}</div>}
          </div>
        </section>
      )}

      {screen === 'review' && (
        <section className="screen review-form-screen">
          <div className="review-photo">
            <Image
              alt="Traveler holding an umbrella"
              fill
              sizes="46vw"
              src={embeddedAssets.reviewManUmbrella}
              unoptimized
            />
            <div>
              <small>BEYOND THE EVERYDAY</small>
              <h2>{language === 'en' ? 'Your story matters' : 'Ваша історія має значення'}</h2>
            </div>
          </div>
          <div className="review-content">
            <p className="eyebrow">06 / EXPERIENCE</p>
            <h2>{language === 'en' ? 'Share your experience' : 'Поділіться враженнями'}</h2>
            <form className="review-form" onSubmit={submitReview}>
              <label>
                {language === 'en' ? 'Your name' : 'Ваше ім’я'}
                <input name="travelerName" required />
              </label>
              <label>
                {language === 'en' ? 'Country' : 'Країна'}
                <select defaultValue={currentCountry?.slug} name="countrySlug" required>
                  {countries.map((country) => (
                    <option key={country.id} value={country.slug}>
                      {countryName(country)}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                {language === 'en' ? 'Rating' : 'Оцінка'}
                <div className="stars">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      aria-label={`${value} / 5`}
                      className={value <= reviewRating ? 'on' : ''}
                      key={value}
                      onClick={() => setReviewRating(value)}
                      type="button"
                    >
                      {value <= reviewRating ? '★' : '☆'}
                    </button>
                  ))}
                </div>
              </label>
              <label>
                {language === 'en' ? 'Comment' : 'Коментар'}
                <textarea minLength={10} name="comment" required rows={5} />
              </label>
              <button className="primary" disabled={isSubmitting} type="submit">
                {isSubmitting ? '...' : language === 'en' ? 'Send review' : 'Надіслати відгук'} ↗
              </button>
              {notice && <div className="success">{notice}</div>}
            </form>
          </div>
        </section>
      )}

      {screen === 'ratings' && (
        <section className="screen review-screen">
          <div className="reviews-heading">
            <p className="eyebrow">07 / EXPERIENCES</p>
            <h2>{language === 'en' ? 'Countries through travelers’ eyes' : 'Країни очима тих, хто там був'}</h2>
            <p>{language === 'en' ? 'Real ratings and stories from the Umbrella community.' : 'Оцінки та історії спільноти Umbrella.'}</p>
          </div>
          <div className="reviews-layout">
            <aside className="rating-panel">
              <h3>{language === 'en' ? 'Destination rating' : 'Рейтинг напрямків'}</h3>
              <p>{language === 'en' ? 'Based on traveler reviews' : 'На основі відгуків мандрівників'}</p>
              {ratings.slice(0, 9).map((item, index) => (
                <div className="country-score" key={item.id}>
                  <span>{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <strong>{language === 'en' ? item.labelEn : item.labelUk}</strong>
                    <small>{item.reviewCount} reviews</small>
                  </div>
                  <div>
                    <b>{formatScore(item.score, language)} / 5</b>
                    <em>★★★★★</em>
                  </div>
                </div>
              ))}
            </aside>
            <div className="review-list">
              {reviews.slice(0, 9).map((item) => {
                const country = item.country
                return (
                  <article className="review-card" key={item.id}>
                    <div className="reviewer">
                      <span>{item.travelerName.slice(0, 2).toUpperCase()}</span>
                      <div>
                        <strong>{item.travelerName}</strong>
                        <small>{country ? countryName(country) : 'Umbrella Travel'}</small>
                      </div>
                    </div>
                    <div className="review-score">
                      <em>{'★'.repeat(item.rating)}{'☆'.repeat(5 - item.rating)}</em>
                      <span>{formatScore(item.rating, language)} / 5</span>
                    </div>
                    <p>{item.comment}</p>
                  </article>
                )
              })}
            </div>
          </div>
          <div className="reviews-bottom">
            <small>{language === 'en' ? 'Reviews are moderated before publication.' : 'Відгуки проходять модерацію перед публікацією.'}</small>
            <button className="text-action" onClick={() => go('review')} type="button">
              {language === 'en' ? 'Share your experience' : 'Поділитися враженнями'} ↗
            </button>
          </div>
        </section>
      )}
    </main>
  )
}
