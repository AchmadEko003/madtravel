<script setup lang="ts">
const { showToast } = useToast()

// Modal state
const isModalOpen = ref(false)

// Active search tab
const activeTab = ref('flight')

// Form states
const sampleName = ref('Achmad Eko')
const samplePrice = ref('850.000')
const sampleSearchQuery = ref('')
const sampleEmail = ref('achmad@')
const sampleCoupon = ref('KUPONTROPIS2026')
const sampleNotes = ref('Kamar bebas asap rokok, lantai atas, check-in lebih awal pukul 13.00 WIB.')
const selectedCabin = ref('economy')
const selectedDestination = ref('DPS')
const selectedDate = ref('2026-12-18')
const selectedDateRange = ref({ start: '2026-12-18', end: '2026-12-23' })
const tripType = ref('roundtrip')
const checkboxTurquoise = ref(true)
const checkboxCoral = ref(true)
const checkboxLime = ref(true)
const checkboxSunny = ref(true)
const searchOrigin = ref('Jakarta (CGK)')
const searchDestination = ref('Denpasar, Bali (DPS)')
const billingCycle = ref('monthly')
const budgetPrice = ref(2500000)

// Currency state
const selectedCurrency = ref('IDR')

// Cabin class options
const cabinOptions = [
  { value: 'economy', label: 'Ekonomi (Paling Hemat)' },
  { value: 'premium', label: 'Premium Ekonomi' },
  { value: 'business', label: 'Bisnis (Lounge & Full-Flat)' },
  { value: 'first', label: 'First Class' }
]

// Destination options (for searchable select)
const destinationOptions = [
  { value: 'DPS', label: '🏝️ Bali (DPS) - Ngurah Rai Intl' },
  { value: 'CGK', label: '🏙️ Jakarta (CGK) - Soekarno-Hatta' },
  { value: 'LBJ', label: '⛵ Labuan Bajo (LBJ) - Komodo' },
  { value: 'SIN', label: '🦁 Singapura (SIN) - Changi Airport' },
  { value: 'NRT', label: '🗼 Tokyo (NRT) - Narita Intl' },
  { value: 'BKK', label: '🛕 Bangkok (BKK) - Suvarnabhumi' },
  { value: 'ICN', label: '🌸 Seoul (ICN) - Incheon Intl' }
]

// Trip types
const tripOptions = [
  { value: 'roundtrip', label: 'Pulang - Pergi (PP)' },
  { value: 'oneway', label: 'Sekali Jalan' },
  { value: 'multicity', label: 'Multi-Kota' }
]

// Billing toggle options
const billingOptions = [
  { value: 'monthly', label: 'Bulanan' },
  { value: 'yearly', label: 'Tahunan', badge: 'Hemat 35% 🔥' }
]

// Search tab items
const searchTabs = [
  { id: 'flight', label: '✈️ Tiket Pesawat' },
  { id: 'hotel', label: '🏨 Hotel & Villa' },
  { id: 'ai', label: '🤖 AI Smart Trip' }
]

// OTA price comparison data for destination card
const sampleOtaPrices = [
  { ota: 'tiket', price: 'Rp 1.890.000', isLowest: true },
  { ota: 'traveloka', price: 'Rp 2.050.000', isLowest: false }
]

// Domain Sample Data: FlightCard
const sampleFlight = {
  tag: 'PILIHAN TERBAIK',
  savingsText: 'Hemat Rp 245.000 vs rata-rata rute',
  airline: 'Pelita Air',
  flightCode: 'IP-204 • Airbus A320',
  baggage: '🧳 Bagasi 20kg + Kabin 7kg',
  logoText: '🪿',
  logoBg: '#00B4A2',
  depTime: '08:15',
  depAirport: 'CGK Jakarta',
  arrTime: '11:05',
  arrAirport: 'DPS Bali',
  duration: '1j 50m',
  stopText: 'Langsung (Direct)',
  isDirect: true,
  bestOta: 'tiket',
  bestOtaName: 'Tiket.com',
  price: 'Rp 1.095.000',
  otas: [
    { name: 'Tiket.com', ota: 'tiket', price: 'Rp 1.095.000', perks: 'Free snack + refund 100%', isLowest: true },
    { name: 'Traveloka', ota: 'traveloka', price: 'Rp 1.140.000', perks: 'Point Reward 2x' },
    { name: 'Agoda Flights', ota: 'agoda', price: 'Rp 1.185.000' }
  ]
}

// Domain Sample Data: HotelCard
const sampleHotel = {
  id: 'h1',
  name: 'Padma Resort Ubud & Spa',
  area: 'Payangan, Ubud, Bali',
  gradient: 'linear-gradient(135deg, #16806B 0%, #0F2942 100%)',
  emoji: '🌺',
  rating: '4.9',
  stars: '★★★★★',
  reviews: '2.400+ ulasan',
  saveAmount: 640000,
  perks: ['Sarapan Gratis', 'Infinity Heated Pool', 'Free Airport Shuttle'],
  otas: [
    { name: 'Agoda', price: 2850000, note: 'Premier Room with Valley View', best: true },
    { name: 'Traveloka', price: 3120000, note: 'Termasuk sarapan 2 orang' },
    { name: 'Booking.com', price: 3490000, note: 'Gratis pembatalan s/d H-1' }
  ]
}

// Domain Sample Data: PricingCard
const samplePricingPlans = [
  {
    name: 'Explorer Free',
    tag: '🌴 UNTUK LIBURAN SANTAI',
    description: 'Bandingkan harga tiket pesawat & hotel dari 120+ OTA tanpa biaya.',
    price: 0,
    period: '/ selamanya',
    features: [
      { text: 'Metasearch real-time 120+ OTA & Maskapai', included: true },
      { text: 'Kalender Heatmap Harga Termurah Bulanan', included: true },
      { text: 'Maksimal 2 Rute Pantauan Price Alert', included: true },
      { text: 'Notifikasi Instan WhatsApp & Telegram', included: false },
      { text: 'Akses Radar Error Fare Real-time', included: false }
    ],
    ctaText: 'Gunakan Versi Gratis',
    ctaVariant: 'outline' as const
  },
  {
    name: 'Nomad Pro',
    tag: '🔥 PALING POPULER',
    description: 'Untuk digital nomad & pemburu tiket murah yang ingin hemat jutaan.',
    price: 59000,
    period: '/ bulan',
    subPrice: 'Ditagih Rp 708.000/tahun (Hemat 35%)',
    popular: true,
    features: [
      { text: 'Semua fitur Explorer Free', included: true, highlight: true },
      { text: 'Unlimited Rute Pantauan Price Alert', included: true },
      { text: 'Notifikasi Instan via WhatsApp & Telegram bot (< 60 detik)', included: true },
      { text: 'Radar Error Fare Real-time (diskon s/d 70%)', included: true },
      { text: 'Unlimited AI Smart Trip Planner generator', included: true }
    ],
    ctaText: 'Mulai Uji Coba Pro 7 Hari ➔',
    ctaVariant: 'primary' as const
  }
]

// Domain Sample Data: PriceAlertCard
const sampleAlert = {
  id: 'alert-1',
  type: 'flight' as const,
  dateRange: '15 - 20 Des 2026',
  route: 'Jakarta (CGK) ➔ Denpasar (DPS)',
  airline: 'Pelita Air (IP-204)',
  bestOta: 'Tiket.com',
  targetPrice: 1200000,
  currentLowest: 1095000,
  active: true
}

// Domain Sample Data: ActivityCard
const sampleActivity = {
  time: '09:00 - 11:30',
  title: 'Snorkeling di Manta Point & Secret Beach',
  tag: 'TERMURAH DI KLOOK',
  description: 'Berenang bersama Pari Manta raksasa di perairan jernih dengan instruktur bersertifikasi PADI.',
  price: 275000,
  actionText: 'Lihat Tiket Klook ➔'
}

function handleSwapRoute() {
  const temp = searchOrigin.value
  searchOrigin.value = searchDestination.value
  searchDestination.value = temp
  showToast('Rute Ditukar!', 'Origin dan destinasi berhasil dibalik.', 'sunny')
}

function triggerToast(type: 'lime' | 'coral' | 'sunny' | 'turquoise') {
  if (type === 'lime') {
    showToast('Target Tercapai', 'Tiket telah mencapai harga impianmu!', 'lime')
  } else if (type === 'coral') {
    showToast('Error Fare!', 'Harga anjlok 40% di rute favoritmu.', 'coral')
  } else if (type === 'sunny') {
    showToast('Pilihan Diperbarui', 'Pengaturan berhasil disimpan.', 'sunny')
  } else {
    showToast('Pencarian Selesai', 'Ditemukan 18 deal terbaik.', 'turquoise')
  }
}

function handleSaveTarget() {
  isModalOpen.value = false
  showToast('Alert Disimpan!', 'Pantauan rute berhasil diaktifkan.', 'lime')
}
</script>

<template>
  <div class="min-h-screen bg-sand text-navy font-sans antialiased">
    <!-- Top Promo Status Bar -->
    <TopPromoBar pill-text="🔥 METASEARCH TRAVEL">
      Bandingkan tiket pesawat & hotel dari <strong>120+ OTA</strong> — Desain presisi sesuai <strong>Reference</strong>!
      <template #utils>
        <span class="text-sunny font-bold">⚡ Sisa 3 Kursi!</span>
        <select
          v-model="selectedCurrency"
          aria-label="Pilih Mata Uang"
          class="ml-3 bg-white/10 text-white border border-white/25 rounded-md px-2 py-0.5 text-xs font-bold cursor-pointer"
        >
          <option value="IDR" class="text-navy">🇮🇩 IDR (Rp)</option>
          <option value="USD" class="text-navy">🇺🇸 USD ($)</option>
          <option value="SGD" class="text-navy">🇸🇬 SGD (S$)</option>
          <option value="MYR" class="text-navy">🇲🇾 MYR (RM)</option>
        </select>
      </template>
    </TopPromoBar>

    <!-- Sticky Navbar -->
    <AppNavbar brand-name="MadTravel" brand-tag="METASEARCH+" />

    <!-- Main Showcase Container -->
    <main class="container mx-auto px-4 py-10 pb-20 max-w-6xl">
      <!-- Showcase Hero Header -->
      <section class="text-center mb-12">
        <AppBadge variant="sunny" pop class="mb-3">
          TAILWIND CSS & NEO-BRUTALISM UI
        </AppBadge>
        <h1 class="text-4xl md:text-5xl font-bold font-display text-navy tracking-tight">
          Komponen Form & Button Sesuai Reference
        </h1>
        <p class="text-navy-slate max-w-2xl mx-auto mt-2.5 text-base md:text-lg leading-relaxed">
          Semua elemen form dan tombol telah disempurnakan dengan interaksi tactile, hard offset shadow, custom radio/checkbox, addon prefix, floating select, dan datepicker range.
        </p>
      </section>

      <!-- Section 1: Buttons -->
      <section class="mb-10">
        <AppCard variant="pop">
          <template #header>
            <div class="flex justify-between items-center">
              <div>
                <span class="inline-block bg-sunny text-navy text-xs font-extrabold px-2.5 py-0.5 rounded-full border-2 border-border-bold shadow-pop-sm mb-1.5">
                  COMPONENTS / BUTTON.HTML
                </span>
                <h2 class="text-xl font-bold font-display text-navy">1. Tombol (Buttons & CTA)</h2>
              </div>
              <AppBadge variant="coral">AppButton & SwapRouteButton</AppBadge>
            </div>
          </template>

          <div class="flex flex-col gap-6">
            <!-- Varian Warna -->
            <div class="p-4 bg-sand border-2 border-border rounded-lg">
              <div class="text-xs font-extrabold text-navy-muted mb-3 uppercase tracking-wider">
                Live Preview: Varian Warna (Hard Shadow & Tactile Hover)
              </div>
              <div class="flex gap-3 flex-wrap items-center">
                <AppButton variant="primary" @click="triggerToast('coral')">
                  🔥 Primary Coral
                </AppButton>
                <AppButton variant="turquoise" @click="triggerToast('turquoise')">
                  🌴 Turquoise
                </AppButton>
                <AppButton variant="sunny" @click="triggerToast('sunny')">
                  ⚡ Sunny Yellow
                </AppButton>
                <AppButton variant="outline" @click="triggerToast('lime')">
                  🔍 Outline Pop
                </AppButton>
                <AppButton variant="ghost">
                  Ghost Button
                </AppButton>
              </div>
            </div>

            <!-- Ukuran & Tombol Khusus -->
            <div class="p-4 bg-sand border-2 border-border rounded-lg">
              <div class="text-xs font-extrabold text-navy-muted mb-3 uppercase tracking-wider">
                Live Preview: Ukuran (btn-sm, md, btn-lg) & Swap Route Button
              </div>
              <div class="flex gap-4 flex-wrap items-center">
                <AppButton variant="primary" size="sm">
                  Kecil (btn-sm)
                </AppButton>
                <AppButton variant="primary" size="md">
                  Standar
                </AppButton>
                <AppButton variant="primary" size="lg">
                  Besar (btn-lg)
                </AppButton>
                <div class="flex items-center gap-2 pl-3 border-l-2 border-dashed border-border">
                  <span class="text-xs font-bold text-navy-slate">Swap Route:</span>
                  <SwapRouteButton @click="handleSwapRoute" />
                </div>
              </div>
            </div>
          </div>
        </AppCard>
      </section>

      <!-- Section 2: Search Tabs -->
      <section class="mb-10">
        <AppCard variant="pop">
          <template #header>
            <div class="flex justify-between items-center">
              <div>
                <span class="inline-block bg-turquoise-tint text-turquoise-dark text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-turquoise mb-1.5">
                  METASEARCH TABS
                </span>
                <h2 class="text-xl font-bold font-display text-navy">2. Search Tabs (Metasearch Engine Tabs)</h2>
              </div>
              <AppBadge variant="turquoise">SearchTabs.vue</AppBadge>
            </div>
          </template>

          <SearchTabs v-model="activeTab" :tabs="searchTabs">
            <template #extra>
              <OtaCheckPill :model-value="true" color="lime" label="⚡ Tampilkan Harga Final (+Pajak)" />
              <OtaCheckPill :model-value="true" label="🧳 Termasuk Bagasi Kabin" />
            </template>
          </SearchTabs>

          <!-- Metasearch Grid Preview with SearchFields -->
          <div class="grid grid-cols-1 md:grid-cols-[1.3fr_auto_1.3fr_auto] gap-3 items-center">
            <SearchField
              v-model="searchOrigin"
              label="🛫 Dari Mana"
              subtext="Soekarno-Hatta Intl, Indonesia"
            />

            <div class="hidden md:flex justify-center">
              <SwapRouteButton @click="handleSwapRoute" />
            </div>

            <SearchField
              v-model="searchDestination"
              label="🛬 Mau Ke Mana"
              subtext="I Gusti Ngurah Rai Intl, Bali"
            />

            <AppButton variant="primary" size="lg" class="h-full min-h-[64px]" @click="triggerToast('turquoise')">
              🔍 Bandingkan
            </AppButton>
          </div>
        </AppCard>
      </section>

      <!-- Section 3: Form Inputs & Controls -->
      <section class="mb-10">
        <AppCard variant="pop">
          <template #header>
            <div class="flex justify-between items-center">
              <div>
                <span class="inline-block bg-coral-tint text-coral text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-coral-light mb-1.5">
                  COMPONENTS / FORM-INPUT.HTML
                </span>
                <h2 class="text-xl font-bold font-display text-navy">3. Form Inputs & Controls</h2>
              </div>
              <AppBadge variant="purple">Koleksi Lengkap Form</AppBadge>
            </div>
          </template>

          <div class="flex flex-col gap-6">
            <!-- Text Inputs & Addons -->
            <div class="p-4 bg-sand border-2 border-border rounded-lg">
              <div class="text-xs font-extrabold text-navy-muted mb-3 uppercase tracking-wider">
                Live Preview: Text Inputs & Addon Groups
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormInput
                  v-model="sampleName"
                  label="Nama Lengkap"
                  placeholder="Contoh: Achmad Eko"
                  required
                  hint="Sesuai nama yang tertera pada KTP / Paspor."
                />

                <FormInput
                  v-model="samplePrice"
                  label="Input dengan Prefix Mata Uang"
                  placeholder="850.000"
                  prefix="Rp"
                />
              </div>

              <!-- Search Input with Action Button inside Input Group -->
              <div class="flex flex-col gap-1.5 mb-2 w-full mt-2">
                <label class="text-[0.82rem] font-extrabold text-navy uppercase tracking-wider select-none">
                  Input Pencarian dengan Tombol Aksi
                </label>
                <div class="flex items-stretch w-full">
                  <span class="inline-flex items-center justify-center px-3.5 py-2.5 bg-sunny text-navy border-2 border-r-0 border-border-bold rounded-l-md font-extrabold text-[0.88rem] flex-shrink-0 select-none shadow-[0px_2px_0px_#0F2942]">
                    🔍
                  </span>
                  <input
                    v-model="sampleSearchQuery"
                    type="text"
                    class="w-full px-4 py-3 bg-white border-2 border-border-bold text-[0.94rem] font-semibold text-navy placeholder:text-navy-muted shadow-pop-sm focus:border-border-bold focus:shadow-pop focus:outline-none"
                    placeholder="Cari rute, hotel, atau kota..."
                  >
                  <AppButton
                    variant="primary"
                    class="!rounded-l-none"
                    @click="triggerToast('turquoise')"
                  >
                    Cari Tiket
                  </AppButton>
                </div>
              </div>
            </div>

            <!-- Validation States & Textarea -->
            <div class="p-4 bg-sand border-2 border-border rounded-lg">
              <div class="text-xs font-extrabold text-navy-muted mb-3 uppercase tracking-wider">
                Live Preview: Status Validasi & Textarea
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormInput
                  v-model="sampleEmail"
                  label="Input Error / Invalid"
                  type="email"
                  is-invalid
                  error-message="Format email tidak valid. Harap periksa kembali."
                />

                <FormInput
                  v-model="sampleCoupon"
                  label="Input Sukses / Valid"
                  is-valid
                  hint="✅ Kupon diskon Rp 150.000 berhasil diterapkan!"
                />
              </div>

              <FormTextarea
                v-model="sampleNotes"
                label="Catatan Khusus / Permintaan Khusus Hotel (Textarea)"
                placeholder="Contoh: Kamar bebas asap rokok, lantai atas, check-in awal pukul 13.00 WIB..."
                hint="Maksimal 500 karakter."
              />
            </div>

            <!-- Custom Dropdowns -->
            <div class="p-4 bg-sand border-2 border-border rounded-lg">
              <div class="text-xs font-extrabold text-navy-muted mb-3 uppercase tracking-wider">
                Live Preview: Standard Select & Searchable Select (Combobox 🔍)
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormSelect
                  v-model="selectedCabin"
                  label="Kelas Penerbangan (Standard Select)"
                  :options="cabinOptions"
                />

                <FormSelect
                  v-model="selectedDestination"
                  label="Kota / Bandara Tujuan (Searchable Select 🔍)"
                  :options="destinationOptions"
                  searchable
                  search-placeholder="🔍 Cari kota atau bandara..."
                />
              </div>
            </div>

            <!-- Custom Datepickers -->
            <div class="p-4 bg-sand border-2 border-border rounded-lg">
              <div class="text-xs font-extrabold text-navy-muted mb-3 uppercase tracking-wider">
                Live Preview: Custom Datepicker (Single & Range)
              </div>
              <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                <FormDatepicker
                  v-model="selectedDate"
                  mode="single"
                  label="📅 Tanggal Berangkat (Single Datepicker)"
                />

                <FormDatepicker
                  v-model="selectedDateRange"
                  mode="range"
                  label="📅 Rentang Liburan (Date Range Picker)"
                />
              </div>
            </div>

            <!-- Radios, Checkboxes & OTA Pills -->
            <div class="p-4 bg-sand border-2 border-border rounded-lg">
              <div class="text-xs font-extrabold text-navy-muted mb-3 uppercase tracking-wider">
                Live Preview: Radio Buttons, Checkboxes & OTA Filter Pills
              </div>

              <FormRadioGroup
                v-model="tripType"
                label="Pilihan Tunggal (Radio Buttons Neo-Brutalist)"
                :options="tripOptions"
              />

              <div class="mt-4 pt-3 border-t border-dashed border-border">
                <div class="text-[0.82rem] font-extrabold text-navy uppercase tracking-wider mb-2">
                  Checkbox Neo-Brutalist (Varian Warna)
                </div>
                <div class="flex gap-4 flex-wrap items-center mb-4">
                  <FormCheckbox v-model="checkboxTurquoise" variant="turquoise" label="Turquoise" />
                  <FormCheckbox v-model="checkboxCoral" variant="coral" label="Coral" />
                  <FormCheckbox v-model="checkboxLime" variant="lime" label="Lime" />
                  <FormCheckbox v-model="checkboxSunny" variant="sunny" label="Sunny" />
                </div>

                <div class="text-[0.82rem] font-extrabold text-navy uppercase tracking-wider mb-2">
                  OTA Filter Pills (Interactive Multi-Select)
                </div>
                <div class="flex gap-2 flex-wrap items-center">
                  <OtaCheckPill :model-value="true" label="Traveloka" />
                  <OtaCheckPill :model-value="true" label="Tiket.com" />
                  <OtaCheckPill :model-value="true" label="Agoda" />
                  <OtaCheckPill :model-value="true" label="Booking.com" />
                  <OtaCheckPill :model-value="true" label="Trip.com" />
                  <OtaCheckPill :model-value="true" color="lime" label="⚡ Termasuk Bagasi & Pajak" />
                </div>
              </div>

              <div class="mt-4 pt-3 border-t border-dashed border-border grid grid-cols-1 md:grid-cols-2 gap-5 items-center">
                <div>
                  <div class="text-[0.82rem] font-extrabold text-navy uppercase tracking-wider mb-2">
                    Segmented Toggle Switcher
                  </div>
                  <SegmentedToggle
                    v-model="billingCycle"
                    :options="billingOptions"
                  />
                </div>

                <div>
                  <RangeSlider
                    v-model="budgetPrice"
                    :min="500000"
                    :max="10000000"
                    :step="250000"
                    label="Bujet Maksimal / Orang"
                  />
                </div>
              </div>
            </div>
          </div>
        </AppCard>
      </section>

      <!-- Section 4: Domain & Travel Specific Cards -->
      <section class="mb-10">
        <AppCard variant="pop">
          <template #header>
            <div class="flex justify-between items-center">
              <div>
                <span class="inline-block bg-lime/20 text-lime-dark text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-lime mb-1.5">
                  TRAVEL DOMAIN COMPONENTS
                </span>
                <h2 class="text-xl font-bold font-display text-navy">4. Domain Cards (Flights, Hotels, Pricing & Alerts)</h2>
              </div>
              <AppBadge variant="lime">Reference Extended</AppBadge>
            </div>
          </template>

          <p class="text-navy-slate text-sm mb-6">
            Komponen spesifik modul dari halaman flights.html, hotels.html, pricing.html, price-alerts.html, dan ai-planner.html.
          </p>

          <!-- 4.1 Flight Card -->
          <div class="mb-8">
            <h3 class="text-sm font-bold uppercase tracking-wider text-text-slate mb-3">
              ✈️ 4.1 FlightCard.vue (Flights Comparison & Multi-OTA Drawer)
            </h3>
            <FlightCard
              v-bind="sampleFlight"
              @select-deal="triggerToast('lime')"
            />
          </div>

          <!-- 4.2 Hotel Card -->
          <div class="mb-8">
            <h3 class="text-sm font-bold uppercase tracking-wider text-text-slate mb-3">
              🏨 4.2 HotelCard.vue (Hotel Comparison & 3-OTA Price Grid)
            </h3>
            <HotelCard
              v-bind="sampleHotel"
              @alert="triggerToast('sunny')"
              @compare-rooms="isModalOpen = true"
              @book="triggerToast('lime')"
            />
          </div>

          <!-- 4.3 Pricing Cards Grid -->
          <div class="mb-8">
            <h3 class="text-sm font-bold uppercase tracking-wider text-text-slate mb-3">
              💎 4.3 PricingCard.vue (SaaS Pricing Plans & Feature List)
            </h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              <PricingCard
                v-for="plan in samplePricingPlans"
                :key="plan.name"
                v-bind="plan"
                @select="triggerToast('coral')"
              />
            </div>
          </div>

          <!-- 4.4 Price Alert Card -->
          <div class="mb-8">
            <h3 class="text-sm font-bold uppercase tracking-wider text-text-slate mb-3">
              🎯 4.4 PriceAlertCard.vue (Watchlist Route Tracker)
            </h3>
            <PriceAlertCard
              v-bind="sampleAlert"
              @select="triggerToast('turquoise')"
              @check-now="triggerToast('lime')"
              @delete="triggerToast('coral')"
            />
          </div>

          <!-- 4.5 AI Planner Activity Card -->
          <div>
            <h3 class="text-sm font-bold uppercase tracking-wider text-text-slate mb-3">
              🤖 4.5 ActivityCard.vue (AI Planner Itinerary Step)
            </h3>
            <ActivityCard
              v-bind="sampleActivity"
              @action="triggerToast('turquoise')"
            />
          </div>
        </AppCard>
      </section>

      <!-- Section 5: Modal Dialog Trigger -->
      <section class="mb-10">
        <AppCard variant="pop">
          <template #header>
            <div class="flex justify-between items-center">
              <h2 class="text-xl font-bold font-display text-navy">5. Modal Dialog Trigger</h2>
              <AppBadge variant="sunny">AppModal.vue</AppBadge>
            </div>
          </template>

          <p class="text-navy-slate text-sm mb-4">
            Modal interaktif dengan form penentuan rute dan target harga.
          </p>

          <AppButton variant="primary" @click="isModalOpen = true">
            Buka Modal Pasang Target Harga ↗
          </AppButton>
        </AppCard>
      </section>
    </main>

    <!-- Modal Dialog Component -->
    <AppModal
      v-model="isModalOpen"
      badge-text="DIALOG KONFIRMASI"
      title="🔔 Pasang Target Harga Baru"
      subtitle="Kami akan memantau rute ini 24/7 dan kirim notifikasi saat harga anjlok."
    >
      <div class="flex flex-col gap-3.5">
        <SearchField
          :model-value="`${searchOrigin} ➔ ${searchDestination}`"
          label="🛫 Rute Penerbangan"
          readonly
        />

        <SearchField
          model-value="Rp 850.000"
          label="🎯 Target Harga Maksimal"
        />
      </div>

      <template #footer="{ close }">
        <AppButton variant="outline" @click="close">
          Batal
        </AppButton>
        <AppButton variant="primary" @click="handleSaveTarget">
          Simpan Target ➔
        </AppButton>
      </template>
    </AppModal>

    <!-- Global Toast Container -->
    <ToastContainer />

    <!-- Footer -->
    <AppFooter />
  </div>
</template>
