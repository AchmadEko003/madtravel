<script setup lang="ts">
import type { DateRange } from '~/components/FormDatepicker.vue'
import type { GuestRoomValue } from '~/components/FormGuestRoom.vue'

const route = useRoute()
const router = useRouter()
const { formatMoney } = useCurrency()
const { showToast } = useToast()
const { hotels: hotelsCatalog } = useHotelsCatalog()
const {
  hotelDestinationOptions,
  resolveDestinationOption,
  parseDateRangeQuery,
  parseGuestRoomQuery
} = useHotelSearch()

useHead({
  title: 'Cari & Pesan Hotel & Villa — MadTravel'
})

// Query Param Initializers
const initialDest = resolveDestinationOption(typeof route.query.dest === 'string' ? route.query.dest : undefined)
const initialDateRange = parseDateRangeQuery(
  typeof route.query.checkIn === 'string' ? route.query.checkIn : undefined,
  typeof route.query.checkOut === 'string' ? route.query.checkOut : undefined
)
const initialGuestRoom = parseGuestRoomQuery(
  typeof route.query.adults === 'string' ? route.query.adults : undefined,
  typeof route.query.children === 'string' ? route.query.children : undefined,
  typeof route.query.rooms === 'string' ? route.query.rooms : undefined
)
const initialTax: 'base' | 'net' = route.query.tax === 'base' ? 'base' : 'net'
const validFilters = ['all', 'pool', 'breakfast', 'beach'] as const
type FilterType = typeof validFilters[number]
const initialFilter: FilterType = validFilters.includes(route.query.filter as FilterType)
  ? (route.query.filter as FilterType)
  : 'all'

// Search Bar State
const destination = ref(initialDest)
const dateRange = ref<DateRange>(initialDateRange)
const guestRoom = ref<GuestRoomValue>(initialGuestRoom)
const taxMode = ref<'base' | 'net'>(initialTax)

const taxModeOptions = [
  { value: 'base', label: 'Harga Dasar / Malam' },
  { value: 'net', label: 'Harga Final (+Pajak 21%)' }
]

// Filter, Sort & View Mode State
const activeFilter = ref<FilterType>(initialFilter)
const sortBy = ref<'recommended' | 'price_asc' | 'price_desc' | 'rating_desc'>('recommended')
const viewMode = ref<'grid' | 'list'>(route.query.view === 'list' ? 'list' : 'grid')

function calcPrice(basePrice: number) {
  return taxMode.value === 'net' ? Math.round(basePrice * 1.21) : basePrice
}

const displayedHotels = computed(() => {
  const filtered = activeFilter.value === 'all'
    ? hotelsCatalog
    : hotelsCatalog.filter(h => h.tags.includes(activeFilter.value as 'pool' | 'breakfast' | 'beach'))

  const list = [...filtered]
  if (sortBy.value === 'price_asc') {
    list.sort((a, b) => a.basePrice - b.basePrice)
  } else if (sortBy.value === 'price_desc') {
    list.sort((a, b) => b.basePrice - a.basePrice)
  } else if (sortBy.value === 'rating_desc') {
    list.sort((a, b) => Number(b.rating) - Number(a.rating))
  }
  return list
})

function buildDetailQuery() {
  return {
    checkIn: dateRange.value.start,
    checkOut: dateRange.value.end,
    adults: String(guestRoom.value.adults),
    children: String(guestRoom.value.children),
    rooms: String(guestRoom.value.rooms),
    tax: taxMode.value
  }
}

function goToHotelDetail(hotelId: string) {
  router.push({
    path: `/hotels/${hotelId}`,
    query: buildDetailQuery()
  })
}

function resetFilters() {
  activeFilter.value = 'all'
  sortBy.value = 'recommended'
}
</script>

<template>
  <main class="container mx-auto px-4 pt-6 pb-16">
    <!-- Hotel Search Bar -->
    <div class="bg-white border-[3px] border-border-bold rounded-xl shadow-[8px_8px_0px_#0F2942] px-5 py-4 relative z-20">
      <form @submit.prevent="showToast('Memperbarui Ketersediaan...', 'Tarif kamar terbaru dan ketersediaan real-time telah diperbarui!', 'turquoise')">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.4fr_1.35fr_1.05fr_1fr_auto] gap-3 items-stretch">
          <div class="bg-sand border-2 border-border rounded-md px-3.5 py-2 flex flex-col justify-center">
            <FormSelect
              v-model="destination"
              :options="hotelDestinationOptions"
              label="📍 Kota / Nama Hotel"
              placeholder="Pilih kota atau nama hotel..."
              searchable
              search-placeholder="🔍 Cari kota, area, atau nama hotel..."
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

          <div class="bg-sand border-2 border-border rounded-md px-3.5 py-2 flex flex-col justify-center">
            <FormSelect
              v-model="taxMode"
              :options="taxModeOptions"
              label="🧾 Mode Harga"
              class="!mb-0"
              @change="showToast('Mode Pajak Diubah', 'Seluruh tarif hotel telah disesuaikan.', 'sky')"
            />
          </div>

          <AppButton type="submit" variant="primary" class="h-full min-h-[62px]">
            🔍 Cari Hotel
          </AppButton>
        </div>
      </form>
    </div>

    <!-- Filter, Sort & Grid/List Toolbar -->
    <div class="mt-5 px-4 py-3.5 bg-white border-2 border-border-bold rounded-xl shadow-pop-sm flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
      <!-- Quick Filter Chips -->
      <div class="flex items-center gap-2 flex-wrap">
        <span class="font-extrabold text-[0.85rem] text-navy mr-1">⚡ Filter:</span>
        <button
          v-for="chip in [
            { id: 'all', label: `🌟 Semua (${hotelsCatalog.length})` },
            { id: 'pool', label: '🏊 Private Pool' },
            { id: 'breakfast', label: '🥐 Gratis Sarapan' },
            { id: 'beach', label: '🌊 Tepi Pantai' }
          ]"
          :key="chip.id"
          type="button"
          class="px-3.5 py-1.5 rounded-full border-2 font-bold text-[0.82rem] cursor-pointer transition-all duration-200 ease-bounce"
          :class="activeFilter === chip.id
            ? 'bg-sky text-white border-border-bold shadow-pop-sm'
            : 'bg-sand border-border text-navy hover:border-border-bold'"
          @click="activeFilter = chip.id as FilterType"
        >
          {{ chip.label }}
        </button>
      </div>

      <!-- Sort + View Mode Switcher -->
      <div class="flex items-center gap-3 flex-wrap justify-between sm:justify-end">
        <div class="flex items-center gap-2">
          <label for="hotel-sort-select" class="text-xs font-extrabold text-navy-slate whitespace-nowrap">
            Urutkan:
          </label>
          <select
            id="hotel-sort-select"
            v-model="sortBy"
            class="border-2 border-border-bold bg-sand rounded-full px-3.5 py-1.5 text-xs font-extrabold text-navy cursor-pointer focus:outline-none focus:bg-white shadow-pop-sm"
          >
            <option value="recommended">Rekomendasi</option>
            <option value="price_asc">Harga Termurah</option>
            <option value="price_desc">Harga Tertinggi</option>
            <option value="rating_desc">Rating Tertinggi</option>
          </select>
        </div>

        <!-- Grid / List Toggle -->
        <div
          class="inline-flex items-center bg-sand border-2 border-border-bold rounded-full p-1 shadow-pop-sm"
          role="group"
          aria-label="Pilih tampilan daftar hotel"
        >
          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold transition-all cursor-pointer"
            :class="viewMode === 'grid'
              ? 'bg-sky text-white border-[1.5px] border-border-bold'
              : 'text-navy-slate hover:text-navy border-[1.5px] border-transparent'"
            aria-label="Tampilan Grid"
            :aria-pressed="viewMode === 'grid'"
            @click="viewMode = 'grid'"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
            <span>Grid</span>
          </button>

          <button
            type="button"
            class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold transition-all cursor-pointer"
            :class="viewMode === 'list'
              ? 'bg-sky text-white border-[1.5px] border-border-bold'
              : 'text-navy-slate hover:text-navy border-[1.5px] border-transparent'"
            aria-label="Tampilan List"
            :aria-pressed="viewMode === 'list'"
            @click="viewMode = 'list'"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
            <span>List</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Results Meta Bar -->
    <div class="flex items-center justify-between flex-wrap gap-2 mt-5 mb-4 px-1">
      <div class="text-sm font-bold text-navy">
        Menampilkan <span class="text-coral font-extrabold">{{ displayedHotels.length }}</span> properti pilihan
        <span class="text-navy-slate font-semibold">• {{ destination }}</span>
      </div>
      <div class="flex items-center gap-3">
        <span class="text-xs font-semibold text-navy-muted">
          {{ taxMode === 'net' ? '🧾 Menampilkan harga final (+pajak 21%)' : '🧾 Menampilkan harga dasar (belum pajak)' }}
        </span>
        <button
          v-if="activeFilter !== 'all'"
          type="button"
          class="text-xs font-extrabold text-coral hover:underline cursor-pointer"
          @click="resetFilters"
        >
          Reset Filter
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <AppCard v-if="displayedHotels.length === 0" variant="pop" class="text-center py-12 px-6">
      <div class="text-5xl mb-2">🏝️</div>
      <h2 class="font-display font-bold text-xl text-navy mb-2">
        Tidak Ada Hotel yang Sesuai Filter
      </h2>
      <p class="text-navy-slate text-sm mb-4">
        Coba ubah kategori filter untuk melihat pilihan properti lainnya.
      </p>
      <AppButton variant="primary" size="sm" @click="resetFilters">
        Reset Filter
      </AppButton>
    </AppCard>

    <!-- Full-Width Hotel Results (Grid or List) -->
    <section
      v-else
      :class="viewMode === 'grid'
        ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
        : 'flex flex-col gap-5'"
    >
      <HotelCard
        v-for="hotel in displayedHotels"
        :id="`hotel-card-${hotel.id}`"
        :key="hotel.id"
        :layout="viewMode"
        :name="hotel.name"
        :area="hotel.area"
        :category="hotel.category"
        :image="hotel.image"
        :gallery="hotel.gallery.map(g => g.src)"
        :gradient="hotel.gradient"
        :rating="hotel.rating"
        :stars="hotel.stars"
        :reviews="hotel.reviews"
        :price="calcPrice(hotel.basePrice)"
        :original-price="hotel.originalBasePrice ? calcPrice(hotel.originalBasePrice) : undefined"
        :room-highlight="hotel.roomHighlight"
        :cancellation-policy="hotel.cancellationPolicy"
        :rooms-count="hotel.rooms.length"
        :perks="hotel.perks"
        :tax-included="taxMode === 'net'"
        @open-detail="goToHotelDetail(hotel.id)"
      />
    </section>
  </main>
</template>
