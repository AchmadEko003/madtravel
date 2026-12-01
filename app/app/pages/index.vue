<script setup lang="ts">
const { formatMoney } = useCurrency()
const { showToast } = useToast()
const router = useRouter()

useHead({
  title: 'MadTravel — Metasearch Travel & SaaS Power Tools #1 di Asia Tenggara'
})

// Hero & Search State
const activeSearchTab = ref('flight')
const includeTax = ref(true)
const includeCabinBag = ref(true)
const origin = ref('Jakarta (CGK)')
const destination = ref('Denpasar, Bali (DPS)')
const dateRangeText = ref('18 Des – 23 Des 2026')
const passengers = ref('2 Dewasa • Ekonomi')

const selectedOtas = ref<Record<string, boolean>>({
  traveloka: true,
  tiket: true,
  agoda: true,
  booking: true,
  trip: true,
  direct: true
})

const searchTabs = [
  { id: 'flight', label: '✈️ Tiket Pesawat' },
  { id: 'hotel', label: '🏨 Hotel & Villa' },
  { id: 'ai', label: '🤖 AI Smart Trip' },
  { id: 'alerts', label: '🔔 Lacak Harga Turun', to: '/price-alerts' }
]

const originLabel = computed(() => (activeSearchTab.value === 'hotel' ? '📍 Kota / Nama Hotel' : '🛫 Dari Mana'))
const destinationLabel = computed(() => (activeSearchTab.value === 'hotel' ? '🗓️ Check-in – Check-out' : '🛬 Mau Ke Mana'))

function handleSwapRoute() {
  const temp = origin.value
  origin.value = destination.value
  destination.value = temp
  showToast('Rute Ditukar!', 'Origin dan destinasi berhasil dibalik.', 'sky')
}

function handleSearchSubmit() {
  const target = activeSearchTab.value === 'hotel'
    ? '/hotels'
    : activeSearchTab.value === 'ai'
      ? '/ai-planner'
      : '/flights'
  showToast('Memindai 120+ OTA...', `Mencari deal terbaik untuk ${origin.value} ➔ ${destination.value}`, 'turquoise')
  router.push(target)
}

// Cheapest Month Heatmap Data
interface HeatmapItem {
  day: string
  price: number
  level: 'low' | 'mid' | 'high'
  ota: string
  best?: boolean
}

const selectedHeatmapRoute = ref<'bali' | 'sg' | 'tokyo' | 'bajo'>('bali')
const weekDays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu']

const heatmapData: Record<'bali' | 'sg' | 'tokyo' | 'bajo', HeatmapItem[]> = {
  bali: [
    { day: '1 Des', price: 980000, level: 'mid', ota: 'Tiket.com' },
    { day: '2 Des', price: 850000, level: 'low', ota: 'Traveloka' },
    { day: '3 Des', price: 820000, level: 'low', ota: 'AirAsia Direct' },
    { day: '4 Des', price: 1120000, level: 'mid', ota: 'Trip.com' },
    { day: '5 Des', price: 1350000, level: 'high', ota: 'Tiket.com' },
    { day: '6 Des', price: 1290000, level: 'high', ota: 'Traveloka' },
    { day: '7 Des', price: 890000, level: 'low', ota: 'Tiket.com' },
    { day: '8 Des', price: 790000, level: 'low', ota: 'Trip.com', best: true },
    { day: '9 Des', price: 840000, level: 'low', ota: 'Traveloka' },
    { day: '10 Des', price: 950000, level: 'mid', ota: 'Agoda' },
    { day: '11 Des', price: 1150000, level: 'mid', ota: 'Tiket.com' },
    { day: '12 Des', price: 1450000, level: 'high', ota: 'Traveloka' },
    { day: '13 Des', price: 1490000, level: 'high', ota: 'Trip.com' },
    { day: '14 Des', price: 920000, level: 'mid', ota: 'Tiket.com' }
  ],
  sg: [
    { day: '1 Des', price: 1150000, level: 'mid', ota: 'Trip.com' },
    { day: '2 Des', price: 990000, level: 'low', ota: 'Scoot Direct', best: true },
    { day: '3 Des', price: 1050000, level: 'low', ota: 'Traveloka' },
    { day: '4 Des', price: 1320000, level: 'mid', ota: 'Tiket.com' },
    { day: '5 Des', price: 1680000, level: 'high', ota: 'Agoda' },
    { day: '6 Des', price: 1590000, level: 'high', ota: 'Trip.com' },
    { day: '7 Des', price: 1120000, level: 'mid', ota: 'Traveloka' },
    { day: '8 Des', price: 1020000, level: 'low', ota: 'Tiket.com' },
    { day: '9 Des', price: 1040000, level: 'low', ota: 'Trip.com' },
    { day: '10 Des', price: 1210000, level: 'mid', ota: 'Traveloka' },
    { day: '11 Des', price: 1490000, level: 'high', ota: 'Tiket.com' },
    { day: '12 Des', price: 1750000, level: 'high', ota: 'Trip.com' },
    { day: '13 Des', price: 1620000, level: 'high', ota: 'Traveloka' },
    { day: '14 Des', price: 1080000, level: 'low', ota: 'Scoot Direct' }
  ],
  tokyo: [
    { day: '1 Des', price: 5800000, level: 'mid', ota: 'Trip.com' },
    { day: '2 Des', price: 5150000, level: 'low', ota: 'Trip.com', best: true },
    { day: '3 Des', price: 5290000, level: 'low', ota: 'Traveloka' },
    { day: '4 Des', price: 6100000, level: 'mid', ota: 'ANA Direct' },
    { day: '5 Des', price: 7200000, level: 'high', ota: 'Tiket.com' },
    { day: '6 Des', price: 7450000, level: 'high', ota: 'Traveloka' },
    { day: '7 Des', price: 5600000, level: 'mid', ota: 'Trip.com' },
    { day: '8 Des', price: 5300000, level: 'low', ota: 'Trip.com' },
    { day: '9 Des', price: 5400000, level: 'low', ota: 'Tiket.com' },
    { day: '10 Des', price: 5950000, level: 'mid', ota: 'Traveloka' },
    { day: '11 Des', price: 6800000, level: 'high', ota: 'Agoda' },
    { day: '12 Des', price: 7600000, level: 'high', ota: 'Trip.com' },
    { day: '13 Des', price: 7100000, level: 'high', ota: 'Traveloka' },
    { day: '14 Des', price: 5490000, level: 'low', ota: 'Trip.com' }
  ],
  bajo: [
    { day: '1 Des', price: 1420000, level: 'mid', ota: 'Traveloka' },
    { day: '2 Des', price: 1250000, level: 'low', ota: 'Tiket.com' },
    { day: '3 Des', price: 1190000, level: 'low', ota: 'Citilink', best: true },
    { day: '4 Des', price: 1550000, level: 'mid', ota: 'Traveloka' },
    { day: '5 Des', price: 1890000, level: 'high', ota: 'Trip.com' },
    { day: '6 Des', price: 1820000, level: 'high', ota: 'Tiket.com' },
    { day: '7 Des', price: 1380000, level: 'mid', ota: 'Traveloka' },
    { day: '8 Des', price: 1220000, level: 'low', ota: 'Tiket.com' },
    { day: '9 Des', price: 1290000, level: 'low', ota: 'Traveloka' },
    { day: '10 Des', price: 1490000, level: 'mid', ota: 'Agoda' },
    { day: '11 Des', price: 1750000, level: 'high', ota: 'Tiket.com' },
    { day: '12 Des', price: 1950000, level: 'high', ota: 'Traveloka' },
    { day: '13 Des', price: 1880000, level: 'high', ota: 'Trip.com' },
    { day: '14 Des', price: 1270000, level: 'low', ota: 'Tiket.com' }
  ]
}

const currentHeatmapItems = computed(() => heatmapData[selectedHeatmapRoute.value] || heatmapData.bali)

function getHeatmapCellClass(level: HeatmapItem['level']) {
  if (level === 'low') return 'bg-lime-tint border-lime'
  if (level === 'mid') return 'bg-sky-tint border-sky'
  return 'bg-coral-tint border-coral-light'
}

// Trending Destinations Filter
const destFilter = ref<'all' | 'domestik' | 'internasional'>('all')

const destinations = computed(() => [
  {
    id: 'bali',
    category: 'domestik',
    title: 'Canggu & Uluwatu, Bali',
    subtitle: 'Pantai tropis, beach club & sunset terbaik',
    emoji: '🏝️🍹',
    artGradient: 'linear-gradient(135deg, #00B4A2 0%, #059669 100%)',
    badgeText: '🔥 Turun 21%',
    badgeVariant: 'sky' as const,
    rating: '4.9 (12.4rb review)',
    dealSummary: '✈️ Tiket PP + 🏨 Hotel 3 Malam',
    savings: `Hemat ${formatMoney(420000)}`,
    ctaText: 'Lihat 18 Deal ➔',
    ctaVariant: 'turquoise' as const,
    targetRoute: '/flights',
    alertMessage: 'Kami akan kirim WA jika paket Bali turun di bawah Rp 1,8 Juta.',
    otaPrices: [
      { ota: 'tiket', price: formatMoney(1890000), isLowest: true },
      { ota: 'traveloka', price: formatMoney(2050000) },
      { ota: 'agoda', price: formatMoney(2310000) }
    ]
  },
  {
    id: 'bajo',
    category: 'domestik',
    title: 'Labuan Bajo & Pulau Padar',
    subtitle: 'Sailing Phinisi, Pink Beach & Manta Point',
    emoji: '⛵🌅',
    artGradient: 'linear-gradient(135deg, #FF5A36 0%, #0EA5E9 100%)',
    badgeText: '🦎 Bucket List #1',
    badgeVariant: 'turquoise' as const,
    rating: '4.95 (6.8rb review)',
    dealSummary: '✈️ Tiket PP Langsung + Resort',
    savings: `Hemat ${formatMoney(550000)}`,
    ctaText: 'Bandingkan Resort ➔',
    ctaVariant: 'primary' as const,
    targetRoute: '/hotels',
    alertMessage: 'Notifikasi penurunan harga Labuan Bajo berhasil diaktifkan.',
    otaPrices: [
      { ota: 'traveloka', price: formatMoney(2750000), isLowest: true },
      { ota: 'trip', price: formatMoney(2990000) },
      { ota: 'booking', price: formatMoney(3300000) }
    ]
  },
  {
    id: 'tokyo',
    category: 'internasional',
    title: 'Tokyo & Gunung Fuji, Jepang',
    subtitle: 'Shibuya, DisneySea & kuliner autentik',
    emoji: '🗼🍣',
    artGradient: 'linear-gradient(135deg, #6366F1 0%, #EC4899 100%)',
    badgeText: '🌸 Promo Musim Semi',
    badgeVariant: 'sky' as const,
    rating: '4.92 (19.1rb review)',
    dealSummary: '✈️ Tiket PP Full-Service (Bagasi 2x23kg)',
    savings: `Hemat ${formatMoney(1150000)}`,
    ctaText: 'Cek 24 Maskapai ➔',
    ctaVariant: 'turquoise' as const,
    targetRoute: '/flights',
    alertMessage: 'Pantauan tiket murah ke Jepang sudah masuk daftar lacak Anda.',
    otaPrices: [
      { ota: 'trip', price: formatMoney(5490000), isLowest: true },
      { ota: 'direct', label: 'ANA Direct', price: formatMoney(5850000) },
      { ota: 'traveloka', price: formatMoney(6640000) }
    ]
  }
])

const filteredDestinations = computed(() => {
  if (destFilter.value === 'all') return destinations.value
  return destinations.value.filter(d => d.category === destFilter.value)
})
</script>

<template>
  <div>
    <!-- Hero Section with Tropical Vibrant Aesthetic & Metasearch Box -->
    <section class="py-12 pb-16 relative overflow-hidden">
      <div class="container mx-auto px-4">
        <div class="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-9 items-center mb-9">
          <!-- Left Hero Copy -->
          <div>
            <div class="flex items-center gap-2 flex-wrap mb-4">
              <AppBadge variant="sky" pop>
                🏝️ #1 Tropical Travel Metasearch SaaS
              </AppBadge>
              <AppBadge variant="turquoise">
                ⚡ Tanpa Biaya Admin Tambahan
              </AppBadge>
            </div>

            <h1 class="font-display font-bold text-4xl sm:text-5xl lg:text-[3.1rem] leading-[1.12] tracking-tight text-navy mb-[18px]">
              Satu Klik, Bandingkan
              <span class="bg-coral text-white px-3.5 py-0.5 rounded-full border-2 border-border-bold shadow-pop-sm inline-block -rotate-[1.5deg]">
                Semua Situs Travel
              </span>
              &amp; Dapatkan Harga Termurah!
            </h1>

            <p class="text-[1.1rem] text-navy-slate mb-6 max-w-[600px] leading-relaxed">
              Jangan buka 10 tab Traveloka, Tiket.com, Agoda, atau Booking.com satu-satu! <strong>MadTravel</strong> menyapu bersih ratusan OTA real-time, lengkap dengan <strong>AI Prediksi Harga</strong> &amp; <strong>Notifikasi WhatsApp</strong> saat harga anjlok.
            </p>

            <div class="flex items-center gap-6 flex-wrap">
              <div class="flex items-center gap-2">
                <span class="text-2xl">🛡️</span>
                <div>
                  <div class="font-extrabold text-[0.9rem] text-navy">100% Harga Jujur</div>
                  <div class="text-[0.78rem] text-navy-slate">Termasuk pajak &amp; bagasi</div>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-2xl">📉</span>
                <div>
                  <div class="font-extrabold text-[0.9rem] text-navy">AI Fare Predictor</div>
                  <div class="text-[0.78rem] text-navy-slate">Akurasi prediksi 94.2%</div>
                </div>
              </div>
              <div class="flex items-center gap-2">
                <span class="text-2xl">💬</span>
                <div>
                  <div class="font-extrabold text-[0.9rem] text-navy">Alert via WhatsApp</div>
                  <div class="text-[0.78rem] text-navy-slate">Deteksi error fare 24/7</div>
                </div>
              </div>
            </div>
          </div>

          <!-- Right Interactive Live Metasearch Preview Card -->
          <div class="bg-gradient-to-br from-turquoise to-navy border-[3px] border-border-bold rounded-xl shadow-[8px_8px_0px_#0F2942] p-6 text-white relative overflow-hidden">
            <div class="absolute top-4 right-4 bg-sky text-white border-2 border-border-bold shadow-pop-sm rounded-full px-3.5 py-1.5 font-extrabold text-[0.78rem] inline-flex items-center gap-1.5 z-[3]">
              <span>⚡ HEMAT {{ formatMoney(360000) }}!</span>
            </div>

            <div class="flex items-center gap-3 mb-3">
              <span class="text-3xl">🌺</span>
              <div>
                <div class="text-xs uppercase tracking-wider text-turquoise-light font-extrabold">
                  Live Metasearch Scanner
                </div>
                <div class="font-display text-xl font-bold">
                  Jakarta (CGK) ➔ Bali (DPS)
                </div>
              </div>
            </div>

            <p class="text-[0.83rem] text-turquoise-tint mb-3 leading-relaxed">
              Penerbangan yang sama persis (Garuda Indonesia GA-404 • 08:30 WIB), tapi beda harga di tiap aplikasi:
            </p>

            <div class="bg-white text-navy border-2 border-border-bold rounded-md p-3.5 mt-3.5 shadow-pop-sm flex flex-col gap-1">
              <div class="flex items-center justify-between px-2.5 py-2 rounded-[10px] text-[0.84rem] font-bold bg-lime-tint border-[1.5px] border-emerald-400">
                <div class="flex items-center gap-2">
                  <OtaBadge ota="tiket" />
                  <AppBadge variant="lime" class="!text-[0.68rem] !px-2 !py-0.5">
                    TERMURAH 🏆
                  </AppBadge>
                </div>
                <div class="font-mono font-extrabold text-lime-dark text-base">
                  {{ formatMoney(1185000) }}
                </div>
              </div>

              <div class="flex items-center justify-between px-2.5 py-2 rounded-[10px] text-[0.84rem] font-bold">
                <div class="flex items-center gap-2">
                  <OtaBadge ota="traveloka" />
                  <span class="text-xs text-navy-muted font-medium">Kupon Bank tersedia</span>
                </div>
                <div class="font-mono font-extrabold text-navy">
                  {{ formatMoney(1240000) }}
                </div>
              </div>

              <div class="flex items-center justify-between px-2.5 py-2 rounded-[10px] text-[0.84rem] font-bold">
                <div class="flex items-center gap-2">
                  <OtaBadge ota="trip" />
                  <span class="text-xs text-navy-muted font-medium">Gratis Lounge</span>
                </div>
                <div class="font-mono font-extrabold text-navy">
                  {{ formatMoney(1310000) }}
                </div>
              </div>

              <div class="flex items-center justify-between px-2.5 py-2 rounded-[10px] text-[0.84rem] font-bold opacity-70">
                <div class="flex items-center gap-2">
                  <OtaBadge ota="agoda" label="Agoda Flights" />
                </div>
                <div class="font-mono font-extrabold line-through text-navy-muted">
                  {{ formatMoney(1545000) }}
                </div>
              </div>
            </div>

            <div class="flex items-center justify-between mt-3.5 text-[0.8rem] text-sky-light">
              <span>🤖 <strong>AI Signal:</strong> Waktu terbaik beli sekarang (Harga akan naik 18% besok)</span>
            </div>
          </div>
        </div>

        <!-- Universal Metasearch Engine Box -->
        <div class="bg-white border-[3px] border-border-bold rounded-xl shadow-[8px_8px_0px_#0F2942] p-6 relative z-[2]">
          <SearchTabs v-model="activeSearchTab" :tabs="searchTabs">
            <template #extra>
              <div class="flex items-center gap-3 flex-wrap">
                <OtaCheckPill v-model="includeTax" color="lime" label="⚡ Tampilkan Harga Final (+Pajak)" />
                <OtaCheckPill v-model="includeCabinBag" label="🧳 Termasuk Bagasi Kabin" />
              </div>
            </template>
          </SearchTabs>

          <form @submit.prevent="handleSearchSubmit">
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.25fr_auto_1.25fr_1.1fr_1fr_auto] gap-3 items-stretch">
              <SearchField
                v-model="origin"
                :label="originLabel"
                sub-text="Soekarno-Hatta Intl, Indonesia"
                required
              />

              <div class="flex items-center justify-center">
                <SwapRouteButton @swap="handleSwapRoute" />
              </div>

              <SearchField
                v-model="destination"
                :label="destinationLabel"
                sub-text="I Gusti Ngurah Rai Intl, Bali"
                required
              />

              <SearchField
                v-model="dateRangeText"
                label="📅 Tanggal Pergi – Pulang"
                sub-text="✨ Tanggal Termurah Terdeteksi!"
                sub-highlight
              />

              <SearchField
                v-model="passengers"
                label="👨‍👩‍👧 Penumpang & Kelas"
                sub-text="Bisa filter Bisnis / First"
              />

              <AppButton type="submit" variant="primary" size="lg" class="h-full min-h-[68px]">
                🔍 Bandingkan
              </AppButton>
            </div>

            <div class="mt-4 pt-3.5 border-t-2 border-dashed border-border flex items-center justify-between flex-wrap gap-3 text-xs">
              <div class="flex items-center gap-2 flex-wrap">
                <span class="font-extrabold text-navy">🔥 Bandingkan Otomatis di:</span>
                <div class="flex flex-wrap gap-2">
                  <OtaCheckPill v-model="selectedOtas.traveloka" label="Traveloka" />
                  <OtaCheckPill v-model="selectedOtas.tiket" label="Tiket.com" />
                  <OtaCheckPill v-model="selectedOtas.agoda" label="Agoda" />
                  <OtaCheckPill v-model="selectedOtas.booking" label="Booking.com" />
                  <OtaCheckPill v-model="selectedOtas.trip" label="Trip.com" />
                  <OtaCheckPill v-model="selectedOtas.direct" label="Web Resmi Maskapai" />
                </div>
              </div>
              <NuxtLink to="/ai-planner" class="text-coral font-extrabold hover:underline">
                ✨ Bingung mau ke mana? Gunakan AI Trip Finder ➔
              </NuxtLink>
            </div>
          </form>
        </div>
      </div>
    </section>

    <!-- Interactive Cheapest Month Heatmap (SaaS Power Tool #1) -->
    <section class="py-10">
      <div class="container mx-auto px-4">
        <AppCard variant="pop" class="!bg-gradient-to-b !from-white !to-sand">
          <div class="flex items-center justify-between flex-wrap gap-4">
            <div>
              <AppBadge variant="turquoise" class="mb-2">
                📊 SAAS POWER TOOL: CHEAPEST MONTH RADAR
              </AppBadge>
              <h2 class="font-display font-bold text-2xl sm:text-3xl text-navy">
                Kalender Heatmap Harga Termurah
              </h2>
              <p class="text-navy-slate text-[0.95rem] mt-1">
                Lihat hari apa tiket paling murah dalam sebulan penuh dari seluruh OTA. Klik tanggal untuk langsung kunci harga!
              </p>
            </div>

            <div class="flex items-center gap-3 flex-wrap">
              <select
                v-model="selectedHeatmapRoute"
                aria-label="Pilih Rute Heatmap"
                class="bg-white hover:bg-sand-alt text-navy border-2 border-border-bold shadow-pop-sm rounded-full px-4 py-2 text-[0.85rem] font-extrabold cursor-pointer"
              >
                <option value="bali">✈️ Jakarta (CGK) ➔ Bali (DPS)</option>
                <option value="sg">✈️ Jakarta (CGK) ➔ Singapura (SIN)</option>
                <option value="tokyo">✈️ Jakarta (CGK) ➔ Tokyo (NRT)</option>
                <option value="bajo">✈️ Surabaya (SUB) ➔ Labuan Bajo (LBJ)</option>
              </select>

              <div class="flex items-center gap-2 text-xs font-bold flex-wrap">
                <AppBadge variant="lime">Hijau = Murah Banget</AppBadge>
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
              @click="router.push('/flights')"
            >
              <div class="font-extrabold text-[0.85rem] flex justify-between items-center gap-1 w-full">
                <span>{{ item.day }}</span>
                <span
                  v-if="item.best"
                  class="bg-sky text-white text-[0.62rem] font-extrabold px-1.5 py-0.5 rounded-full"
                >
                  TERMURAH 🏆
                </span>
              </div>
              <div>
                <div class="font-mono text-[0.76rem] font-bold text-navy">
                  {{ formatMoney(item.price) }}
                </div>
                <div class="text-[0.68rem] text-navy-slate">
                  via {{ item.ota }}
                </div>
              </div>
            </button>
          </div>
        </AppCard>
      </div>
    </section>

    <!-- Trending Destinations with Multi-OTA Price Comparison -->
    <section class="py-14">
      <div class="container mx-auto px-4">
        <div class="flex items-center justify-between flex-wrap gap-4 mb-8">
          <div>
            <AppBadge variant="sky" pop class="mb-2">
              🏖️ DESTINASI POPULER MINGGU INI
            </AppBadge>
            <h2 class="font-display font-bold text-3xl sm:text-4xl text-navy">
              Liburan Impian, Harga Sudah Diadu!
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
            :ota-prices="dest.otaPrices"
            :cta-text="dest.ctaText"
            :cta-variant="dest.ctaVariant"
            @deal-click="router.push(dest.targetRoute)"
            @alert-click="showToast('Price Alert Aktif!', dest.alertMessage, 'lime')"
          />
        </div>
      </div>
    </section>

    <!-- SaaS Power Tools Bento Grid -->
    <section class="py-16 bg-sand-alt border-y-2 border-border">
      <div class="container mx-auto px-4">
        <div class="text-center max-w-[720px] mx-auto mb-11">
          <AppBadge variant="coral" pop class="mb-2.5">
            🚀 KENAPA MADTRAVEL SAAS?
          </AppBadge>
          <h2 class="font-display font-bold text-3xl sm:text-4xl text-navy">
            Senjata Rahasia Traveler Cerdas &amp; Pemburu Tiket Murah
          </h2>
          <p class="text-navy-slate mt-2">
            Kami menggabungkan mesin pencari metasearch super cepat dengan fitur otomasi SaaS agar Anda tidak pernah lagi beli tiket kemahalan.
          </p>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-[1.3fr_1fr_1fr] gap-6">
          <!-- Bento 1 -->
          <BentoCard
            tint="ocean"
            badge-text="🔔 REAL-TIME WHATSAPP ALERT"
            badge-variant="sky"
            title="Deteksi &quot;Error Fare&quot; &amp; Flash Sale Sebelum Habis!"
            description="Bot kami memindai perubahan tarif di 120+ OTA setiap 60 detik. Saat maskapai salah pasang harga atau ada kupon tengah malam, WhatsApp Anda langsung berbunyi."
          >
            <div class="bg-white border-2 border-border-bold rounded-md p-3.5 shadow-pop-sm">
              <div class="flex items-center gap-3">
                <span class="text-3xl">📲</span>
                <div class="text-[0.82rem]">
                  <div class="font-extrabold text-lime-dark">
                    [WhatsApp Bot MadTravel] • Baru saja
                  </div>
                  <div class="text-navy">
                    "Kak! Tiket CGK-NRT (Tokyo) turun drastis dari {{ formatMoney(7200000) }} ke <strong>{{ formatMoney(4100000) }}</strong> di Trip.com! Sisa 3 kursi!"
                  </div>
                </div>
              </div>
              <div class="mt-3">
                <AppButton to="/price-alerts" variant="turquoise" size="sm" block>
                  Buka Dashboard Price Alert ➔
                </AppButton>
              </div>
            </div>
          </BentoCard>

          <!-- Bento 2 -->
          <BentoCard
            tint="coral"
            title="Susun Itinerary + Hitung Bujet Real-Time"
            description="Cukup ketik bujet &amp; gaya liburanmu. AI kami menyusun jadwal per jam lengkap dengan link tiket pesawat &amp; hotel termurah dari hasil metasearch."
          >
            <template #badge>
              <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-white text-navy border-2 border-border-bold shadow-pop-sm">
                🤖 AI TRIP PLANNER
              </span>
            </template>

            <div>
              <div class="bg-white border-2 border-border-bold rounded-md p-3 mb-3.5 text-[0.82rem]">
                <div class="font-extrabold text-navy">✨ Contoh Prompt:</div>
                <div class="text-navy-slate italic">
                  "Liburan keluarga 4 hari di Bali bujet Rp 6 juta sudah termasuk tiket + villa kolam renang pribadi"
                </div>
              </div>
              <AppButton to="/ai-planner" variant="primary" size="sm" block>
                Coba AI Trip Planner ➔
              </AppButton>
            </div>
          </BentoCard>

          <!-- Bento 3 -->
          <BentoCard
            tint="sky"
            title="Bebas Iklan &amp; Tersedia untuk Agen Travel"
            description="Upgrade ke Nomad Pro untuk alert tak terbatas, atau pasang widget metasearch MadTravel di website blog/agen travel Anda dan raih komisi afiliasi!"
          >
            <template #badge>
              <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-navy text-white border-2 border-border-bold shadow-pop-sm">
                💎 PRO &amp; WHITE-LABEL API
              </span>
            </template>

            <div>
              <div class="flex items-center justify-between bg-white border-2 border-border-bold rounded-md p-3 mb-3.5 text-[0.82rem]">
                <span>💰 Komisi Afiliasi Partner</span>
                <span class="font-extrabold text-lime-dark">s/d 70% Revenue Share</span>
              </div>
              <AppButton to="/pricing" variant="sky" size="sm" block>
                Lihat Paket &amp; B2B API ➔
              </AppButton>
            </div>
          </BentoCard>
        </div>
      </div>
    </section>
  </div>
</template>
