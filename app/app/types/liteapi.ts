export interface LiteApiHotelResponse {
  data: LiteApiHotelData
}

export interface LiteApiCheckinCheckoutTimes {
  checkin_start?: string | null
  checkin_end?: string | null
  checkout?: string | null
  instructions?: string[]
  special_instructions?: string | null
}

export interface LiteApiHotelImage {
  url: string
  urlHd?: string
  caption?: string
  order?: number
  defaultImage?: boolean
}

export interface LiteApiLocation {
  latitude: number
  longitude: number
}

export interface LiteApiFacility {
  facilityId: number
  name: string
}

export interface LiteApiBedType {
  quantity: number
  bedType: string
  bedSize?: string
  id: number
}

export interface LiteApiRoomAmenity {
  amenitiesId: number
  name: string
  sort?: number
}

export interface LiteApiRoomPhoto {
  url: string
  imageDescription?: string
  imageClass1?: string
  imageClass2?: string
  failoverPhoto?: string
  mainPhoto?: boolean
  score?: number
  classId?: number
  classOrder?: number
  hd_url?: string
}

export interface LiteApiRoomView {
  view: string
  id: number
}

export interface LiteApiRoomAttributes {
  television?: boolean | null
  televisionSize?: number | null
  airConditioner?: boolean | null
  hairDryer?: boolean | null
  iron?: boolean | null
  hangers?: boolean | null
  coffeeMaker?: boolean | null
  crib?: boolean | null
  laptopFriendlyWorkplace?: boolean | null
  kitchen?: boolean | null
  smokeDetector?: boolean | null
  carbonMonoxideDetector?: boolean | null
}

export interface LiteApiRoom {
  id: number | string
  roomName: string
  roomTitle?: string
  description?: string
  markdownDescription?: string
  normalizedDescription?: string
  roomSizeSquare?: number | null
  roomSizeUnit?: string | null
  hotelId?: string
  maxAdults?: number
  maxChildren?: number
  maxOccupancy?: number
  ranking?: number | null
  bedTypes?: LiteApiBedType[]
  bedRelation?: 'OR' | 'AND' | 'NONE' | string
  roomAmenities?: LiteApiRoomAmenity[]
  photos?: LiteApiRoomPhoto[]
  views?: LiteApiRoomView[]
  officialSiteRoomName?: string | null
  attributes?: LiteApiRoomAttributes
  parentRoomId?: number | string | null
}

export interface LiteApiPoi {
  name: string
  category: string
  distanceKm: number
  importance?: 'iconic' | 'major' | 'notable' | string
}

export interface LiteApiSentimentCategory {
  name: string
  rating: number
  description: string
}

export interface LiteApiSentimentAnalysis {
  pros: string[]
  cons: string[]
  categories: LiteApiSentimentCategory[]
}

export interface LiteApiPolicyAttributes {
  checkIn?: { from?: string | null; until?: string | null }
  checkOut?: { until?: string | null }
  minimumCheckInAge?: number | null
  children?: { allowed?: boolean | null; infantsAllowed?: boolean | null; cribAvailable?: boolean | null; cribFee?: number | null; cribAgeMax?: number | null }
  pets?: { allowed?: boolean | null; fee?: boolean | null; terms?: string | null }
  deposit?: { required?: boolean | null; amount?: number | null; currency?: string | null }
  wifi?: { inRoom?: boolean | null; free?: boolean | null; feeAmount?: number | null; freeInPublicAreas?: boolean | null }
  parking?: { selfParking?: boolean | null; free?: boolean | null; chargeMode?: string | null; valet?: boolean | null; evCharger?: boolean | null }
  facilities?: {
    nonSmokingProperty?: boolean | null
    elevator?: boolean | null
    fitnessCenter?: boolean | null
    fitnessOpen24h?: boolean | null
    pool?: boolean | null
    poolType?: string | null
    hotTub?: boolean | null
    spaServices?: boolean | null
    sauna?: boolean | null
  }
  foodAndDrink?: {
    bar?: boolean | null
    restaurant?: boolean | null
    roomService?: boolean | null
    breakfastAvailable?: boolean | null
    breakfastIncluded?: boolean | null
  }
  roomAmenitiesAllRooms?: LiteApiRoomAttributes
  [key: string]: unknown
}

export interface LiteApiHotelData {
  id: string
  name: string
  hotelDescription?: string
  hotelImportantInformation?: string
  checkinCheckoutTimes?: LiteApiCheckinCheckoutTimes
  hotelImages?: LiteApiHotelImage[]
  main_photo?: string
  thumbnail?: string
  currency?: string
  country?: string
  city?: string
  starRating?: number
  location?: LiteApiLocation
  address?: string
  hotelFacilities?: string[]
  zip?: string
  chainId?: number
  chain?: string
  facilities?: LiteApiFacility[]
  rooms?: LiteApiRoom[]
  phone?: string
  poi?: LiteApiPoi[]
  fax?: string
  email?: string
  hotelType?: string
  hotelTypeId?: number
  airportCode?: string
  rating?: number
  reviewCount?: number
  parking?: string
  groupRoomMin?: number
  childAllowed?: boolean
  petsAllowed?: boolean
  policies?: unknown[]
  rohId?: number
  sentiment_analysis?: LiteApiSentimentAnalysis
  sentiment_updated_at?: string
  policyAttributes?: LiteApiPolicyAttributes
  connectivityType?: string
}

export interface LiteApiRoomRateOverlay {
  basePrice: number
  originalBasePrice?: number
  inclusion?: string
  cancellation?: string
}

export interface LiteApiAccessibilityAttributes {
  attributes?: Record<string, unknown> | null
  showerChair?: boolean | string | null
  entranceType?: string | null
  petFriendly?: string | boolean | null
  rampAngle?: number | null
  rampLength?: number | null
  entranceDoorWidth?: number | null
  roomMaxGuestsNumber?: number | null
  distanceFromTheElevatorToTheAccessibleRoom?: number | null
}

export interface LiteApiHotelListItem {
  id: string
  primaryHotelId?: string | null
  name: string
  hotelDescription?: string
  hotelTypeId?: number
  chainId?: number
  chain?: string
  currency?: string
  country?: string
  city?: string
  latitude?: number
  longitude?: number
  address?: string
  zip?: string
  main_photo?: string
  thumbnail?: string
  stars?: number
  rating?: number
  reviewCount?: number
  facilityIds?: number[]
  accessibilityAttributes?: LiteApiAccessibilityAttributes | null
  deletedAt?: string | null
}

export interface LiteApiHotelsListResponse {
  data: LiteApiHotelListItem[]
  hotelIds: string[]
  total: number
}

export interface LiteApiListRateOverlay {
  basePrice: number
  originalBasePrice?: number
  roomHighlight?: string
  cancellationPolicy?: string
}
