import type { SelectOption } from '~/components/FormSelect.vue'
import type { DateRange } from '~/components/FormDatepicker.vue'
import type { GuestRoomValue } from '~/components/FormGuestRoom.vue'

export const hotelDestinationOptions: SelectOption[] = [
  { value: 'Nusa Dua, Bali', label: 'Nusa Dua, Bali', sublabel: 'Destinasi Populer • Bali, Indonesia' },
  { value: 'The Apurva Kempinski Bali', label: 'The Apurva Kempinski Bali', sublabel: 'Resort ⭐5 • Nusa Dua, Bali' },
  { value: 'Yogyakarta', label: 'Yogyakarta', sublabel: 'Destinasi Populer • DI Yogyakarta' },
  { value: 'Royal Malioboro by ASTON', label: 'Royal Malioboro by ASTON', sublabel: 'Hotel ⭐4 • Malioboro, Yogyakarta' },
  { value: 'Bali (Ubud, Canggu, Uluwatu)', label: 'Bali (Ubud, Canggu, Uluwatu)', sublabel: 'Destinasi Populer • Bali, Indonesia' },
  { value: 'Ubud, Bali', label: 'Ubud, Bali', sublabel: 'Area • Lembah & Resort Tropis' },
  { value: 'Uluwatu, Bali', label: 'Uluwatu, Bali', sublabel: 'Area • Tebing Laut & Private Villa' },
  { value: 'Canggu, Bali', label: 'Canggu, Bali', sublabel: 'Area • Pantai Surf & Lifestyle' },
  { value: 'Seminyak, Bali', label: 'Seminyak, Bali', sublabel: 'Area • Beach Club & Suites' },
  { value: 'Labuan Bajo, NTT', label: 'Labuan Bajo, NTT', sublabel: 'Destinasi Populer • Nusa Tenggara Timur' },
  { value: 'Singapura', label: 'Singapura', sublabel: 'Internasional • Marina Bay & Orchard' },
  { value: 'Tokyo, Jepang', label: 'Tokyo, Jepang', sublabel: 'Internasional • Shibuya & Shinjuku' },
  { value: 'The Kayon Jungle Resort', label: 'The Kayon Jungle Resort', sublabel: 'Hotel ⭐5 • Payangan, Ubud' },
  { value: 'Potato Head Suites & Studios', label: 'Potato Head Suites & Studios', sublabel: 'Hotel ⭐5 • Seminyak, Bali' },
  { value: 'Uluwatu Cliff Ocean Villa', label: 'Uluwatu Cliff Ocean Villa', sublabel: 'Villa ⭐5 • Pecatu, Uluwatu' },
  { value: 'Canggu Tropical Surf Resort', label: 'Canggu Tropical Surf Resort', sublabel: 'Resort ⭐4 • Batu Bolong, Canggu' }
]

const DEFAULT_DESTINATION = 'Bali (Ubud, Canggu, Uluwatu)'
const DEFAULT_DATE_RANGE: DateRange = { start: '2026-12-18', end: '2026-12-21' }
const DEFAULT_GUEST_ROOM: GuestRoomValue = { adults: 2, children: 0, rooms: 1 }

export function resolveDestinationOption(rawDest?: string): string {
  if (!rawDest || !rawDest.trim()) return DEFAULT_DESTINATION
  const q = rawDest.trim().toLowerCase()

  const exact = hotelDestinationOptions.find(opt => String(opt.value).toLowerCase() === q)
  if (exact) return String(exact.value)

  const partial = hotelDestinationOptions.find(
    opt => opt.label.toLowerCase().includes(q) || (opt.sublabel?.toLowerCase().includes(q) ?? false)
  )
  return partial ? String(partial.value) : DEFAULT_DESTINATION
}

function isIsoDate(val?: string): val is string {
  return Boolean(val && /^\d{4}-\d{2}-\d{2}$/.test(val))
}

export function parseDateRangeQuery(checkIn?: string, checkOut?: string): DateRange {
  if (isIsoDate(checkIn) && isIsoDate(checkOut) && checkOut > checkIn) {
    return { start: checkIn, end: checkOut }
  }
  if (isIsoDate(checkIn)) {
    const parts = checkIn.split('-').map(Number)
    const next = new Date(parts[0]!, parts[1]! - 1, parts[2]! + 1)
    const yyyy = next.getFullYear()
    const mm = String(next.getMonth() + 1).padStart(2, '0')
    const dd = String(next.getDate()).padStart(2, '0')
    return { start: checkIn, end: `${yyyy}-${mm}-${dd}` }
  }
  return { ...DEFAULT_DATE_RANGE }
}

export function parseGuestRoomQuery(adults?: string, children?: string, rooms?: string): GuestRoomValue {
  const clamp = (val: string | undefined, fallback: number, min: number, max: number) => {
    const n = Number(val)
    if (!Number.isFinite(n)) return fallback
    return Math.min(max, Math.max(min, Math.round(n)))
  }

  const parsedRooms = clamp(rooms, DEFAULT_GUEST_ROOM.rooms, 1, 8)
  const parsedAdults = Math.max(parsedRooms, clamp(adults, DEFAULT_GUEST_ROOM.adults, 1, 16))
  const parsedChildren = clamp(children, DEFAULT_GUEST_ROOM.children, 0, 8)

  return {
    adults: parsedAdults,
    children: parsedChildren,
    rooms: parsedRooms
  }
}

export function useHotelSearch() {
  return {
    hotelDestinationOptions,
    resolveDestinationOption,
    parseDateRangeQuery,
    parseGuestRoomQuery
  }
}
