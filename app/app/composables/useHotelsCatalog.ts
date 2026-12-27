import type {
  LiteApiPoi,
  LiteApiPolicyAttributes,
  LiteApiSentimentAnalysis
} from '~/types/liteapi'
import { royalMalioboroLiteApi, royalMalioboroRoomRates } from '~/data/royalMalioboroSample'
import { apurvaKempinskiListResponse, apurvaKempinskiListRates } from '~/data/apurvaKempinskiSample'
import {
  mapLiteApiHotelListItemToHotelItem,
  mapLiteApiHotelToHotelItem
} from '~/utils/liteApiHotelAdapter'

export interface HotelRoomPhoto {
  src: string
  failover?: string
  caption?: string
}

export interface HotelRoom {
  id: string
  type: string
  image: string
  size: string
  bedType: string
  basePrice: number
  originalBasePrice?: number
  inclusion: string
  maxGuests: string
  cancellation: string
  perks: string[]
  descriptionHtml?: string
  maxAdults?: number
  maxChildren?: number
  maxOccupancy?: number
  views?: string[]
  roomAmenities?: string[]
  photos?: HotelRoomPhoto[]
  attributes?: Record<string, boolean | null>
}

export interface HotelGalleryItem {
  src: string
  failover?: string
  caption: string
}

export interface HotelFacility {
  icon: string
  label: string
}

export interface HotelNearbyPlace {
  name: string
  distance: string
}

export interface HotelItem {
  id: string
  slug: string
  name: string
  area: string
  address: string
  category: string
  hotelType?: string
  hotelTypeId?: number
  chainId?: number
  chain?: string
  city?: string
  country?: string
  zip?: string
  phone?: string
  airportCode?: string
  location?: { latitude: number; longitude: number }
  stars: string
  starCount: number
  rating: string
  reviewCount?: number
  reviews: string
  description: string
  descriptionHtml?: string
  importantInformation?: string
  checkInTime: string
  checkinStart?: string
  checkinEnd?: string
  checkOutTime: string
  image: string
  thumbnail?: string
  gallery: HotelGalleryItem[]
  gradient: string
  tags: ('pool' | 'breakfast' | 'beach')[]
  perks: string[]
  facilityIds?: number[]
  hotelFacilities?: string[]
  facilities: HotelFacility[]
  nearbyPlaces: HotelNearbyPlace[]
  poi?: LiteApiPoi[]
  sentimentAnalysis?: LiteApiSentimentAnalysis
  policyAttributes?: LiteApiPolicyAttributes
  parking?: string
  childAllowed?: boolean
  petsAllowed?: boolean
  basePrice: number
  originalBasePrice?: number
  roomHighlight: string
  cancellationPolicy: string
  mapPos: { top: string; left: string }
  rooms: HotelRoom[]
}

const royalMalioboroItem = mapLiteApiHotelToHotelItem(royalMalioboroLiteApi, royalMalioboroRoomRates)
const apurvaKempinskiItems = apurvaKempinskiListResponse.data.map(raw =>
  mapLiteApiHotelListItemToHotelItem(raw, apurvaKempinskiListRates[raw.id])
)

const baliHotels: HotelItem[] = [
  {
    id: 'ht-1',
    slug: 'the-kayon-jungle-resort',
    name: 'The Kayon Jungle Resort',
    area: 'Payangan, Ubud • Tepi Lembah Tropis',
    address: 'Banjar Bresela, Desa Bresela, Payangan, Ubud, Gianyar, Bali 80572',
    category: 'JUNGLE RESORT',
    city: 'Ubud',
    country: 'id',
    airportCode: 'DPS',
    location: { latitude: -8.4045, longitude: 115.2768 },
    stars: '⭐⭐⭐⭐⭐',
    starCount: 5,
    rating: '9.6',
    reviewCount: 3420,
    reviews: '3.420 ulasan',
    description: 'Resort dewasa bintang 5 yang dikelilingi hutan hujan tropis Payangan dengan kolam infinity 3 tingkat ikonik. Cocok untuk bulan madu, retreat tenang, dan liburan mewah dengan udara pegunungan Ubud yang sejuk.',
    checkInTime: '14:00 WITA',
    checkinStart: '02:00 PM',
    checkOutTime: '12:00 WITA',
    image: '/images/hotels/kayon-jungle-main.jpg',
    gallery: [
      { src: '/images/hotels/kayon-jungle-main.jpg', caption: 'Kolam Infinity 3 Tingkat menghadap lembah Ubud' },
      { src: '/images/hotels/room-pool-villa.jpg', caption: 'Teras Private Pool Villa dengan Floating Breakfast' },
      { src: '/images/hotels/room-luxury-suite.jpg', caption: 'Interior Kayon Premier Suite bernuansa kayu jati' }
    ],
    gradient: 'linear-gradient(135deg, #00B4A2 0%, #0F2942 100%)',
    tags: ['pool', 'breakfast'],
    perks: ['Gratis Sarapan Floating', 'Infinity Pool 3 Tingkat', 'Pembatalan Gratis'],
    facilities: [
      { icon: '🏊‍♂️', label: 'Infinity Pool 3 Tingkat' },
      { icon: '🥐', label: 'Sarapan Floating Gratis' },
      { icon: '🧖‍♀️', label: 'Serayu Spa & Sauna' },
      { icon: '🧘', label: 'Paviliun Yoga Pagi' },
      { icon: '📶', label: 'Wi-Fi Cepat Gratis' },
      { icon: '🚐', label: 'Shuttle ke Pusat Ubud' }
    ],
    nearbyPlaces: [
      { name: 'Tegallalang Rice Terrace', distance: '12 menit berkendara' },
      { name: 'Tirta Empul Temple', distance: '20 menit berkendara' },
      { name: 'Ubud Palace & Market', distance: '25 menit berkendara' }
    ],
    poi: [
      { name: 'Tegallalang Rice Terrace', category: 'nature', distanceKm: 5.2, importance: 'iconic' },
      { name: 'Tirta Empul Temple', category: 'landmark', distanceKm: 8.6, importance: 'major' },
      { name: 'Ubud Palace & Market', category: 'landmark', distanceKm: 11.4, importance: 'major' }
    ],
    sentimentAnalysis: {
      pros: ['Pemandangan lembah hutan hujan yang memukau', 'Kolam infinity 3 tingkat ikonik', 'Pelayanan staf sangat hangat'],
      cons: ['Akses agak jauh dari pusat kota Ubud (25 menit)'],
      categories: [
        { name: 'Cleanliness', rating: 9.7, description: 'Kamar dan area kolam selalu bersih dan terawat.' },
        { name: 'Service', rating: 9.8, description: 'Layanan personal butler dan staf sangat responsif.' },
        { name: 'Location', rating: 9.1, description: 'Suasana tenang di lembah Payangan.' },
        { name: 'Amenities', rating: 9.6, description: 'Spa, yoga, dan infinity pool kelas dunia.' }
      ]
    },
    basePrice: 2450000,
    originalBasePrice: 2790000,
    roomHighlight: 'Kayon Premier Suite • Lembah Tropis',
    cancellationPolicy: 'Pembatalan Gratis',
    mapPos: { top: '24%', left: '52%' },
    rooms: [
      {
        id: 'ht-1-r1',
        type: 'Kayon Premier Suite',
        image: '/images/hotels/room-luxury-suite.jpg',
        size: '56 m²',
        bedType: '1 King Bed',
        basePrice: 2450000,
        originalBasePrice: 2790000,
        inclusion: 'Sarapan 2 Orang + Afternoon Tea',
        maxGuests: '2 Dewasa',
        cancellation: 'Pembatalan Gratis',
        perks: ['Balkon Lembah', 'Bathtub Marmer', 'Afternoon Tea']
      },
      {
        id: 'ht-1-r2',
        type: 'Jungle Pool Villa (Private Pool)',
        image: '/images/hotels/room-pool-villa.jpg',
        size: '85 m²',
        bedType: '1 King Bed',
        basePrice: 3690000,
        originalBasePrice: 4120000,
        inclusion: 'Private Infinity Pool + Butler 24 Jam',
        maxGuests: '2 Dewasa • 1 Anak',
        cancellation: 'Pembatalan Gratis',
        perks: ['Private Pool', 'Floating Breakfast', 'Butler 24 Jam']
      }
    ]
  },
  {
    id: 'ht-2',
    slug: 'potato-head-suites-studios',
    name: 'Potato Head Suites & Studios',
    area: 'Seminyak & Petitenget • Akses Langsung Pantai',
    address: 'Jl. Petitenget No. 51B, Seminyak, Kuta Utara, Badung, Bali 80361',
    category: 'BEACHFRONT SUITE',
    city: 'Seminyak',
    country: 'id',
    airportCode: 'DPS',
    location: { latitude: -8.6789, longitude: 115.1497 },
    stars: '⭐⭐⭐⭐⭐',
    starCount: 5,
    rating: '9.1',
    reviewCount: 5180,
    reviews: '5.180 ulasan',
    description: 'Ikon desain tropis berkelanjutan tepat di tepi pantai Seminyak. Memadukan arsitektur bata terakota hangat, akses langsung ke Beach Club, restoran kelas dunia, dan suasana matahari terbenam terbaik di Bali.',
    checkInTime: '15:00 WITA',
    checkinStart: '03:00 PM',
    checkOutTime: '12:00 WITA',
    image: '/images/hotels/potato-head-main.jpg',
    gallery: [
      { src: '/images/hotels/potato-head-main.png'.replace('.png', '.jpg'), caption: 'Fasad bata terakota & kolam tepi pantai saat sunset' },
      { src: '/images/hotels/room-luxury-suite.jpg', caption: 'Sunrise Studio King dengan interior minimalis hangat' },
      { src: '/images/hotels/room-pool-villa.jpg', caption: 'Teras Bamboo Pool Suite privat' }
    ],
    gradient: 'linear-gradient(135deg, #FF5A36 0%, #0EA5E9 100%)',
    tags: ['beach', 'breakfast'],
    perks: ['Akses VIP Beach Club', 'Zero-Waste Luxury', 'Welcome Sunset Cocktail'],
    facilities: [
      { icon: '🏖️', label: 'Akses Langsung Pantai' },
      { icon: '🍹', label: 'Beach Club & Sunset Bar' },
      { icon: '🏋️', label: 'Studio Gym Modern' },
      { icon: '🎨', label: 'Galeri Seni & Musik' },
      { icon: '🥐', label: 'Restoran Farm-to-Table' },
      { icon: '📶', label: 'Wi-Fi Berkecepatan Tinggi' }
    ],
    nearbyPlaces: [
      { name: 'Pantai Petitenget', distance: '1 menit berjalan kaki' },
      { name: 'Seminyak Square', distance: '8 menit berkendara' },
      { name: 'Bandara Ngurah Rai (DPS)', distance: '35 menit berkendara' }
    ],
    poi: [
      { name: 'Pantai Petitenget', category: 'beach', distanceKm: 0.1, importance: 'iconic' },
      { name: 'Seminyak Square', category: 'shopping', distanceKm: 1.8, importance: 'major' },
      { name: 'Bandara Ngurah Rai (DPS)', category: 'airport', distanceKm: 12.5, importance: 'notable' }
    ],
    basePrice: 2890000,
    originalBasePrice: 3350000,
    roomHighlight: 'Sunrise Studio King • Akses Beach Club',
    cancellationPolicy: 'Konfirmasi Instan',
    mapPos: { top: '56%', left: '28%' },
    rooms: [
      {
        id: 'ht-2-r1',
        type: 'Sunrise Studio King',
        image: '/images/hotels/room-luxury-suite.jpg',
        size: '36 m²',
        bedType: '1 King Bed',
        basePrice: 2890000,
        originalBasePrice: 3350000,
        inclusion: 'Gratis Masuk Beach Club + Sarapan',
        maxGuests: '2 Dewasa',
        cancellation: 'Pembatalan Gratis',
        perks: ['Akses VIP Beach Club', 'Amenitas Zero-Waste', 'Smart Audio']
      },
      {
        id: 'ht-2-r2',
        type: 'Bamboo Pool Suite',
        image: '/images/hotels/room-pool-villa.jpg',
        size: '68 m²',
        bedType: '1 King Bed',
        basePrice: 4390000,
        originalBasePrice: 4800000,
        inclusion: 'Private Plunge Pool + Sunset Drink',
        maxGuests: '2 Dewasa • 1 Anak',
        cancellation: 'Fleksibel (Ubah Tanggal)',
        perks: ['Plunge Pool', 'Welcome Cocktail', 'Sarapan di Kamar']
      }
    ]
  },
  {
    id: 'ht-3',
    slug: 'uluwatu-cliff-ocean-villa',
    name: 'Uluwatu Cliff Ocean Villa',
    area: 'Pecatu, Uluwatu • Tebing Laut Samudra Hindia',
    address: 'Jl. Labuansait, Pecatu, Kuta Selatan, Badung, Bali 80361',
    category: 'CLIFF VILLA',
    city: 'Uluwatu',
    country: 'id',
    airportCode: 'DPS',
    location: { latitude: -8.8149, longitude: 115.1032 },
    stars: '⭐⭐⭐⭐⭐',
    starCount: 5,
    rating: '9.4',
    reviewCount: 2190,
    reviews: '2.190 ulasan',
    description: 'Villa tebing eksklusif dengan pemandangan Samudra Hindia tanpa batas dari setiap kamar. Dilengkapi kolam renang privat tepat di bibir tebing kapur, sarapan terapung, dan shuttle gratis menuju pantai ikonik Padang-Padang.',
    checkInTime: '14:00 WITA',
    checkinStart: '02:00 PM',
    checkOutTime: '12:00 WITA',
    image: '/images/hotels/uluwatu-cliff-main.jpg',
    gallery: [
      { src: '/images/hotels/uluwatu-cliff-main.jpg', caption: 'Infinity pool privat di atas tebing kapur Uluwatu' },
      { src: '/images/hotels/room-pool-villa.jpg', caption: 'Sun deck dan kolam renang villa menghadap taman laut' },
      { src: '/images/hotels/room-luxury-suite.jpg', caption: 'Kamar tidur utama dengan bukaan kaca penuh' }
    ],
    gradient: 'linear-gradient(135deg, #4F46E5 0%, #00B4A2 100%)',
    tags: ['pool', 'beach', 'breakfast'],
    perks: ['Private Cliff Pool', 'Shuttle Gratis ke Pantai Padang-Padang', 'Sarapan di Villa'],
    facilities: [
      { icon: '🌅', label: 'Sunset Cliff Deck' },
      { icon: '🏊', label: 'Private Infinity Pool' },
      { icon: '🚐', label: 'Shuttle Pantai Gratis' },
      { icon: '🦞', label: 'BBQ Seafood Privat' },
      { icon: '🧖‍♂️', label: 'In-Villa Massage' },
      { icon: '🅿️', label: 'Parkir Valet Gratis' }
    ],
    nearbyPlaces: [
      { name: 'Pantai Padang-Padang', distance: '6 menit berkendara' },
      { name: 'Pura Luhur Uluwatu', distance: '12 menit berkendara' },
      { name: 'Pantai Melasti', distance: '18 menit berkendara' }
    ],
    poi: [
      { name: 'Pantai Padang-Padang', category: 'beach', distanceKm: 2.1, importance: 'iconic' },
      { name: 'Pura Luhur Uluwatu', category: 'landmark', distanceKm: 4.5, importance: 'iconic' },
      { name: 'Pantai Melasti', category: 'beach', distanceKm: 9.2, importance: 'major' }
    ],
    basePrice: 1950000,
    originalBasePrice: 2590000,
    roomHighlight: 'One-Bedroom Ocean Pool Villa',
    cancellationPolicy: 'Pembatalan Gratis',
    mapPos: { top: '78%', left: '38%' },
    rooms: [
      {
        id: 'ht-3-r1',
        type: 'One-Bedroom Ocean Pool Villa',
        image: '/images/hotels/room-pool-villa.jpg',
        size: '92 m²',
        bedType: '1 King Bed',
        basePrice: 1950000,
        originalBasePrice: 2590000,
        inclusion: 'Private Pool + Sarapan Terapung',
        maxGuests: '2 Dewasa',
        cancellation: 'Pembatalan Gratis',
        perks: ['Ocean View', 'Floating Breakfast', 'Outdoor Shower']
      },
      {
        id: 'ht-3-r2',
        type: 'Two-Bedroom Family Cliff Residence',
        image: '/images/hotels/uluwatu-cliff-main.jpg',
        size: '165 m²',
        bedType: '2 King Beds',
        basePrice: 3600000,
        originalBasePrice: 3890000,
        inclusion: 'Untuk 4 Dewasa + BBQ Seafood Gratis',
        maxGuests: '4 Dewasa',
        cancellation: 'Konfirmasi Instan',
        perks: ['2 Kamar Tidur', 'Dapur Lengkap', 'BBQ Seafood']
      }
    ]
  },
  {
    id: 'ht-4',
    slug: 'canggu-tropical-surf-resort',
    name: 'Canggu Tropical Surf Resort',
    area: 'Batu Bolong, Canggu • 100m dari Pantai Surf',
    address: 'Jl. Pantai Batu Bolong No. 88, Canggu, Kuta Utara, Bali 80351',
    category: 'SURF RESORT',
    city: 'Canggu',
    country: 'id',
    airportCode: 'DPS',
    location: { latitude: -8.6594, longitude: 115.1301 },
    stars: '⭐⭐⭐⭐',
    starCount: 4,
    rating: '8.8',
    reviewCount: 4090,
    reviews: '4.090 ulasan',
    description: 'Resort butik penuh energi tropis di jantung Canggu, hanya 100 meter dari ombak Batu Bolong. Favorit digital nomad dan surfer dengan kolam laguna luas, co-working space berkecepatan tinggi, dan sewa papan surf gratis.',
    checkInTime: '14:00 WITA',
    checkinStart: '02:00 PM',
    checkOutTime: '12:00 WITA',
    image: '/images/hotels/canggu-surf-main.jpg',
    gallery: [
      { src: '/images/hotels/canggu-surf-main.jpg', caption: 'Kolam laguna tropis dikelilingi pohon palem' },
      { src: '/images/hotels/room-luxury-suite.jpg', caption: 'Tropical Lagoon Access Room dengan akses teras' },
      { src: '/images/hotels/room-pool-villa.jpg', caption: 'Sudut santai outdoor bernuansa hangat' }
    ],
    gradient: 'linear-gradient(135deg, #10B981 0%, #0284C7 100%)',
    tags: ['beach'],
    perks: ['Co-Working Space Cepat', 'Lagoon Pool Luas', 'Sewa Papan Surf Gratis'],
    facilities: [
      { icon: '🏄‍♂️', label: 'Sewa Papan Surf Gratis' },
      { icon: '💻', label: 'Co-Working 300 Mbps' },
      { icon: '🏊', label: 'Lagoon Pool Luas' },
      { icon: '☕', label: 'Artisan Coffee Bar' },
      { icon: '🚲', label: 'Penyewaan Sepeda' },
      { icon: '🧺', label: 'Layanan Laundry' }
    ],
    nearbyPlaces: [
      { name: 'Pantai Batu Bolong', distance: '2 menit berjalan kaki' },
      { name: 'Kafe & Restoran Canggu', distance: '3 menit berjalan kaki' },
      { name: 'Pura Tanah Lot', distance: '25 menit berkendara' }
    ],
    poi: [
      { name: 'Pantai Batu Bolong', category: 'beach', distanceKm: 0.15, importance: 'iconic' },
      { name: 'Pura Tanah Lot', category: 'landmark', distanceKm: 11.2, importance: 'iconic' }
    ],
    basePrice: 1120000,
    originalBasePrice: 1340000,
    roomHighlight: 'Tropical Lagoon Access Room',
    cancellationPolicy: 'Pembatalan Gratis',
    mapPos: { top: '48%', left: '22%' },
    rooms: [
      {
        id: 'ht-4-r1',
        type: 'Tropical Lagoon Access Room',
        image: '/images/hotels/room-luxury-suite.jpg',
        size: '34 m²',
        bedType: '1 King / 2 Twin Beds',
        basePrice: 1120000,
        originalBasePrice: 1340000,
        inclusion: 'Akses Kolam Langsung dari Teras',
        maxGuests: '2 Dewasa',
        cancellation: 'Pembatalan Gratis',
        perks: ['Lagoon Access', 'Meja Kerja', 'Sewa Surf Gratis']
      },
      {
        id: 'ht-4-r2',
        type: 'Roof Deck Surf Loft',
        image: '/images/hotels/canggu-surf-main.jpg',
        size: '48 m²',
        bedType: '1 King Bed',
        basePrice: 1490000,
        originalBasePrice: 1620000,
        inclusion: 'Balkon Sunset + Gratis Kursus Surf 1 Jam',
        maxGuests: '2 Dewasa • 1 Anak',
        cancellation: 'Konfirmasi Instan',
        perks: ['Balkon Sunset', 'Kursus Surf 1 Jam', 'Espresso Bar']
      }
    ]
  }
]

export const hotelsCatalog: HotelItem[] = [
  ...apurvaKempinskiItems,
  royalMalioboroItem,
  ...baliHotels
]

export function useHotelsCatalog() {
  function getHotelById(id: string): HotelItem | undefined {
    return hotelsCatalog.find(h => h.id === id || h.slug === id)
  }

  return {
    hotels: hotelsCatalog,
    totalCount: apurvaKempinskiListResponse.total,
    getHotelById
  }
}
