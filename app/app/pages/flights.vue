<script setup lang="ts">
const { formatMoney } = useCurrency()
const { showToast } = useToast()

useHead({
  title: 'Bandingkan Tiket Pesawat (Jakarta ➔ Bali) — MadTravel Metasearch'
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
const selectedOtas = ref<string[]>(['Tiket.com', 'Traveloka', 'Trip.com', 'Agoda Flights', 'Direct'])
const activeDateIdx = ref(3)
const currentSort = ref<'best' | 'cheapest' | 'fastest'>('best')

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
  otas: {
    name: string
    ota: string
    basePrice: number
    perk: string
    cheapest?: boolean
  }[]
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
    otas: [
      { name: 'Tiket.com', ota: 'tiket', basePrice: 790000, perk: 'Gratis Kupon TixPoint + Instan e-Tiket', cheapest: true },
      { name: 'AirAsia MOVE', ota: 'direct', basePrice: 815000, perk: 'Harga Resmi Maskapai • Bisa Pilih Kursi' },
      { name: 'Traveloka', ota: 'traveloka', basePrice: 845000, perk: 'Bisa PayLater & Cicilan 0%' },
      { name: 'Trip.com', ota: 'trip', basePrice: 880000, perk: 'Termasuk Asuransi Keterlambatan' },
      { name: 'Agoda Flights', ota: 'agoda', basePrice: 910000, perk: 'Diskon Bundling Hotel Bali 15%' }
    ]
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
    otas: [
      { name: 'Traveloka', ota: 'traveloka', basePrice: 890000, perk: 'Termasuk Bagasi 15kg + Promo Kartu Kredit', cheapest: true },
      { name: 'Tiket.com', ota: 'tiket', basePrice: 925000, perk: 'Termasuk Bagasi 15kg • Refundable' },
      { name: 'Trip.com', ota: 'trip', basePrice: 950000, perk: 'Termasuk Bagasi 15kg' },
      { name: 'Citilink Web', ota: 'direct', basePrice: 980000, perk: 'Gratis LinkMiles 250 Poin' }
    ]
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
    otas: [
      { name: 'Tiket.com', ota: 'tiket', basePrice: 965000, perk: 'Termasuk Bagasi 20kg + Snack Hangat', cheapest: true },
      { name: 'Traveloka', ota: 'traveloka', basePrice: 990000, perk: 'Termasuk Bagasi 20kg + Reschedule Mudah' },
      { name: 'Pelita Direct', ota: 'direct', basePrice: 1020000, perk: 'Bebas Pilih Kursi Baris Depan' }
    ]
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
    otas: [
      { name: 'Trip.com', ota: 'trip', basePrice: 1120000, perk: 'Harga Promo Flash Sale Sore', cheapest: true },
      { name: 'Traveloka', ota: 'traveloka', basePrice: 1185000, perk: 'Termasuk Bagasi 20kg' },
      { name: 'Agoda Flights', ota: 'agoda', basePrice: 1230000, perk: 'Cashback AgodaCash Rp 50rb' }
    ]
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
    otas: [
      { name: 'Traveloka', ota: 'traveloka', basePrice: 1480000, perk: 'Hemat Rp 290rb dari Harga Normal!', cheapest: true },
      { name: 'Garuda Direct', ota: 'direct', basePrice: 1560000, perk: '+800 GarudaMiles • Bebas Pilih Kursi' },
      { name: 'Tiket.com', ota: 'tiket', basePrice: 1595000, perk: 'Gratis Akses Lounge Bandara CGK' },
      { name: 'Trip.com', ota: 'trip', basePrice: 1770000, perk: 'Full Refundable Ticket' }
    ]
  }
]

const filteredFlights = computed(() => {
  const list = flightsCatalog.filter((fl) => {
    const lowest = fl.otas[0]?.basePrice || 0
    return (
      lowest <= maxPrice.value &&
      selectedStops.value.includes(fl.stopType) &&
      selectedAirlines.value.includes(fl.airline)
    )
  })

  if (currentSort.value === 'cheapest') {
    return [...list].sort((a, b) => (a.otas[0]?.basePrice || 0) - (b.otas[0]?.basePrice || 0))
  }
  if (currentSort.value === 'fastest') {
    return [...list].sort((a, b) => a.durationMin - b.durationMin)
  }
  return [...list].sort((a, b) => b.score - a.score)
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
      <form @submit.prevent="showToast('Memperbarui Metasearch...', 'Harga terbaru dari 14 OTA berhasil disinkronkan!', 'turquoise')">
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
        <!-- AI Buy or Wait Predictor Card -->
        <div class="bg-turquoise-tint border-2 border-border-bold rounded-md p-3.5 mb-4 shadow-pop-sm">
          <div class="flex items-center justify-between mb-1.5">
            <AppBadge variant="sky" class="!text-[0.7rem]">🤖 AI FARE PREDICTOR</AppBadge>
            <span class="font-extrabold text-xs text-turquoise-dark">95% Yakin</span>
          </div>
          <div class="font-extrabold text-[0.95rem] text-navy mb-1">
            🔥 Beli Sekarang!
          </div>
          <p class="text-xs text-navy-slate mb-2.5 leading-relaxed">
            Harga saat ini <strong>{{ formatMoney(180000) }} lebih murah</strong> dibanding rata-rata bulan Desember. Diprediksi naik dalam 14 jam.
          </p>
          <AppButton
            variant="turquoise"
            size="sm"
            block
            @click="showToast('WhatsApp Alert Aktif!', 'Kami akan memberi tahu Anda jika harga rute CGK-DPS berubah.', 'lime')"
          >
            🔔 Pantau Rute Ini via WA
          </AppButton>
        </div>

        <!-- Filter: Transit -->
        <div class="py-4 border-b border-dashed border-border">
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
        <div class="py-4 border-b border-dashed border-border">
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

        <!-- Filter: Situs OTA -->
        <div class="pt-4">
          <div class="font-extrabold text-sm text-navy mb-3">
            🏪 Situs Booking (OTA)
          </div>
          <div class="flex items-center justify-between py-1.5 text-[0.86rem]">
            <FormCheckbox v-model="selectedOtas" value="Tiket.com" label="Tiket.com" class="!font-normal !text-[0.86rem]" />
            <AppBadge variant="lime" class="!text-[0.68rem] !px-2 !py-0.5">3 Termurah</AppBadge>
          </div>
          <div class="flex items-center justify-between py-1.5 text-[0.86rem]">
            <FormCheckbox v-model="selectedOtas" value="Traveloka" label="Traveloka" class="!font-normal !text-[0.86rem]" />
            <AppBadge variant="turquoise" class="!text-[0.68rem] !px-2 !py-0.5">Kupon Kartu</AppBadge>
          </div>
          <div class="flex items-center justify-between py-1.5 text-[0.86rem]">
            <FormCheckbox v-model="selectedOtas" value="Trip.com" label="Trip.com" class="!font-normal !text-[0.86rem]" />
          </div>
          <div class="flex items-center justify-between py-1.5 text-[0.86rem]">
            <FormCheckbox v-model="selectedOtas" value="Agoda Flights" label="Agoda Flights" class="!font-normal !text-[0.86rem]" />
          </div>
          <div class="flex items-center justify-between py-1.5 text-[0.86rem]">
            <FormCheckbox v-model="selectedOtas" value="Direct" label="Website Resmi Maskapai" class="!font-normal !text-[0.86rem]" />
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

        <!-- Sort Cards (Termurah / Terbaik / Tercepat) -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
          <button
            type="button"
            class="border-2 rounded-md px-4 py-3 text-left cursor-pointer transition-all duration-200"
            :class="currentSort === 'best'
              ? 'bg-turquoise-tint border-border-bold shadow-pop-sm'
              : 'bg-white border-border hover:border-border-bold'"
            @click="currentSort = 'best'"
          >
            <div class="flex justify-between items-center">
              <span class="font-extrabold text-[0.9rem] text-navy">🏆 Rekomendasi Terbaik</span>
              <AppBadge variant="turquoise" class="!text-[0.68rem] !px-2 !py-0.5">AI Pick</AppBadge>
            </div>
            <div class="text-xs text-navy-slate mt-1">
              Skor waktu &amp; harga paling optimal
            </div>
          </button>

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
              Diadu dari 14 situs OTA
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
          v-for="(fl, idx) in filteredFlights"
          :key="fl.id"
          :default-open="idx === 0"
          :tag="fl.tag"
          :savings-text="`💡 Hemat ${formatMoney((fl.otas[fl.otas.length - 1]?.basePrice || 0) - (fl.otas[0]?.basePrice || 0))} dengan pilih ${fl.otas[0]?.name} dibanding OTA termahal`"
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
          :best-ota="fl.otas[0]?.ota || 'tiket'"
          :best-ota-name="fl.otas[0]?.name || 'Tiket.com'"
          :price="formatMoney(fl.otas[0]?.basePrice || 0)"
          price-note="/orang • Sudah termasuk pajak"
          :otas="fl.otas.map(o => ({
            name: o.name,
            ota: o.ota,
            price: formatMoney(o.basePrice),
            perks: o.perk,
            isLowest: o.cheapest
          }))"
          @select-deal="showToast(`Mengarahkan ke ${fl.otas[0]?.name}...`, 'Kode promo otomatis MadTravel berhasil diterapkan!', 'lime')"
        />
      </section>
    </div>
  </main>
</template>
