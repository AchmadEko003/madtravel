<script setup lang="ts">
import type { DateRange } from '~/components/FormDatepicker.vue'
import type { GuestRoomValue } from '~/components/FormGuestRoom.vue'

const { formatMoney } = useCurrency()
const { showToast } = useToast()
const { flightsEnabled } = useFeatures()
const { hotelDestinationOptions } = useHotelSearch()
const { hotels: catalogHotels } = useHotelsCatalog()
const router = useRouter()

useHead({
  title: 'MadTravel — Pesan Hotel & Villa Terbaik dengan Harga Jujur'
})

// Hero & Search State
const activeSearchTab = ref('hotel')
const includeTax = ref(true)
const freeCancellation = ref(true)
const destination = ref('Bali (Ubud, Canggu, Uluwatu)')
const dateRange = ref<DateRange>({ start: '2026-12-18', end: '2026-12-21' })
const guestRoom = ref<GuestRoomValue>({ adults: 2, children: 0, rooms: 1 })

const searchTabs = computed(() => {
  const tabs = [{ id: 'hotel', label: '🏨 Hotel & Villa' }]
  if (flightsEnabled.value) {
    tabs.unshift({ id: 'flight', label: '✈️ Tiket Pesawat' })
  }
  return tabs
})

const featuredHotelRates = computed(() => [
  { id: 'ht-1', badge: 'POPULER 🔥', badgeVariant: 'lime' as const },
  { id: 'ht-3', badge: 'FREE CANCEL', badgeVariant: 'turquoise' as const },
  { id: 'ht-4', badge: 'TERBAIK', badgeVariant: 'sky' as const }
].map((meta) => {
  const hotel = catalogHotels.find(h => h.id === meta.id)
  if (!hotel) return null
  return {
    id: hotel.id,
    name: hotel.name,
    area: hotel.area.split('•')[0]?.trim() || hotel.area,
    image: hotel.image,
    badge: meta.badge,
    badgeVariant: meta.badgeVariant,
    perk: hotel.perks[0] || hotel.category,
    price: hotel.basePrice
  }
}).filter((item): item is NonNullable<typeof item> => item !== null))

function handleSearchSubmit() {
  if (flightsEnabled.value && activeSearchTab.value === 'flight') {
    router.push('/flights')
    return
  }

  showToast('Mencari Hotel Terbaik...', `Menampilkan properti tersedia di ${destination.value}`, 'turquoise')
  router.push({
    path: '/hotels',
    query: {
      dest: destination.value,
      checkIn: dateRange.value.start,
      checkOut: dateRange.value.end,
      adults: String(guestRoom.value.adults),
      children: String(guestRoom.value.children),
      rooms: String(guestRoom.value.rooms),
      tax: includeTax.value ? 'net' : 'base'
    }
  })
}

// Hotel Rate Heatmap Calendar
type CityKey = 'bali' | 'sg' | 'tokyo' | 'bajo'

interface HeatmapItem {
  day: string
  price: number
  level: 'low' | 'mid' | 'high'
  best?: boolean
}

const selectedHeatmapCity = ref<CityKey>('bali')
const weekDays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

const cityLabels: Record<CityKey, string> = {
  bali: 'Bali (Ubud, Canggu & Uluwatu)',
  sg: 'Singapura (Marina Bay & Orchard)',
  tokyo: 'Tokyo, Jepang (Shibuya & Shinjuku)',
  bajo: 'Labuan Bajo, NTT'
}

const heatmapData: Record<CityKey, HeatmapItem[]> = {
  bali: [
    { day: '1 Des', price: 1180000, level: 'mid' },
    { day: '2 Des', price: 950000, level: 'low' },
    { day: '3 Des', price: 920000, level: 'low' },
    { day: '4 Des', price: 1290000, level: 'mid' },
    { day: '5 Des', price: 1650000, level: 'high' },
    { day: '6 Des', price: 1590000, level: 'high' },
    { day: '7 Des', price: 990000, level: 'low' },
    { day: '8 Des', price: 890000, level: 'low', best: true },
    { day: '9 Des', price: 940000, level: 'low' },
    { day: '10 Des', price: 1150000, level: 'mid' },
    { day: '11 Des', price: 1350000, level: 'mid' },
    { day: '12 Des', price: 1750000, level: 'high' },
    { day: '13 Des', price: 1790000, level: 'high' },
    { day: '14 Des', price: 1090000, level: 'mid' }
  ],
  sg: [
    { day: '1 Des', price: 2150000, level: 'mid' },
    { day: '2 Des', price: 1850000, level: 'low', best: true },
    { day: '3 Des', price: 1920000, level: 'low' },
    { day: '4 Des', price: 2320000, level: 'mid' },
    { day: '5 Des', price: 2890000, level: 'high' },
    { day: '6 Des', price: 2790000, level: 'high' },
    { day: '7 Des', price: 2120000, level: 'mid' },
    { day: '8 Des', price: 1890000, level: 'low' },
    { day: '9 Des', price: 1950000, level: 'low' },
    { day: '10 Des', price: 2210000, level: 'mid' },
    { day: '11 Des', price: 2590000, level: 'high' },
    { day: '12 Des', price: 2950000, level: 'high' },
    { day: '13 Des', price: 2820000, level: 'high' },
    { day: '14 Des', price: 1980000, level: 'low' }
  ],
  tokyo: [
    { day: '1 Des', price: 2380000, level: 'mid' },
    { day: '2 Des', price: 1990000, level: 'low', best: true },
    { day: '3 Des', price: 2090000, level: 'low' },
    { day: '4 Des', price: 2550000, level: 'mid' },
    { day: '5 Des', price: 3200000, level: 'high' },
    { day: '6 Des', price: 3450000, level: 'high' },
    { day: '7 Des', price: 2290000, level: 'mid' },
    { day: '8 Des', price: 2050000, level: 'low' },
    { day: '9 Des', price: 2120000, level: 'low' },
    { day: '10 Des', price: 2450000, level: 'mid' },
    { day: '11 Des', price: 2980000, level: 'high' },
    { day: '12 Des', price: 3600000, level: 'high' },
    { day: '13 Des', price: 3300000, level: 'high' },
    { day: '14 Des', price: 2190000, level: 'low' }
  ],
  bajo: [
    { day: '1 Des', price: 1520000, level: 'mid' },
    { day: '2 Des', price: 1290000, level: 'low' },
    { day: '3 Des', price: 1190000, level: 'low', best: true },
    { day: '4 Des', price: 1650000, level: 'mid' },
    { day: '5 Des', price: 2190000, level: 'high' },
    { day: '6 Des', price: 2090000, level: 'high' },
    { day: '7 Des', price: 1480000, level: 'mid' },
    { day: '8 Des', price: 1260000, level: 'low' },
    { day: '9 Des', price: 1320000, level: 'low' },
    { day: '10 Des', price: 1590000, level: 'mid' },
    { day: '11 Des', price: 1950000, level: 'high' },
    { day: '12 Des', price: 2250000, level: 'high' },
    { day: '13 Des', price: 2180000, level: 'high' },
    { day: '14 Des', price: 1350000, level: 'low' }
  ]
}

const currentHeatmapItems = computed(() => heatmapData[selectedHeatmapCity.value] || heatmapData.bali)

function getHeatmapCellClass(level: HeatmapItem['level']) {
  if (level === 'low') return 'bg-lime-tint border-lime'
  if (level === 'mid') return 'bg-sky-tint border-sky'
  return 'bg-coral-tint border-coral-light'
}

function goToHotelDate(day: string) {
  const dayNum = parseInt(day, 10) || 1
  const pad = (n: number) => String(n).padStart(2, '0')
  const checkIn = `2026-12-${pad(dayNum)}`
  const nextDay = new Date(2026, 11, dayNum + 1)
  const checkOut = `${nextDay.getFullYear()}-${pad(nextDay.getMonth() + 1)}-${pad(nextDay.getDate())}`

  router.push({
    path: '/hotels',
    query: {
      dest: cityLabels[selectedHeatmapCity.value],
      checkIn,
      checkOut,
      tax: includeTax.value ? 'net' : 'base'
    }
  })
}

// Trending Destinations Filter
const destFilter = ref<'all' | 'domestik' | 'internasional'>('all')

const destinations = computed(() => [
  {
    id: 'bali',
    category: 'domestik',
    title: 'Canggu & Uluwatu, Bali',
    subtitle: 'Resort tropis, private villa & sunset terbaik',
    emoji: '🏝️🍹',
    artGradient: 'linear-gradient(135deg, #00B4A2 0%, #059669 100%)',
    badgeText: '🔥 Favorit Liburan',
    badgeVariant: 'sky' as const,
    rating: '4.9 (12.4rb ulasan)',
    dealSummary: '🏨 Resort & Private Pool Villa',
    savings: `Hemat ${formatMoney(420000)}`,
    price: formatMoney(1120000),
    originalPrice: formatMoney(1540000),
    priceUnit: '/malam • Termasuk pajak',
    highlights: ['Pembatalan Gratis', 'Konfirmasi Instan'],
    ctaText: 'Lihat Hotel ➔',
    ctaVariant: 'turquoise' as const,
    destQuery: 'Bali'
  },
  {
    id: 'bajo',
    category: 'domestik',
    title: 'Labuan Bajo & Pulau Padar',
    subtitle: 'Resort tepi pantai, dermaga & panorama laut',
    emoji: '⛵🌅',
    artGradient: 'linear-gradient(135deg, #FF5A36 0%, #0EA5E9 100%)',
    badgeText: '🦎 Bucket List #1',
    badgeVariant: 'turquoise' as const,
    rating: '4.95 (6.8rb ulasan)',
    dealSummary: '🏨 Waterfront Resort & Suite',
    savings: `Hemat ${formatMoney(550000)}`,
    price: formatMoney(1890000),
    originalPrice: formatMoney(2440000),
    priceUnit: '/malam • Termasuk pajak',
    highlights: ['Gratis Sarapan', 'Antar-Jemput'],
    ctaText: 'Lihat Resort ➔',
    ctaVariant: 'primary' as const,
    destQuery: 'Labuan Bajo'
  },
  {
    id: 'tokyo',
    category: 'internasional',
    title: 'Tokyo & Gunung Fuji, Jepang',
    subtitle: 'Hotel butik dekat stasiun Shibuya & Shinjuku',
    emoji: '🗼🍣',
    artGradient: 'linear-gradient(135deg, #6366F1 0%, #EC4899 100%)',
    badgeText: '🌸 Promo Musim Semi',
    badgeVariant: 'sky' as const,
    rating: '4.92 (19.1rb ulasan)',
    dealSummary: '🏨 City Hotel & Ryokan Modern',
    savings: `Hemat ${formatMoney(650000)}`,
    price: formatMoney(1990000),
    originalPrice: formatMoney(2640000),
    priceUnit: '/malam • Termasuk pajak',
    highlights: ['Akses Stasiun', 'Check-in Fleksibel'],
    ctaText: 'Lihat Hotel ➔',
    ctaVariant: 'turquoise' as const,
    destQuery: 'Tokyo'
  }
])

const filteredDestinations = computed(() => {
  if (destFilter.value === 'all') return destinations.value
  return destinations.value.filter(d => d.category === destFilter.value)
})
</script>

<template>
  <div>
    <!-- Hero Section -->
    <section class="py-12 pb-16 relative overflow-hidden">
      <div class="container mx-auto px-4">
        <div class="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-9 items-center mb-9">
          <!-- Left Hero Copy -->
          <div>
            <div class="flex items-center gap-2 flex-wrap mb-4">
              <AppBadge variant="sky" pop>
                🏝️ Direct Hotel &amp; Villa Booking
              </AppBadge>
              <AppBadge variant="turquoise">
                ⚡ Konfirmasi Instan • Harga Transparan
              </AppBadge>
            </div>

            <h1 class="font-display font-bold text-4xl sm:text-5xl lg:text-[3.1rem] leading-[1.12] tracking-tight text-navy mb-[18px]">
              Pesan
              <span class="bg-coral text-white px-3.5 py-0.5 rounded-full border-2 border-border-bold shadow-pop-sm inline-block -rotate-[1.5deg]">
                Hotel &amp; Villa Impian
              </span>
              dengan Harga Jujur &amp; Instan!
            </h1>

            <p class="text-[1.1rem] text-navy-slate mb-6 max-w-[600px] leading-relaxed">
              Temukan pilihan resort tepi pantai, private pool villa, hingga city hotel terbaik. <strong>MadTravel</strong> menampilkan tarif final termasuk pajak sejak awal tanpa biaya tersembunyi, siap dikonfirmasi dalam hitungan detik.
            </p>

            <div class="flex items-center gap-6 flex-wrap">
              <div class="flex items-center gap-2">
                <span class="text-2xl">🛡️</span>
                <div>
                  <div class="font-extrabold text-[0.9rem] text-navy">100% Harga Jujur</div>
                  <div class="text-[0.78rem] text-navy-slate">Termasuk pajak &amp; layanan</div>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-2xl">⚡</span>
                <div>
                  <div class="font-extrabold text-[0.9rem] text-navy">Konfirmasi Instan</div>
                  <div class="text-[0.78rem] text-navy-slate">Voucher kamar langsung terbit</div>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-2xl">🔄</span>
                <div>
                  <div class="font-extrabold text-[0.9rem] text-navy">Pembatalan Fleksibel</div>
                  <div class="text-[0.78rem] text-navy-slate">Opsi free cancellation tersedia</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Featured Hotel Rates Card -->
          <div class="bg-gradient-to-br from-turquoise to-navy border-[3px] border-border-bold rounded-xl shadow-[8px_8px_0px_#0F2942] p-6 text-white relative overflow-hidden">
            <div class="absolute top-4 right-4 bg-sky text-white border-2 border-border-bold shadow-pop-sm rounded-full px-3.5 py-1.5 font-extrabold text-[0.78rem] inline-flex items-center gap-1.5 z-[3]">
              <span>⚡ LIVE RATES</span>
            </div>

            <div class="flex items-center gap-3 mb-3">
              <span class="text-3xl">🌺</span>
              <div>
                <div class="text-xs uppercase tracking-wider text-turquoise-light font-extrabold">
                  Rekomendasi Hari Ini
                </div>
                <div class="font-display text-xl font-bold">
                  Hotel &amp; Villa Pilihan di Bali
                </div>
              </div>
            </div>

            <p class="text-[0.83rem] text-turquoise-tint mb-3 leading-relaxed">
              Tarif langsung per malam untuk tanggal pilihan — siap dipesan tanpa pindah aplikasi:
            </p>

            <div class="bg-white text-navy border-2 border-border-bold rounded-md p-3.5 mt-3.5 shadow-pop-sm flex flex-col gap-2">
              <NuxtLink
                v-for="item in featuredHotelRates"
                :key="item.id"
                :to="`/hotels/${item.id}`"
                class="flex items-center justify-between gap-3 px-2.5 py-2 rounded-[10px] border-[1.5px] border-border bg-sand/70 hover:bg-turquoise-tint hover:border-border-bold transition-all"
              >
                <div class="flex items-center gap-3 min-w-0">
                  <img
                    :src="item.image"
                    :alt="item.name"
                    class="w-14 h-14 rounded-[10px] object-cover border-2 border-border-bold shrink-0"
                  >
                  <div class="min-w-0">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="font-extrabold text-[0.86rem] text-navy truncate">
                        {{ item.name }}
                      </span>
                      <AppBadge :variant="item.badgeVariant" class="!text-[0.62rem] !px-2 !py-0.5">
                        {{ item.badge }}
                      </AppBadge>
                    </div>
                    <div class="text-[0.74rem] text-navy-slate mt-0.5 truncate">
                      📍 {{ item.area }} • {{ item.perk }}
                    </div>
                  </div>
                </div>
                <div class="text-right shrink-0">
                  <div class="font-mono font-extrabold text-lime-dark text-sm">
                    {{ formatMoney(item.price) }}
                  </div>
                  <div class="text-[0.68rem] text-navy-muted">/malam</div>
                </div>
              </NuxtLink>
            </div>

            <div class="flex items-center justify-between mt-3.5 text-[0.8rem] text-sky-light">
              <span>✨ Semua properti sudah terkurasi dengan standar kenyamanan tinggi</span>
            </div>
          </div>
        </div>

        <!-- Direct Hotel Search Box -->
        <div class="bg-white border-[3px] border-border-bold rounded-xl shadow-[8px_8px_0px_#0F2942] p-6 relative z-20">
          <SearchTabs v-if="flightsEnabled" v-model="activeSearchTab" :tabs="searchTabs">
            <template #extra>
              <div class="flex items-center gap-3 flex-wrap">
                <CheckPill v-model="includeTax" color="lime" label="⚡ Tampilkan Harga Final (+Pajak)" />
                <CheckPill v-model="freeCancellation" label="🔄 Pembatalan Gratis" />
              </div>
            </template>
          </SearchTabs>

          <div v-else class="flex items-center justify-between flex-wrap gap-3 mb-5 pb-4 border-b-2 border-dashed border-border">
            <span class="inline-flex items-center gap-2 px-[18px] py-2.5 rounded-full font-bold text-[0.92rem] bg-turquoise text-white border-2 border-border-bold shadow-pop-sm select-none">
              🏨 Hotel &amp; Villa
            </span>

            <div class="flex items-center gap-3 flex-wrap">
              <CheckPill v-model="includeTax" color="lime" label="⚡ Tampilkan Harga Final (+Pajak)" />
              <CheckPill v-model="freeCancellation" label="🔄 Pembatalan Gratis" />
            </div>
          </div>

          <form @submit.prevent="handleSearchSubmit">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.4fr_1.35fr_1.1fr_auto] gap-3 items-stretch">
              <div class="bg-sand border-2 border-border rounded-md px-3.5 py-2 flex flex-col justify-center">
                <FormSelect
                  v-model="destination"
                  :options="hotelDestinationOptions"
                  label="📍 Kota / Nama Hotel"
                  placeholder="Pilih kota atau nama hotel..."
                  searchable
                  search-placeholder="🔍 Cari kota, area, atau nama hotel..."
                  required
                  class="!mb-0"
                />
              </div>

              <div class="bg-sand border-2 border-border rounded-md px-3.5 py-2 flex flex-col justify-center">
                <FormDatepicker
                  v-model="dateRange"
                  mode="range"
                  label="📅 Check-in – Check-out"
                  placeholder="Pilih tanggal menginap..."
                  class="!mb-0"
                />
              </div>

              <div class="bg-sand border-2 border-border rounded-md px-3.5 py-2 flex flex-col justify-center">
                <FormGuestRoom
                  v-model="guestRoom"
                  label="🛏️ Tamu & Kamar"
                  class="!mb-0"
                />
              </div>

              <AppButton type="submit" variant="primary" size="lg" class="h-full min-h-[68px]">
                🔍 Cari Hotel
              </AppButton>
            </div>

            <div class="mt-4 pt-3.5 border-t-2 border-dashed border-border flex items-center justify-between flex-wrap gap-3 text-xs">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-extrabold text-navy">✨ Kategori Populer:</span>
                <NuxtLink
                  to="/hotels?filter=pool"
                  class="px-3 py-1 rounded-full border-2 border-border bg-sand hover:border-border-bold hover:bg-turquoise-tint font-bold text-navy transition-all"
                >
                  🏊 Private Pool Villa
                </NuxtLink>
                <NuxtLink
                  to="/hotels?filter=breakfast"
                  class="px-3 py-1 rounded-full border-2 border-border bg-sand hover:border-border-bold hover:bg-turquoise-tint font-bold text-navy transition-all"
                >
                  🥐 Gratis Sarapan
                </NuxtLink>
                <NuxtLink
                  to="/hotels?filter=beach"
                  class="px-3 py-1 rounded-full border-2 border-border bg-sand hover:border-border-bold hover:bg-turquoise-tint font-bold text-navy transition-all"
                >
                  🌊 Tepi Pantai
                </NuxtLink>
              </div>
              <NuxtLink to="/hotels" class="text-coral font-extrabold hover:underline">
                Lihat Semua Hotel Pilihan ➔
              </NuxtLink>
            </div>
          </form>
        </div>
      </div>
    </section>

    <!-- Interactive Hotel Rate Heatmap Calendar -->
    <section class="py-10">
      <div class="container mx-auto px-4">
        <AppCard variant="pop" class="!bg-gradient-to-b !from-white !to-sand">
          <div class="flex items-center justify-between flex-wrap gap-4">
            <div>
              <AppBadge variant="turquoise" class="mb-2">
                📊 KALENDER TARIF HOTEL
              </AppBadge>
              <h2 class="font-display font-bold text-2xl sm:text-3xl text-navy">
                Kalender Heatmap Tarif Menginap
              </h2>
              <p class="text-navy-slate text-[0.95rem] mt-1">
                Pilih tanggal check-in dengan tarif hotel terbaik dalam sebulan penuh. Klik tanggal untuk langsung melihat kamar tersedia!
              </p>
            </div>

            <div class="flex items-center gap-3 flex-wrap">
              <select
                v-model="selectedHeatmapCity"
                aria-label="Pilih Kota Heatmap"
                class="bg-white hover:bg-sand-alt text-navy border-2 border-border-bold shadow-pop-sm rounded-full px-4 py-2 text-[0.85rem] font-extrabold cursor-pointer"
              >
                <option value="bali">🏨 Bali (Ubud, Canggu &amp; Uluwatu)</option>
                <option value="sg">🏨 Singapura (Marina Bay &amp; Orchard)</option>
                <option value="tokyo">🏨 Tokyo, Jepang (Shibuya &amp; Shinjuku)</option>
                <option value="bajo">🏨 Labuan Bajo, NTT</option>
              </select>

              <div class="flex items-center gap-2 text-xs font-bold flex-wrap">
                <AppBadge variant="lime">Hijau = Hemat Banget</AppBadge>
                <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-sky-tint text-sky-dark border-[1.5px] border-sky-light">
                  Biru = Normal
                </span>
                <AppBadge variant="coral">Merah = Peak Season</AppBadge>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 mt-5">
            <div
              v-for="dayName in weekDays"
              :key="dayName"
              class="hidden lg:block text-center text-xs font-extrabold text-navy-slate uppercase pb-1.5"
            >
              {{ dayName }}
            </div>

            <button
              v-for="item in currentHeatmapItems"
              :key="item.day"
              type="button"
              class="border-2 rounded-md p-2.5 min-h-[78px] flex flex-col justify-between text-left cursor-pointer transition-all duration-200 ease-bounce hover:border-border-bold hover:-translate-y-0.5 hover:shadow-pop-sm"
              :class="getHeatmapCellClass(item.level)"
              @click="goToHotelDate(item.day)"
            >
              <div class="font-extrabold text-[0.85rem] flex justify-between items-center gap-1 w-full">
                <span>{{ item.day }}</span>
                <span
                  v-if="item.best"
                  class="bg-sky text-white text-[0.62rem] font-extrabold px-1.5 py-0.5 rounded-full"
                >
                  HEMAT 🏆
                </span>
              </div>
              <div>
                <div class="font-mono text-[0.76rem] font-bold text-navy">
                  {{ formatMoney(item.price) }}
                </div>
                <div class="text-[0.68rem] text-navy-slate">
                  /malam
                </div>
              </div>
            </button>
          </div>
        </AppCard>
      </div>
    </section>

    <!-- Trending Hotel Destinations -->
    <section class="py-14">
      <div class="container mx-auto px-4">
        <div class="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <AppBadge variant="sky" pop class="mb-2">
              🏖️ DESTINASI POPULER MINGGU INI
            </AppBadge>
            <h2 class="font-display font-bold text-3xl sm:text-4xl text-navy">
              Penginapan Favorit, Siap Dipesan!
            </h2>
          </div>

          <div class="flex items-center gap-2 flex-wrap">
            <AppButton
              :variant="destFilter === 'all' ? 'primary' : 'outline'"
              size="sm"
              @click="destFilter = 'all'"
            >
              🌟 Semua
            </AppButton>
            <AppButton
              :variant="destFilter === 'domestik' ? 'primary' : 'outline'"
              size="sm"
              @click="destFilter = 'domestik'"
            >
              🇮🇩 Tropis Indonesia
            </AppButton>
            <AppButton
              :variant="destFilter === 'internasional' ? 'primary' : 'outline'"
              size="sm"
              @click="destFilter = 'internasional'"
            >
              🌏 Luar Negeri Hemat
            </AppButton>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <DestinationCard
            v-for="dest in filteredDestinations"
            :key="dest.id"
            :title="dest.title"
            :subtitle="dest.subtitle"
            :emoji="dest.emoji"
            :art-gradient="dest.artGradient"
            :badge-text="dest.badgeText"
            :badge-variant="dest.badgeVariant"
            :rating="dest.rating"
            :deal-summary="dest.dealSummary"
            :savings="dest.savings"
            :price="dest.price"
            :original-price="dest.originalPrice"
            :price-unit="dest.priceUnit"
            :highlights="dest.highlights"
            :cta-text="dest.ctaText"
            :cta-variant="dest.ctaVariant"
            @deal-click="router.push({ path: '/hotels', query: { dest: dest.destQuery } })"
          />
        </div>
      </div>
    </section>

    <!-- Direct Booking Benefits Bento Grid -->
    <section class="py-16 bg-sand-alt border-y-2 border-border">
      <div class="container mx-auto px-4">
        <div class="text-center max-w-[720px] mx-auto mb-11">
          <AppBadge variant="coral" pop class="mb-2.5">
            🚀 KENAPA PESAN DI MADTRAVEL?
          </AppBadge>
          <h2 class="font-display font-bold text-3xl sm:text-4xl text-navy">
            Pengalaman Booking Hotel yang Jujur, Cepat &amp; Nyaman
          </h2>
          <p class="text-navy-slate mt-2">
            Semua harga kamar, fasilitas, dan kebijakan pembatalan kami tampilkan secara transparan tanpa kejutan biaya saat checkout.
          </p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr_1fr] gap-6">
          <!-- Bento 1 -->
          <BentoCard
            tint="ocean"
            badge-text="🛡️ HARGA TRANSPARAN"
            badge-variant="sky"
            title="Harga Jujur Sejak Awal, Tanpa Biaya Tersembunyi"
            description="Aktifkan mode Harga Final (+Pajak) untuk langsung melihat total tarif kamar termasuk pajak dan biaya layanan sebelum memesan."
          >
            <div class="bg-white border-2 border-border-bold rounded-md p-3.5 shadow-pop-sm">
              <div class="flex items-center justify-between text-[0.82rem] mb-2">
                <span class="font-bold text-navy-slate">Tarif kamar / malam</span>
                <span class="font-mono font-bold text-navy">{{ formatMoney(1950000) }}</span>
              </div>
              <div class="flex items-center justify-between text-[0.82rem] pb-2 border-b border-dashed border-border">
                <span class="font-bold text-navy-slate">Pajak &amp; layanan (21%)</span>
                <span class="font-mono font-bold text-navy">{{ formatMoney(409500) }}</span>
              </div>
              <div class="flex items-center justify-between text-[0.88rem] pt-2 mb-3">
                <span class="font-extrabold text-lime-dark">Total Transparan</span>
                <span class="font-mono font-black text-lime-dark">{{ formatMoney(2359500) }}</span>
              </div>
              <AppButton to="/hotels" variant="turquoise" size="sm" block>
                Jelajahi Semua Hotel ➔
              </AppButton>
            </div>
          </BentoCard>

          <!-- Bento 2 -->
          <BentoCard
            tint="coral"
            title="Booking Langsung Terkonfirmasi dalam Hitungan Detik"
            description="Ketersediaan kamar tersinkronisasi real-time. Pilih tipe kamar favoritmu dan dapatkan kepastian menginap tanpa antre konfirmasi."
          >
            <template #badge>
              <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-white text-navy border-2 border-border-bold shadow-pop-sm">
                ⚡ KONFIRMASI INSTAN
              </span>
            </template>

            <div>
              <div class="bg-white border-2 border-border-bold rounded-md p-3 mb-3.5 text-[0.82rem]">
                <div class="font-extrabold text-navy">🏨 Resort &amp; Pool Villa Terkurasi</div>
                <div class="text-navy-slate">
                  Pilihan akomodasi unggulan dengan rating tinggi dan ulasan tamu terverifikasi.
                </div>
              </div>
              <AppButton to="/hotels?filter=pool" variant="primary" size="sm" block>
                Lihat Private Pool Villa ➔
              </AppButton>
            </div>
          </BentoCard>

          <!-- Bento 3 -->
          <BentoCard
            tint="sky"
            title="Pilihan Kamar Lengkap &amp; Opsi Pembatalan Gratis"
            description="Sesuaikan rencana liburan tanpa khawatir. Banyak properti menawarkan pembatalan fleksibel serta bonus sarapan pagi."
          >
            <template #badge>
              <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-navy text-white border-2 border-border-bold shadow-pop-sm">
                🔄 FLEKSIBEL &amp; TERKURASI
              </span>
            </template>

            <div>
              <div class="flex items-center justify-between bg-white border-2 border-border-bold rounded-md p-3 mb-3.5 text-[0.82rem]">
                <span>🌊 Properti Tepi Pantai</span>
                <span class="font-extrabold text-lime-dark">Free Cancel Tersedia</span>
              </div>
              <AppButton to="/hotels?filter=beach" variant="sky" size="sm" block>
                Cari Hotel Tepi Pantai ➔
              </AppButton>
            </div>
          </BentoCard>
        </div>
      </div>
    </section>
  </div>
</template>
