<script setup lang="ts">
definePageMeta({
  middleware: 'flights-guard'
})

const { formatMoney } = useCurrency()
const { showToast } = useToast()

useHead({
  title: 'Cari Tiket Pesawat — MadTravel'
})

// Compact Search Form State
const origin = ref('CGK')
const destination = ref('DPS')
const departureDate = ref('2026-12-18')

const airportOptions = [
  { value: 'CGK', label: '🏙️ Jakarta (CGK) - Soekarno-Hatta' },
  { value: 'DPS', label: '🏝️ Denpasar, Bali (DPS) - Ngurah Rai' },
  { value: 'SUB', label: '🦈 Surabaya (SUB) - Juanda' },
  { value: 'YIA', label: '🏛️ Yogyakarta (YIA) - Kulon Progo' },
  { value: 'LBJ', label: '⛵ Labuan Bajo (LBJ) - Komodo' },
  { value: 'SIN', label: '🦁 Singapura (SIN) - Changi' },
  { value: 'KUL', label: '🏢 Kuala Lumpur (KUL) - KLIA' },
  { value: 'NRT', label: '🗼 Tokyo (NRT) - Narita' }
]

// Filter State
const selectedStops = ref<string[]>(['direct', '1stop'])
const maxPrice = ref(2500000)
const selectedAirlines = ref<string[]>(['AirAsia', 'Citilink', 'Pelita', 'Garuda', 'Batik'])
const activeDateIdx = ref(3)
const currentSort = ref<'cheapest' | 'fastest'>('cheapest')

const dateStrip = [
  { label: 'Sel, 15 Des', date: '2026-12-15', price: 920000 },
  { label: 'Rab, 16 Des', date: '2026-12-16', price: 840000 },
  { label: 'Kam, 17 Des', date: '2026-12-17', price: 865000 },
  { label: 'Jum, 18 Des 🔥', date: '2026-12-18', price: 790000, hot: true },
  { label: 'Sab, 19 Des', date: '2026-12-19', price: 1150000 },
  { label: 'Min, 20 Des', date: '2026-12-20', price: 1080000 },
  { label: 'Sen, 21 Des', date: '2026-12-21', price: 890000 }
]

interface RawFlight {
  id: string
  airline: string
  airlineFull: string
  flightCode: string
  badgeColor: string
  logoText: string
  depTime: string
  arrTime: string
  durationMin: number
  durationText: string
  stopType: 'direct' | '1stop'
  stopText: string
  baggageIncluded: string
  score: number
  tag: string
  basePrice: number
  perk: string
}

const flightsCatalog: RawFlight[] = [
  {
    id: 'fl-1',
    airline: 'AirAsia',
    airlineFull: 'Indonesia AirAsia',
    flightCode: 'QZ-7520 • Airbus A320',
    badgeColor: '#FF385C',
    logoText: 'QZ',
    depTime: '07:15',
    arrTime: '10:05',
    durationMin: 110,
    durationText: '1j 50m',
    stopType: 'direct',
    stopText: 'Langsung',
    baggageIncluded: 'Kabin 7kg',
    score: 96,
    tag: '🔥 TERMURAH HARI INI',
    basePrice: 790000,
    perk: 'Konfirmasi e-Tiket instan'
  },
  {
    id: 'fl-2',
    airline: 'Citilink',
    airlineFull: 'Citilink Indonesia',
    flightCode: 'QG-684 • Airbus A320neo',
    badgeColor: '#10B981',
    logoText: 'QG',
    depTime: '09:30',
    arrTime: '12:20',
    durationMin: 110,
    durationText: '1j 50m',
    stopType: 'direct',
    stopText: 'Langsung',
    baggageIncluded: 'Kabin 7kg + Bagasi 15kg',
    score: 99,
    tag: '🏆 BEST VALUE (TERMASUK BAGASI)',
    basePrice: 890000,
    perk: 'Termasuk bagasi 15kg & refundable'
  },
  {
    id: 'fl-3',
    airline: 'Pelita',
    airlineFull: 'Pelita Air Service',
    flightCode: 'IP-102 • Airbus A320',
    badgeColor: '#0284C7',
    logoText: 'IP',
    depTime: '13:10',
    arrTime: '15:55',
    durationMin: 105,
    durationText: '1j 45m',
    stopType: 'direct',
    stopText: 'Langsung',
    baggageIncluded: 'Kabin 7kg + Bagasi 20kg + Snack',
    score: 95,
    tag: '🥐 GRATIS ROTI & BAGASI 20KG',
    basePrice: 965000,
    perk: 'Termasuk bagasi 20kg & snack hangat'
  },
  {
    id: 'fl-4',
    airline: 'Batik',
    airlineFull: 'Batik Air',
    flightCode: 'ID-6506 • Boeing 737-800',
    badgeColor: '#7C3AED',
    logoText: 'ID',
    depTime: '16:40',
    arrTime: '20:55',
    durationMin: 195,
    durationText: '3j 15m',
    stopType: '1stop',
    stopText: '1x Transit (SUB)',
    baggageIncluded: 'Kabin 7kg + Bagasi 20kg + Layar Hiburan',
    score: 84,
    tag: '🎬 IN-FLIGHT ENTERTAINMENT',
    basePrice: 1120000,
    perk: 'Termasuk bagasi 20kg & hiburan'
  },
  {
    id: 'fl-5',
    airline: 'Garuda',
    airlineFull: 'Garuda Indonesia',
    flightCode: 'GA-408 • Boeing 777-300ER',
    badgeColor: '#0F2942',
    logoText: 'GA',
    depTime: '11:00',
    arrTime: '13:50',
    durationMin: 110,
    durationText: '1j 50m',
    stopType: 'direct',
    stopText: 'Langsung',
    baggageIncluded: 'Kabin 7kg + Bagasi 30kg + Makanan Lengkap',
    score: 98,
    tag: '👑 PESAWAT WIDE-BODY B777 • 5-STAR',
    basePrice: 1480000,
    perk: 'Termasuk bagasi 30kg & makanan lengkap'
  }
]

const filteredFlights = computed(() => {
  const list = flightsCatalog.filter((fl) => {
    return (
      fl.basePrice <= maxPrice.value &&
      selectedStops.value.includes(fl.stopType) &&
      selectedAirlines.value.includes(fl.airline)
    )
  })

  if (currentSort.value === 'fastest') {
    return [...list].sort((a, b) => a.durationMin - b.durationMin)
  }
  return [...list].sort((a, b) => a.basePrice - b.basePrice)
})

function handleSwapRoute() {
  const temp = origin.value
  origin.value = destination.value
  destination.value = temp
  showToast('Rute Ditukar!', `${origin.value} ➔ ${destination.value}`, 'sky')
}

function resetFilters() {
  selectedStops.value = ['direct', '1stop']
  maxPrice.value = 2500000
  selectedAirlines.value = ['AirAsia', 'Citilink', 'Pelita', 'Garuda', 'Batik']
  showToast('Filter Direset', 'Menampilkan semua penerbangan yang tersedia.', 'turquoise')
}

function selectDatePill(idx: number, pill: { label: string; date: string }) {
  activeDateIdx.value = idx
  departureDate.value = pill.date
  showToast('Tanggal Dipilih', `Menampilkan harga untuk ${pill.label.replace(' 🔥', '')} 2026`, 'turquoise')
}
</script>

<template>
  <main class="container mx-auto px-4 pt-7 pb-16">
    <!-- Compact Modify Search Header -->
    <div class="bg-white border-[3px] border-border-bold rounded-xl shadow-[8px_8px_0px_#0F2942] px-5 py-4">
      <form @submit.prevent="showToast('Memperbarui Harga...', 'Tarif penerbangan terbaru berhasil disinkronkan!', 'turquoise')">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.25fr_auto_1.25fr_1.2fr_auto] gap-3 items-stretch">
          <div class="bg-sand border-2 border-border rounded-md px-3.5 py-2 flex flex-col justify-center">
            <FormSelect
              v-model="origin"
              :options="airportOptions"
              label="🛫 Dari"
              placeholder="Pilih bandara asal..."
              searchable
              search-placeholder="🔍 Cari kota atau kode bandara..."
              class="!mb-0"
            />
          </div>

          <div class="flex items-center justify-center">
            <SwapRouteButton @swap="handleSwapRoute" />
          </div>

          <div class="bg-sand border-2 border-border rounded-md px-3.5 py-2 flex flex-col justify-center">
            <FormSelect
              v-model="destination"
              :options="airportOptions"
              label="🛬 Tujuan"
              placeholder="Pilih bandara tujuan..."
              searchable
              search-placeholder="🔍 Cari kota atau kode bandara..."
              class="!mb-0"
            />
          </div>

          <div class="bg-sand border-2 border-border rounded-md px-3.5 py-2 flex flex-col justify-center">
            <FormDatepicker
              v-model="departureDate"
              mode="single"
              label="📅 Tanggal Keberangkatan"
              class="!mb-0"
            />
          </div>

          <AppButton type="submit" variant="primary" class="h-full min-h-[62px]">
            🔄 Update Harga
          </AppButton>
        </div>
      </form>
    </div>

    <!-- Main Split Layout: Filter Sidebar + Flight Results -->
    <div class="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6 items-start mt-6">
      <!-- Left Filter Sidebar -->
      <aside class="bg-white border-2 border-border-bold rounded-lg shadow-pop p-5 lg:sticky lg:top-24">
        <!-- Filter: Transit -->
        <div class="pb-4 border-b border-dashed border-border">
          <div class="font-extrabold text-sm text-navy mb-3 flex justify-between items-center">
            <span>🛑 Jumlah Transit</span>
            <button
              type="button"
              class="text-xs font-bold text-navy-slate hover:text-coral cursor-pointer"
              @click="resetFilters"
            >
              Reset
            </button>
          </div>
          <div class="flex items-center justify-between py-1.5 text-[0.86rem]">
            <FormCheckbox v-model="selectedStops" value="direct" label="Langsung (Non-stop)" class="!font-normal !text-[0.86rem]" />
            <AppBadge variant="lime" class="!text-[0.68rem] !px-2 !py-0.5">Mulai 790rb</AppBadge>
          </div>
          <div class="flex items-center justify-between py-1.5 text-[0.86rem]">
            <FormCheckbox v-model="selectedStops" value="1stop" label="1x Transit" class="!font-normal !text-[0.86rem]" />
            <span class="text-xs text-navy-muted">Mulai 940rb</span>
          </div>
        </div>

        <!-- Filter: Max Price Range -->
        <div class="py-4 border-b border-dashed border-border">
          <RangeSlider
            v-model="maxPrice"
            label="💰 Batas Harga Maksimal"
            :min="800000"
            :max="2500000"
            :step="50000"
            accent-color="coral"
            :format-value="formatMoney"
            min-label="Rp 800rb"
            max-label="Rp 2,5 Juta"
          />
        </div>

        <!-- Filter: Airlines -->
        <div class="pt-4">
          <div class="font-extrabold text-sm text-navy mb-3">
            ✈️ Maskapai Penerbangan
          </div>
          <div
            v-for="item in [
              { val: 'AirAsia', label: 'Indonesia AirAsia', price: 'Rp 790rb' },
              { val: 'Citilink', label: 'Citilink Indonesia', price: 'Rp 890rb' },
              { val: 'Pelita', label: 'Pelita Air', price: 'Rp 965rb' },
              { val: 'Garuda', label: 'Garuda Indonesia', price: 'Rp 1,48 Jt' },
              { val: 'Batik', label: 'Batik Air', price: 'Rp 1,12 Jt' }
            ]"
            :key="item.val"
            class="flex items-center justify-between py-1.5 text-[0.86rem]"
          >
            <FormCheckbox v-model="selectedAirlines" :value="item.val" :label="item.label" class="!font-normal !text-[0.86rem]" />
            <span class="text-xs text-navy-slate font-mono">{{ item.price }}</span>
          </div>
        </div>
      </aside>

      <!-- Right Main Results Column -->
      <section>
        <!-- 7-Day Cheapest Date Ribbon -->
        <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 mb-4">
          <button
            v-for="(pill, idx) in dateStrip"
            :key="pill.label"
            type="button"
            class="border-2 rounded-md px-2 py-2.5 text-center cursor-pointer transition-all duration-200 ease-bounce"
            :class="activeDateIdx === idx
              ? 'bg-sky text-white border-border-bold shadow-pop-sm'
              : 'bg-white border-border hover:border-border-bold hover:-translate-y-0.5'"
            @click="selectDatePill(idx, pill)"
          >
            <div
              class="text-[0.74rem]"
              :class="activeDateIdx === idx ? 'font-extrabold text-white' : 'text-navy-slate'"
            >
              {{ pill.label }}
            </div>
            <div
              class="font-mono font-extrabold text-[0.85rem] mt-0.5"
              :class="activeDateIdx === idx ? 'text-white' : pill.hot ? 'text-lime-dark' : 'text-navy'"
            >
              {{ formatMoney(pill.price) }}
            </div>
          </button>
        </div>

        <!-- Sort Cards (Termurah / Tercepat) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
          <button
            type="button"
            class="border-2 rounded-md px-4 py-3 text-left cursor-pointer transition-all duration-200"
            :class="currentSort === 'cheapest'
              ? 'bg-turquoise-tint border-border-bold shadow-pop-sm'
              : 'bg-white border-border hover:border-border-bold'"
            @click="currentSort = 'cheapest'"
          >
            <div class="flex justify-between items-center">
              <span class="font-extrabold text-[0.9rem] text-navy">💸 Paling Murah</span>
              <span class="font-mono font-extrabold text-lime-dark text-[0.85rem]">{{ formatMoney(790000) }}</span>
            </div>
            <div class="text-xs text-navy-slate mt-1">
              Tarif terbaik tersedia
            </div>
          </button>

          <button
            type="button"
            class="border-2 rounded-md px-4 py-3 text-left cursor-pointer transition-all duration-200"
            :class="currentSort === 'fastest'
              ? 'bg-turquoise-tint border-border-bold shadow-pop-sm'
              : 'bg-white border-border hover:border-border-bold'"
            @click="currentSort = 'fastest'"
          >
            <div class="flex justify-between items-center">
              <span class="font-extrabold text-[0.9rem] text-navy">⚡ Paling Cepat</span>
              <span class="font-bold text-xs text-navy">1j 45m</span>
            </div>
            <div class="text-xs text-navy-slate mt-1">
              Penerbangan langsung tepat waktu
            </div>
          </button>
        </div>

        <!-- Empty State -->
        <AppCard v-if="filteredFlights.length === 0" variant="pop" class="text-center py-12 px-6">
          <div class="text-5xl">🏖️</div>
          <h3 class="font-display font-bold text-xl text-navy my-2.5">
            Tidak Ada Penerbangan yang Sesuai Filter
          </h3>
          <p class="text-navy-slate mb-4">
            Coba naikkan batas harga maksimal atau aktifkan kembali semua maskapai.
          </p>
          <AppButton variant="primary" size="sm" @click="resetFilters">
            Reset Semua Filter
          </AppButton>
        </AppCard>

        <!-- Dynamic Flight Cards -->
        <FlightCard
          v-for="fl in filteredFlights"
          :key="fl.id"
          :tag="fl.tag"
          :perk-text="fl.perk"
          :airline="fl.airlineFull"
          :flight-code="fl.flightCode"
          :baggage="fl.baggageIncluded"
          :logo-text="fl.logoText"
          :logo-bg="fl.badgeColor"
          :dep-time="fl.depTime"
          :dep-airport="origin"
          :arr-time="fl.arrTime"
          :arr-airport="destination"
          :duration="fl.durationText"
          :stop-text="fl.stopText"
          :is-direct="fl.stopType === 'direct'"
          :price="formatMoney(fl.basePrice)"
          price-note="/orang • Sudah termasuk pajak"
          @select-deal="showToast('Penerbangan Dipilih', `${fl.airlineFull} — ${formatMoney(fl.basePrice)}/orang`, 'lime')"
        />
      </section>
    </div>
  </main>
</template>
