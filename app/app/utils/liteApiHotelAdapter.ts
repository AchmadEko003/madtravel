import type {
  LiteApiBedType,
  LiteApiHotelData,
  LiteApiHotelListItem,
  LiteApiListRateOverlay,
  LiteApiRoomRateOverlay
} from '~/types/liteapi'
import type { HotelItem, HotelRoom } from '~/composables/useHotelsCatalog'

export function sanitizeHotelHtml(html?: string): string {
  if (!html) return ''
  let clean = html
    .replace(/<(script|iframe|style|object|embed|noscript)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|iframe|style|object|embed|noscript)[^>]*\/?>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript\s*:/gi, '')

  // Allow safe formatting tags only; strip any other tag wrapper while preserving inner text
  const allowedTags = new Set(['p', 'br', 'strong', 'b', 'em', 'i', 'ul', 'ol', 'li'])
  clean = clean.replace(/<\/?([a-z][a-z0-9]*)\b[^>]*>/gi, (match, tagName: string) => {
    const tag = tagName.toLowerCase()
    if (!allowedTags.has(tag)) return ''
    if (tag === 'br') return '<br>'
    return match.startsWith('</') ? `</${tag}>` : `<${tag}>`
  })

  return clean.trim()
}

export function stripHtmlToText(html?: string): string {
  if (!html) return ''
  return sanitizeHotelHtml(html)
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/p>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function formatBedTypes(bedTypes?: LiteApiBedType[], bedRelation?: string): string {
  if (!bedTypes || bedTypes.length === 0) return '1 Bed'
  const parts = bedTypes.map(b => `${b.quantity} ${b.bedType}`)
  if (parts.length === 1) return parts[0]!
  const joiner = bedRelation === 'OR' ? ' atau ' : ' + '
  return parts.join(joiner)
}

export function formatDistanceKm(km: number): string {
  if (!Number.isFinite(km)) return ''
  if (km < 1) {
    return `${Math.round(km * 1000)} m`
  }
  return `${Number(km.toFixed(1))} km`
}

export function getFacilityIcon(name: string): string {
  const n = name.toLowerCase()
  if (n.includes('wifi') || n.includes('internet')) return '📶'
  if (n.includes('parking') || n.includes('valet')) return '🅿️'
  if (n.includes('pool') || n.includes('swim')) return '🏊'
  if (n.includes('fitness') || n.includes('gym')) return '🏋️'
  if (n.includes('spa') || n.includes('wellness') || n.includes('sauna')) return '🧖'
  if (n.includes('restaurant') || n.includes('breakfast') || n.includes('dining')) return '🍽️'
  if (n.includes('bar') || n.includes('lounge')) return '🍹'
  if (n.includes('airport') || n.includes('shuttle')) return '🚐'
  if (n.includes('air conditioning') || n.includes('ac')) return '❄️'
  if (n.includes('non-smoking')) return '🚭'
  if (n.includes('smoking')) return '🚬'
  if (n.includes('lift') || n.includes('elevator')) return '🛗'
  if (n.includes('laundry') || n.includes('dry cleaning') || n.includes('iron')) return '🧺'
  if (n.includes('room service') || n.includes('housekeeping')) return '🛎️'
  if (n.includes('business') || n.includes('meeting') || n.includes('banquet')) return '💼'
  if (n.includes('security') || n.includes('cctv') || n.includes('alarm') || n.includes('fire') || n.includes('safe') || n.includes('key')) return '🔒'
  if (n.includes('24-hour') || n.includes('front desk') || n.includes('concierge')) return '🕒'
  if (n.includes('soundproof')) return '🔇'
  if (n.includes('surf')) return '🏄‍♂️'
  if (n.includes('yoga')) return '🧘'
  return '✓'
}

export function getPoiIcon(category: string): string {
  const c = category.toLowerCase()
  if (c.includes('shopping')) return '🛍️'
  if (c.includes('landmark')) return '🏛️'
  if (c.includes('nature')) return '🌋'
  if (c.includes('museum')) return '🏺'
  if (c.includes('train')) return '🚆'
  if (c.includes('airport')) return '✈️'
  if (c.includes('beach')) return '🏖️'
  return '📍'
}

export function getRatingLabel(rating: number): string {
  if (rating >= 9.2) return 'Luar Biasa'
  if (rating >= 8.5) return 'Sangat Bagus'
  if (rating >= 7.8) return 'Bagus'
  if (rating >= 7.0) return 'Memuaskan'
  return 'Cukup'
}

export const LITEAPI_FACILITY_ID_MAP: Record<number, string> = {
  2: 'Parking',
  3: 'Restaurant',
  5: 'Room service',
  6: 'Meeting/banquet facilities',
  7: 'Bar',
  8: '24-hour front desk',
  10: 'Golf course',
  11: 'Fitness center',
  12: 'Terrace',
  14: 'Garden',
  15: 'Family rooms',
  16: 'Non-smoking rooms',
  17: 'Airport shuttle',
  20: 'Business center',
  22: 'Laundry',
  23: 'Dry cleaning',
  25: 'Express check-in/out',
  27: 'Massage',
  44: 'Ironing service',
  46: 'Free Parking',
  47: 'WiFi available',
  48: 'Lift / Elevator',
  51: 'Safety deposit box',
  52: 'Valet parking',
  53: 'Pool / Beach towels',
  54: 'Spa/wellness center',
  55: 'Outdoor pool',
  56: 'Currency exchange',
  64: 'Soundproof rooms',
  69: 'Gift shop',
  75: 'Kids club',
  107: 'Free WiFi',
  109: 'Air conditioning',
  110: 'Designated smoking area',
  124: 'Concierge service',
  140: 'Airport shuttle (surcharge)',
  158: 'Daily housekeeping',
  161: 'Private parking',
  301: 'Swimming pool',
  304: 'Shuttle service',
  418: '24-hour security',
  420: 'Key card access',
  422: 'Smoke alarms',
  423: 'CCTV in common areas',
  425: 'Fire extinguishers',
  492: 'Fitness facilities'
}

export function getHotelTypeLabel(hotelTypeId?: number, fallback = 'HOTEL'): string {
  if (hotelTypeId === 204) return 'HOTEL'
  if (hotelTypeId === 206) return 'RESORT'
  if (hotelTypeId === 208) return 'APARTMENT'
  if (hotelTypeId === 213) return 'VILLA'
  return fallback
}

export function mapLiteApiHotelListItemToHotelItem(
  raw: LiteApiHotelListItem,
  rate?: LiteApiListRateOverlay
): HotelItem {
  const starCount = Math.max(1, Math.min(5, Math.round(raw.stars || 4)))
  const ratingScore = Number(raw.rating ?? 8.5)
  const reviewCount = raw.reviewCount ?? 0
  const formattedReviews = `${new Intl.NumberFormat('id-ID').format(reviewCount)} ulasan`
  const category = getHotelTypeLabel(raw.hotelTypeId, 'HOTEL')

  const facilityIds = raw.facilityIds || []
  const mappedFacilityNames = facilityIds
    .map(id => LITEAPI_FACILITY_ID_MAP[id])
    .filter((name): name is string => Boolean(name))

  const tags: ('pool' | 'breakfast' | 'beach')[] = []
  const lowerNames = mappedFacilityNames.map(n => n.toLowerCase())
  if (facilityIds.includes(55) || facilityIds.includes(301) || lowerNames.some(n => n.includes('pool'))) {
    tags.push('pool')
  }
  if (lowerNames.some(n => n.includes('breakfast'))) {
    tags.push('breakfast')
  }
  if (lowerNames.some(n => n.includes('beach'))) {
    tags.push('beach')
  }

  const topPerks: string[] = []
  if (facilityIds.includes(107)) topPerks.push('Wi-Fi Gratis')
  if (facilityIds.includes(46)) topPerks.push('Parkir Gratis')
  if (facilityIds.includes(54)) topPerks.push('Spa & Wellness')
  if (facilityIds.includes(301) || facilityIds.includes(55)) topPerks.push('Kolam Renang')
  if (topPerks.length < 3) {
    for (const name of mappedFacilityNames) {
      if (!topPerks.includes(name)) topPerks.push(name)
      if (topPerks.length >= 3) break
    }
  }

  const descriptionHtml = sanitizeHotelHtml(raw.hotelDescription)
  const mainImage = raw.main_photo || raw.thumbnail || ''
  const location = (typeof raw.latitude === 'number' && typeof raw.longitude === 'number')
    ? { latitude: raw.latitude, longitude: raw.longitude }
    : undefined

  return {
    id: raw.id,
    slug: raw.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: raw.name,
    area: raw.city ? `${raw.city} • ${category === 'RESORT' ? 'Resort' : 'Hotel'}` : (raw.address || ''),
    address: raw.address || '',
    category,
    hotelType: category === 'RESORT' ? 'Resort' : 'Hotel',
    hotelTypeId: raw.hotelTypeId,
    chainId: raw.chainId,
    chain: raw.chain,
    city: raw.city,
    country: raw.country,
    zip: raw.zip,
    location,
    stars: '⭐'.repeat(starCount),
    starCount,
    rating: ratingScore.toFixed(1),
    reviewCount,
    reviews: formattedReviews,
    description: stripHtmlToText(raw.hotelDescription),
    descriptionHtml,
    checkInTime: '14:00',
    checkOutTime: '12:00',
    image: mainImage,
    thumbnail: raw.thumbnail,
    gallery: mainImage
      ? [{ src: mainImage, caption: raw.name }]
      : [],
    gradient: 'linear-gradient(135deg, #0F2942 0%, #00B4A2 100%)',
    tags,
    perks: topPerks.slice(0, 3),
    facilityIds,
    hotelFacilities: mappedFacilityNames,
    facilities: mappedFacilityNames.map(label => ({
      icon: getFacilityIcon(label),
      label
    })),
    nearbyPlaces: [],
    basePrice: rate?.basePrice ?? 0,
    originalBasePrice: rate?.originalBasePrice,
    roomHighlight: rate?.roomHighlight || (raw.chain ? `${raw.chain} • Pilihan Terbaik` : `${category} • Konfirmasi Instan`),
    cancellationPolicy: rate?.cancellationPolicy || 'Pembatalan Gratis',
    mapPos: { top: '50%', left: '50%' },
    rooms: [
      {
        id: `${raw.id}-default`,
        type: 'Kamar Pilihan Terbaik',
        image: mainImage,
        size: '-',
        bedType: 'Sesuai ketersediaan',
        basePrice: rate?.basePrice ?? 0,
        originalBasePrice: rate?.originalBasePrice,
        inclusion: topPerks.slice(0, 2).join(' • ') || 'Akses Fasilitas Properti',
        maxGuests: 'Maks. 2 Dewasa',
        cancellation: rate?.cancellationPolicy || 'Pembatalan Gratis',
        perks: topPerks.slice(0, 3)
      }
    ]
  }
}

export function mapLiteApiHotelToHotelItem(
  raw: LiteApiHotelData,
  roomRates: Record<string, LiteApiRoomRateOverlay> = {}
): HotelItem {
  const sortedImages = [...(raw.hotelImages || [])].sort((a, b) => {
    if (a.defaultImage && !b.defaultImage) return -1
    if (!a.defaultImage && b.defaultImage) return 1
    return (a.order ?? 0) - (b.order ?? 0)
  })

  const gallery = sortedImages.map((img, idx) => ({
    src: img.urlHd || img.url,
    caption: img.caption ? `${raw.name} — ${img.caption}` : `${raw.name} — Foto ${idx + 1}`
  }))

  const mainImage = raw.main_photo || gallery[0]?.src || ''

  const facilitiesList = (raw.hotelFacilities && raw.hotelFacilities.length > 0)
    ? raw.hotelFacilities
    : (raw.facilities || []).map(f => f.name)

  const starCount = Math.max(1, Math.min(5, Math.round(raw.starRating || 4)))

  const mappedRooms: HotelRoom[] = (raw.rooms || []).map((r) => {
    const idStr = String(r.id)
    const rateOverlay = roomRates[idStr]
    const sizeUnit = r.roomSizeUnit?.toLowerCase() === 'sqm' || r.roomSizeUnit?.toLowerCase() === 'm2' ? 'm²' : (r.roomSizeUnit || 'm²')
    const size = r.roomSizeSquare ? `${r.roomSizeSquare} ${sizeUnit}` : '-'
    const bedType = formatBedTypes(r.bedTypes, r.bedRelation)
    const maxAdults = r.maxAdults ?? 2
    const maxChildren = r.maxChildren ?? 0
    const maxGuests = maxChildren > 0
      ? `Maks. ${maxAdults} Dewasa, ${maxChildren} Anak`
      : `Maks. ${maxAdults} Dewasa`

    const roomPhotos = (r.photos || []).map(p => ({
      src: p.hd_url || p.url,
      failover: p.failoverPhoto,
      caption: p.imageDescription || r.roomName
    }))

    const views = (r.views || []).map(v => v.view).filter(Boolean)
    const roomAmenities = (r.roomAmenities || []).map(a => a.name).filter(Boolean)

    const fallbackPerks: string[] = []
    if (views[0]) fallbackPerks.push(views[0])
    if (roomAmenities.includes('Free WiFi') || raw.policyAttributes?.wifi?.free) fallbackPerks.push('Wi-Fi Gratis')
    if (roomAmenities.includes('Coffee/tea maker')) fallbackPerks.push('Kopi & Teh')
    if (roomAmenities.includes('Bathrobe')) fallbackPerks.push('Bathrobe')

    return {
      id: idStr,
      type: r.roomName,
      image: roomPhotos[0]?.src || mainImage,
      size,
      bedType,
      basePrice: rateOverlay?.basePrice ?? 850000,
      originalBasePrice: rateOverlay?.originalBasePrice,
      inclusion: rateOverlay?.inclusion || (raw.policyAttributes?.wifi?.free ? 'Wi-Fi Gratis • Parkir Gratis' : 'Akses Fasilitas Properti'),
      maxGuests,
      cancellation: rateOverlay?.cancellation || 'Pembatalan Gratis',
      perks: fallbackPerks.slice(0, 3),
      descriptionHtml: sanitizeHotelHtml(r.description),
      maxAdults,
      maxChildren,
      maxOccupancy: r.maxOccupancy ?? maxAdults + maxChildren,
      views,
      roomAmenities,
      photos: roomPhotos,
      attributes: r.attributes as Record<string, boolean | null> | undefined
    }
  })

  const lowestRoom = mappedRooms.reduce<HotelRoom | undefined>((min, room) => {
    if (!min || room.basePrice < min.basePrice) return room
    return min
  }, undefined)

  const tags: ('pool' | 'breakfast' | 'beach')[] = []
  const lowerFacilities = facilitiesList.map(f => f.toLowerCase())
  if (raw.policyAttributes?.facilities?.pool || lowerFacilities.some(f => f.includes('pool'))) {
    tags.push('pool')
  }
  if (raw.policyAttributes?.foodAndDrink?.breakfastIncluded || raw.policyAttributes?.foodAndDrink?.breakfastAvailable || lowerFacilities.some(f => f.includes('breakfast'))) {
    tags.push('breakfast')
  }
  if (lowerFacilities.some(f => f.includes('beach'))) {
    tags.push('beach')
  }

  const topPerks: string[] = []
  if (raw.policyAttributes?.wifi?.free) topPerks.push('Wi-Fi Gratis')
  if (raw.policyAttributes?.parking?.free) topPerks.push('Parkir Gratis')
  if (raw.policyAttributes?.facilities?.fitnessCenter) topPerks.push('Fitness Center')
  if (raw.policyAttributes?.facilities?.spaServices) topPerks.push('Spa & Wellness')
  if (topPerks.length === 0) {
    topPerks.push(...facilitiesList.slice(0, 3))
  }

  const ratingScore = Number(raw.rating ?? 8.5)
  const reviewCount = raw.reviewCount ?? 0
  const formattedReviews = `${new Intl.NumberFormat('id-ID').format(reviewCount)} ulasan`

  const descriptionHtml = sanitizeHotelHtml(raw.hotelDescription)

  return {
    id: raw.id,
    slug: raw.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    name: raw.name,
    area: raw.city ? `${raw.city} • ${raw.hotelType || 'Hotel'}` : (raw.address || ''),
    address: raw.address || '',
    category: (raw.hotelType || 'HOTEL').toUpperCase(),
    hotelType: raw.hotelType,
    chain: raw.chain,
    city: raw.city,
    country: raw.country,
    zip: raw.zip,
    phone: raw.phone,
    airportCode: raw.airportCode,
    location: raw.location,
    stars: '⭐'.repeat(starCount),
    starCount,
    rating: ratingScore.toFixed(1),
    reviewCount,
    reviews: formattedReviews,
    description: stripHtmlToText(raw.hotelDescription),
    descriptionHtml,
    importantInformation: raw.hotelImportantInformation?.trim() || undefined,
    checkInTime: raw.checkinCheckoutTimes?.checkin_start || raw.policyAttributes?.checkIn?.from || '14:00',
    checkinStart: raw.checkinCheckoutTimes?.checkin_start || raw.policyAttributes?.checkIn?.from || undefined,
    checkinEnd: raw.checkinCheckoutTimes?.checkin_end || raw.policyAttributes?.checkIn?.until || undefined,
    checkOutTime: raw.checkinCheckoutTimes?.checkout || raw.policyAttributes?.checkOut?.until || '12:00',
    image: mainImage,
    gallery,
    gradient: 'linear-gradient(135deg, #0F2942 0%, #00B4A2 100%)',
    tags,
    perks: topPerks.slice(0, 3),
    hotelFacilities: facilitiesList,
    facilities: facilitiesList.map(label => ({
      icon: getFacilityIcon(label),
      label
    })),
    nearbyPlaces: (raw.poi || []).map(p => ({
      name: p.name,
      distance: formatDistanceKm(p.distanceKm)
    })),
    poi: raw.poi || [],
    sentimentAnalysis: raw.sentiment_analysis,
    policyAttributes: raw.policyAttributes,
    parking: raw.parking,
    childAllowed: raw.childAllowed,
    petsAllowed: raw.petsAllowed,
    basePrice: lowestRoom?.basePrice ?? 850000,
    originalBasePrice: lowestRoom?.originalBasePrice,
    roomHighlight: lowestRoom ? `${lowestRoom.type} • ${lowestRoom.size}` : 'Kamar Pilihan',
    cancellationPolicy: lowestRoom?.cancellation || 'Pembatalan Gratis',
    mapPos: { top: '50%', left: '50%' },
    rooms: mappedRooms
  }
}
