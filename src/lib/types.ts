export type Region =
  | 'europe'
  | 'asia'
  | 'africa'
  | 'north-america'
  | 'south-america'
  | 'australia'

export interface Country {
  id: string
  nameUk: string
  nameEn: string
  slug: string
  region: Region
  summaryUk: string | null
  summaryEn: string | null
  imageUrl: string | null
  featured: boolean
  sortOrder: number
}

export interface DestinationCard {
  id: string
  countryId: string
  country: Country | null
  titleUk: string
  titleEn: string
  descriptionUk: string | null
  descriptionEn: string | null
  imageUrl: string | null
  active: boolean
  sortOrder: number
}

export interface Rating {
  id: string
  countryId: string
  labelUk: string
  labelEn: string
  score: number
  reviewCount: number
  sortOrder: number
}

export interface TravelerReview {
  id: string
  travelerName: string
  countryId: string
  country: Country | null
  rating: number
  comment: string
  approved: boolean
  createdAt: string
}

export interface TripRequest {
  id: string
  countryId: string
  countryName: string
  travelerName: string
  contact: string
  startDate: string
  endDate: string
  travelersCount: number
  status: 'new' | 'contacted' | 'archived'
  createdAt: string
}

export interface StaffUser {
  id: string
  email: string
  name: string
  roles: string[]
}
