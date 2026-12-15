import type { Region } from './types'

export interface SeedCountry {
  id: string
  nameUk: string
  nameEn: string
  slug: string
  region: Region
  summaryUk: string
  summaryEn: string
  imageUrl: string | null
  featured: boolean
  sortOrder: number
}

export interface SeedDestinationCard {
  id: string
  countryId: string
  titleUk: string
  titleEn: string
  descriptionUk: string
  descriptionEn: string
  imageUrl: string | null
  active: boolean
  sortOrder: number
}

export interface SeedRating {
  id: string
  countryId: string
  labelUk: string
  labelEn: string
  score: number
  reviewCount: number
  sortOrder: number
}

export interface SeedReview {
  id: string
  travelerName: string
  countryId: string
  rating: number
  comment: string
  approved: boolean
  createdAt: string
}

const REGION_FALLBACK_PHOTOS: Record<Region, string[]> = {
  europe: [
    'https://images.unsplash.com/photo-1609971757431-439cf7b4141b?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1664433451451-11337deef597?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1705512604302-3dc9d171832c?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1516900557549-41557d405adf?auto=format&fit=crop&w=1100&q=85',
  ],
  asia: [
    'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1100&q=85',
  ],
  africa: [
    'https://images.unsplash.com/photo-1489493585363-d69421e0edd3?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1100&q=85',
  ],
  'north-america': [
    'https://images.unsplash.com/photo-1503614472-8c93d56e92ce?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?auto=format&fit=crop&w=1100&q=85',
  ],
  'south-america': [
    'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1531761535209-180857e963b9?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=1100&q=85',
  ],
  australia: [
    'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1469521669194-babb45599def?auto=format&fit=crop&w=1100&q=85',
    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1100&q=85',
  ],
}

const COUNTRY_PHOTOS: Record<string, string> = {
  ukraine: 'https://images.unsplash.com/photo-1561542320-9a18cd340469?auto=format&fit=crop&w=1100&q=85',
  france: 'https://images.unsplash.com/photo-1609971757431-439cf7b4141b?auto=format&fit=crop&w=1100&q=85',
  italy: 'https://images.unsplash.com/photo-1664433451451-11337deef597?auto=format&fit=crop&w=1100&q=85',
  spain: 'https://images.unsplash.com/photo-1543783207-ec64e4d95325?auto=format&fit=crop&w=1100&q=85',
  portugal: 'https://images.unsplash.com/photo-1555881400-74d7acaacd8b?auto=format&fit=crop&w=1100&q=85',
  germany: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=1100&q=85',
  austria: 'https://images.unsplash.com/photo-1516550893923-42d28e5677af?auto=format&fit=crop&w=1100&q=85',
  switzerland: 'https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1100&q=85',
  norway: 'https://images.unsplash.com/photo-1705512604302-3dc9d171832c?auto=format&fit=crop&w=1100&q=85',
  sweden: 'https://images.unsplash.com/photo-1509356843151-3e7d96241e11?auto=format&fit=crop&w=1100&q=85',
  iceland: 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?auto=format&fit=crop&w=1100&q=85',
  greece: 'https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=1100&q=85',
  croatia: 'https://images.unsplash.com/photo-1555990793-da11153b2473?auto=format&fit=crop&w=1100&q=85',
  'united-kingdom': 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?auto=format&fit=crop&w=1100&q=85',
  japan: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?auto=format&fit=crop&w=1100&q=85',
  'south-korea': 'https://images.unsplash.com/photo-1538485399081-7191377e8241?auto=format&fit=crop&w=1100&q=85',
  thailand: 'https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=1100&q=85',
  vietnam: 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1100&q=85',
  indonesia: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1100&q=85',
  singapore: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=1100&q=85',
  nepal: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1100&q=85',
  'sri-lanka': 'https://images.unsplash.com/photo-1588416936097-41850ab3d86d?auto=format&fit=crop&w=1100&q=85',
  georgia: 'https://images.unsplash.com/photo-1565008576549-57569a49371d?auto=format&fit=crop&w=1100&q=85',
  turkey: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1100&q=85',
  uae: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1100&q=85',
  morocco: 'https://images.unsplash.com/photo-1489493585363-d69421e0edd3?auto=format&fit=crop&w=1100&q=85',
  egypt: 'https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&w=1100&q=85',
  tunisia: 'https://images.unsplash.com/photo-1570701564993-e00652af8aa7?auto=format&fit=crop&w=1100&q=85',
  kenya: 'https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&w=1100&q=85',
  tanzania: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=1100&q=85',
  'south-africa': 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=1100&q=85',
  seychelles: 'https://images.unsplash.com/photo-1589979481223-deb893043163?auto=format&fit=crop&w=1100&q=85',
  canada: 'https://images.unsplash.com/photo-1503614472-8c93d56e92ce?auto=format&fit=crop&w=1100&q=85',
  usa: 'https://images.unsplash.com/photo-1485871981521-5b1fd3805eee?auto=format&fit=crop&w=1100&q=85',
  mexico: 'https://images.unsplash.com/photo-1518105779142-d975f22f1b0a?auto=format&fit=crop&w=1100&q=85',
  'costa-rica': 'https://images.unsplash.com/photo-1518259102261-b40117eabbc9?auto=format&fit=crop&w=1100&q=85',
  cuba: 'https://images.unsplash.com/photo-1500759285222-a95626b934cb?auto=format&fit=crop&w=1100&q=85',
  jamaica: 'https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&w=1100&q=85',
  'dominican-republic': 'https://images.unsplash.com/photo-1580541631950-7282082b53ce?auto=format&fit=crop&w=1100&q=85',
  bahamas: 'https://images.unsplash.com/photo-1548574505-12caf0050b5b?auto=format&fit=crop&w=1100&q=85',
  greenland: 'https://images.unsplash.com/photo-1520769669658-f07657f5a307?auto=format&fit=crop&w=1100&q=85',
  brazil: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=1100&q=85',
  argentina: 'https://images.unsplash.com/photo-1531761535209-180857e963b9?auto=format&fit=crop&w=1100&q=85',
  chile: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=1100&q=85',
  peru: 'https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=1100&q=85',
  colombia: 'https://images.unsplash.com/photo-1518548419970-58e3b4079ab2?auto=format&fit=crop&w=1100&q=85',
  bolivia: 'https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=1100&q=85',
  ecuador: 'https://images.unsplash.com/photo-1544986581-efac024faf62?auto=format&fit=crop&w=1100&q=85',
  uruguay: 'https://images.unsplash.com/photo-1565098772267-60af42b81ef2?auto=format&fit=crop&w=1100&q=85',
  australia: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=1100&q=85',
  'new-zealand': 'https://images.unsplash.com/photo-1469521669194-babb45599def?auto=format&fit=crop&w=1100&q=85',
  fiji: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1100&q=85',
  'french-polynesia': 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=1100&q=85',
  samoa: 'https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?auto=format&fit=crop&w=1100&q=85',
  palau: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=1100&q=85',
}

type RawCountry = [nameUk: string, nameEn: string, onMap?: boolean]

// Varied counts per region on the map: Europe=14, Asia=11, Africa=7, N.America=9, S.America=8, Australia=6
const RAW_REGIONS: Record<Region, RawCountry[]> = {
  europe: [
    ['Україна', 'Ukraine', true],
    ['Франція', 'France', true],
    ['Італія', 'Italy', true],
    ['Іспанія', 'Spain', true],
    ['Португалія', 'Portugal', true],
    ['Німеччина', 'Germany', true],
    ['Австрія', 'Austria', true],
    ['Швейцарія', 'Switzerland', true],
    ['Норвегія', 'Norway', true],
    ['Швеція', 'Sweden', true],
    ['Фінляндія', 'Finland'],
    ['Ісландія', 'Iceland', true],
    ['Греція', 'Greece', true],
    ['Хорватія', 'Croatia', true],
    ['Чехія', 'Czechia'],
    ['Польща', 'Poland'],
    ['Нідерланди', 'Netherlands'],
    ['Бельгія', 'Belgium'],
    ['Ірландія', 'Ireland'],
    ['Велика Британія', 'United Kingdom', true],
  ],
  asia: [
    ['Японія', 'Japan', true],
    ['Південна Корея', 'South Korea', true],
    ['Китай', 'China'],
    ['Індія', 'India'],
    ['Таїланд', 'Thailand', true],
    ['Вʼєтнам', 'Vietnam', true],
    ['Індонезія', 'Indonesia', true],
    ['Малайзія', 'Malaysia'],
    ['Сінгапур', 'Singapore', true],
    ['Філіппіни', 'Philippines'],
    ['Непал', 'Nepal', true],
    ['Бутан', 'Bhutan'],
    ['Шрі-Ланка', 'Sri Lanka', true],
    ['Камбоджа', 'Cambodia'],
    ['Монголія', 'Mongolia'],
    ['Казахстан', 'Kazakhstan'],
    ['Узбекистан', 'Uzbekistan'],
    ['Грузія', 'Georgia', true],
    ['Туреччина', 'Turkey', true],
    ['ОАЕ', 'UAE', true],
  ],
  africa: [
    ['Марокко', 'Morocco', true],
    ['Єгипет', 'Egypt', true],
    ['Туніс', 'Tunisia', true],
    ['Кенія', 'Kenya', true],
    ['Танзанія', 'Tanzania', true],
    ['ПАР', 'South Africa', true],
    ['Намібія', 'Namibia'],
    ['Ботсвана', 'Botswana'],
    ['Ефіопія', 'Ethiopia'],
    ['Гана', 'Ghana'],
    ['Сенегал', 'Senegal'],
    ['Руанда', 'Rwanda'],
    ['Уганда', 'Uganda'],
    ['Мадагаскар', 'Madagascar'],
    ['Маврикій', 'Mauritius'],
    ['Сейшели', 'Seychelles', true],
    ['Замбія', 'Zambia'],
    ['Зімбабве', 'Zimbabwe'],
    ['Кабо-Верде', 'Cape Verde'],
    ['Мозамбік', 'Mozambique'],
  ],
  'north-america': [
    ['Канада', 'Canada', true],
    ['США', 'USA', true],
    ['Мексика', 'Mexico', true],
    ['Коста-Рика', 'Costa Rica', true],
    ['Панама', 'Panama'],
    ['Куба', 'Cuba', true],
    ['Ямайка', 'Jamaica', true],
    ['Домінікана', 'Dominican Republic', true],
    ['Багами', 'Bahamas', true],
    ['Барбадос', 'Barbados'],
    ['Беліз', 'Belize'],
    ['Гватемала', 'Guatemala'],
    ['Гондурас', 'Honduras'],
    ['Сальвадор', 'El Salvador'],
    ['Нікарагуа', 'Nicaragua'],
    ['Гренландія', 'Greenland', true],
    ['Гаїті', 'Haiti'],
    ['Тринідад і Тобаго', 'Trinidad and Tobago'],
    ['Сент-Люсія', 'Saint Lucia'],
    ['Антигуа і Барбуда', 'Antigua and Barbuda'],
  ],
  'south-america': [
    ['Бразилія', 'Brazil', true],
    ['Аргентина', 'Argentina', true],
    ['Чилі', 'Chile', true],
    ['Перу', 'Peru', true],
    ['Колумбія', 'Colombia', true],
    ['Болівія', 'Bolivia', true],
    ['Еквадор', 'Ecuador', true],
    ['Уругвай', 'Uruguay', true],
    ['Парагвай', 'Paraguay'],
    ['Венесуела', 'Venezuela'],
    ['Гаяна', 'Guyana'],
    ['Суринам', 'Suriname'],
    ['Французька Гвіана', 'French Guiana'],
    ['Фолклендські острови', 'Falkland Islands'],
    ['Кюрасао', 'Curacao'],
    ['Аруба', 'Aruba'],
    ['Бонайре', 'Bonaire'],
    ['Південна Джорджія', 'South Georgia'],
    ['Галапагоські острови', 'Galapagos Islands'],
    ['Вогняна Земля', 'Tierra del Fuego'],
  ],
  australia: [
    ['Австралія', 'Australia', true],
    ['Нова Зеландія', 'New Zealand', true],
    ['Фіджі', 'Fiji', true],
    ['Самоа', 'Samoa', true],
    ['Тонга', 'Tonga'],
    ['Вануату', 'Vanuatu'],
    ['Палау', 'Palau', true],
    ['Тувалу', 'Tuvalu'],
    ['Науру', 'Nauru'],
    ['Кірибаті', 'Kiribati'],
    ['Папуа-Нова Гвінея', 'Papua New Guinea'],
    ['Соломонові Острови', 'Solomon Islands'],
    ['Маршаллові Острови', 'Marshall Islands'],
    ['Мікронезія', 'Micronesia'],
    ['Нова Каледонія', 'New Caledonia'],
    ['Французька Полінезія', 'French Polynesia', true],
    ['Острови Кука', 'Cook Islands'],
    ['Ніуе', 'Niue'],
    ['Гуам', 'Guam'],
    ['Північні Маріанські Острови', 'Northern Mariana Islands'],
  ],
}

function toSlug(nameEn: string): string {
  return nameEn
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

let countryOrder = 0

export const SEED_COUNTRIES: SeedCountry[] = (
  Object.entries(RAW_REGIONS) as [Region, RawCountry[]][]
).flatMap(([region, list]) =>
  list.map(([nameUk, nameEn, featured = false], idx) => {
    countryOrder += 1
    const slug = toSlug(nameEn)
    const fallbackPool = REGION_FALLBACK_PHOTOS[region]
    return {
      id: `country-${slug}`,
      nameUk,
      nameEn,
      slug,
      region,
      summaryUk: `Авторський маршрут країною ${nameUk} з індивідуальним супроводом Umbrella Corporation.`,
      summaryEn: `Signature Umbrella Corporation route across ${nameEn} with curated local experiences.`,
      imageUrl: COUNTRY_PHOTOS[slug] ?? fallbackPool[idx % fallbackPool.length],
      featured,
      sortOrder: countryOrder,
    }
  }),
)

const FEATURED_CARD_DESCRIPTIONS: Record<
  string,
  { uk: string; en: string }
> = {
  france: {
    uk: 'Міста, що не сплять: вечірній Париж, узбережжя Лазурного берега та приватні винні маршрути.',
    en: 'Cities that never sleep: evening Paris, the Riviera coast, and private vineyard routes.',
  },
  italy: {
    uk: 'За межами відомого: античний Рим, тосканські вілли та вузькі канали Північної Італії.',
    en: 'Beyond the familiar: ancient Rome, Tuscan estates, and quiet northern canals.',
  },
  norway: {
    uk: 'Подорож крізь час: фіорди півночі, арктичне сяйво та скляні панорами серед гір.',
    en: 'A journey through time: northern fjords, arctic light, and alpine panoramas.',
  },
  japan: {
    uk: 'Міста, що не сплять: неон Токіо, стародавні храми Кіото та швидкісні лінії узбережжя.',
    en: 'Cities that never sleep: Tokyo neon, ancient Kyoto shrines, and coastal rail routes.',
  },
  thailand: {
    uk: 'За межами відомого: тропічні архіпелаги Андаманського моря та приховані гірські маршрути.',
    en: 'Beyond the familiar: Andaman archipelagos and secluded mountain sanctuaries.',
  },
  uae: {
    uk: 'Подорож крізь час: футуристичний горизонт Дубая та тиша золотих дюн Абу-Дабі.',
    en: 'A journey through time: Dubai skylines paired with serene Abu Dhabi dunes.',
  },
  morocco: {
    uk: 'Міста, що не сплять: лабіринти Марракеша, Атлаські гори та ночі під зірками Сахари.',
    en: 'Cities that never sleep: Marrakech medinas, Atlas passes, and Sahara starlight.',
  },
  kenya: {
    uk: 'За межами відомого: світанкові сафарі в Масаї-Мара та заповідні долини Східної Африки.',
    en: 'Beyond the familiar: sunrise safaris in Maasai Mara and untouched rift valleys.',
  },
  'south-africa': {
    uk: 'Подорож крізь час: океанські скелі Кейптауна, винні долини та мис Доброї Надії.',
    en: 'A journey through time: Cape Town cliffs, winelands, and Cape Point horizons.',
  },
  canada: {
    uk: 'Міста, що не сплять: льодовикові озера Банфа, гірські хребти та узбережжя Ванкувера.',
    en: 'Cities that never sleep: Banff glacial lakes, alpine peaks, and Pacific coastlines.',
  },
  usa: {
    uk: 'За межами відомого: каньйони Заходу, ритм Нью-Йорка та океанська траса Каліфорнії.',
    en: 'Beyond the familiar: Western canyons, New York energy, and the California coast.',
  },
  mexico: {
    uk: 'Подорож крізь час: піраміди Юкатану, сеноти джунглів та архітектура Мехіко.',
    en: 'A journey through time: Yucatan pyramids, jungle cenotes, and Mexico City design.',
  },
  brazil: {
    uk: 'Міста, що не сплять: океанські бухти Ріо, тропічні водоспади та ритми Атлантики.',
    en: 'Cities that never sleep: Rio ocean bays, tropical falls, and Atlantic rhythms.',
  },
  argentina: {
    uk: 'За межами відомого: льодовики Патагонії, Буенос-Айрес та вершини Анд.',
    en: 'Beyond the familiar: Patagonian glaciers, Buenos Aires, and high Andean trails.',
  },
  peru: {
    uk: 'Подорож крізь час: хмарні цитаделі Мачу-Пікчу, Священна долина та високогір’я.',
    en: 'A journey through time: Machu Picchu cloud citadels and the Sacred Valley.',
  },
  australia: {
    uk: 'Міста, що не сплять: опера Сіднея, Великий Бар’єрний риф та пустелі Оутбеку.',
    en: 'Cities that never sleep: Sydney Harbour, the Great Barrier Reef, and the Outback.',
  },
  'new-zealand': {
    uk: 'За межами відомого: фіорди Південного острова, вулканічні плато та чисті озера.',
    en: 'Beyond the familiar: South Island fjords, volcanic plateaus, and mirror lakes.',
  },
  fiji: {
    uk: 'Подорож крізь час: приватні коралові лагуни Тихого океану та острівний спокій.',
    en: 'A journey through time: private Pacific coral lagoons and island stillness.',
  },
}

const CARD_SLUGS = new Set(Object.keys(FEATURED_CARD_DESCRIPTIONS))

export const SEED_DESTINATION_CARDS: SeedDestinationCard[] = SEED_COUNTRIES.filter(
  (c) => CARD_SLUGS.has(c.slug),
).map((country, index) => {
  const copy = FEATURED_CARD_DESCRIPTIONS[country.slug]
  return {
    id: `card-${country.slug}`,
    countryId: country.id,
    titleUk: country.nameUk,
    titleEn: country.nameEn,
    descriptionUk: copy?.uk ?? country.summaryUk,
    descriptionEn: copy?.en ?? country.summaryEn,
    imageUrl: country.imageUrl,
    active: true,
    sortOrder: index + 1,
  }
})

export const SEED_RATINGS: SeedRating[] = [
  { id: 'rating-japan', countryId: 'country-japan', labelUk: 'Японія', labelEn: 'Japan', score: 4.9, reviewCount: 142, sortOrder: 1 },
  { id: 'rating-norway', countryId: 'country-norway', labelUk: 'Норвегія', labelEn: 'Norway', score: 4.9, reviewCount: 118, sortOrder: 2 },
  { id: 'rating-italy', countryId: 'country-italy', labelUk: 'Італія', labelEn: 'Italy', score: 4.8, reviewCount: 204, sortOrder: 3 },
  { id: 'rating-france', countryId: 'country-france', labelUk: 'Франція', labelEn: 'France', score: 4.8, reviewCount: 189, sortOrder: 4 },
  { id: 'rating-new-zealand', countryId: 'country-new-zealand', labelUk: 'Нова Зеландія', labelEn: 'New Zealand', score: 4.8, reviewCount: 95, sortOrder: 5 },
  { id: 'rating-peru', countryId: 'country-peru', labelUk: 'Перу', labelEn: 'Peru', score: 4.7, reviewCount: 87, sortOrder: 6 },
  { id: 'rating-canada', countryId: 'country-canada', labelUk: 'Канада', labelEn: 'Canada', score: 4.7, reviewCount: 113, sortOrder: 7 },
  { id: 'rating-morocco', countryId: 'country-morocco', labelUk: 'Марокко', labelEn: 'Morocco', score: 4.7, reviewCount: 79, sortOrder: 8 },
  { id: 'rating-ukraine', countryId: 'country-ukraine', labelUk: 'Україна', labelEn: 'Ukraine', score: 4.9, reviewCount: 164, sortOrder: 9 },
]

export const SEED_REVIEWS: SeedReview[] = [
  {
    id: 'review-1',
    travelerName: 'Олена Коваленко',
    countryId: 'country-norway',
    rating: 5,
    comment: 'Маршрут фіордами був спланований до хвилини. Навіть у дощ ми встигли побачити всі оглядові точки без черг і поспіху.',
    approved: true,
    createdAt: '2026-11-12T10:15:00.000Z',
  },
  {
    id: 'review-2',
    travelerName: 'Максим Савченко',
    countryId: 'country-japan',
    rating: 5,
    comment: 'Подорож Токіо — Кіото — Осака залишила неймовірне враження. Логістика поїздів і готелів працювала як годинник.',
    approved: true,
    createdAt: '2026-11-08T14:40:00.000Z',
  },
  {
    id: 'review-3',
    travelerName: 'Ірина Мельник',
    countryId: 'country-italy',
    rating: 5,
    comment: 'Тихі квартали Рима і ранкові прогулянки без натовпів туристів — саме те, чого ми шукали в авторській поїздці.',
    approved: true,
    createdAt: '2026-11-02T09:20:00.000Z',
  },
  {
    id: 'review-4',
    travelerName: 'Дмитро Бондар',
    countryId: 'country-peru',
    rating: 5,
    comment: 'Світанок у Мачу-Пікчу та переїзд через Анди стали найкращим досвідом року. Дякую команді супроводу.',
    approved: true,
    createdAt: '2026-10-27T17:05:00.000Z',
  },
  {
    id: 'review-5',
    travelerName: 'Софія Литвин',
    countryId: 'country-france',
    rating: 4,
    comment: 'Вечірній Париж і маршрут Провансом продумані дуже атмосферно. Окремий плюс за добірку локальних ресторанів.',
    approved: true,
    createdAt: '2026-10-19T12:30:00.000Z',
  },
  {
    id: 'review-6',
    travelerName: 'Артем Ткаченко',
    countryId: 'country-canada',
    rating: 5,
    comment: 'Озера в Банфі виглядають нереально, а персональний маршрут дозволив побачити місця поза туристичними автобусами.',
    approved: true,
    createdAt: '2026-10-11T16:50:00.000Z',
  },
]
