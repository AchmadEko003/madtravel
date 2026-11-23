<script setup lang="ts">
const { showToast } = useToast()

// Modal state
const isModalOpen = ref(false)

// Form states
const sampleName = ref('Achmad Eko')
const sampleEmail = ref('eko@madtravel.com')
const sampleNotes = ref('Kamar bebas asap rokok, lantai atas, check-in lebih awal.')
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

// OTA price comparison data for destination card
const sampleOtaPrices = [
  { ota: 'tiket', price: 'Rp 1.890.000', isLowest: true },
  { ota: 'traveloka', price: 'Rp 2.050.000', isLowest: false }
]

function triggerToast(type: 'lime' | 'coral' | 'sunny' | 'turquoise') {
  if (type === 'lime') {
    showToast('Target Tercapai', 'Tiket telah mencapai harga impianmu!', 'lime')
  } else if (type === 'coral') {
    showToast('Error Fare!', 'Harga anjlok 40% di rute favoritmu.', 'coral')
  } else if (type === 'sunny') {
    showToast('Rute Ditukar', 'Origin dan destinasi berhasil dibalik.', 'sunny')
  } else {
    showToast('Pencarian Selesai', 'Ditemukan 18 deal terbaik.', 'turquoise')
  }
}

function handleSaveTarget() {
  isModalOpen.value = false
  showToast('Alert Disimpan!', 'Pantauan rute Jakarta ➔ Bali berhasil diaktifkan.', 'lime')
}
</script>

<template>
  <div class="min-h-screen bg-sand text-navy font-sans antialiased">
    <!-- 1. Top Promo Status Bar -->
    <TopPromoBar pill-text="🔥 TAILWIND CSS POWERED">
      Bandingkan tiket pesawat & hotel dari <strong>120+ OTA</strong> — Sekarang 100% menggunakan <strong>Tailwind CSS</strong>!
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

    <!-- 2. Sticky Navbar -->
    <AppNavbar brand-name="MadTravel" brand-tag="METASEARCH+" />

    <!-- Main Showcase Container -->
    <main class="container mx-auto px-4 py-10 pb-20">
      <!-- Showcase Hero Header -->
      <section class="text-center mb-12">
        <AppBadge variant="sunny" pop class="mb-3">
          100% TAILWIND CSS ARCHITECTURE
        </AppBadge>
        <h1 class="text-4xl md:text-5xl font-bold font-display text-navy tracking-tight">
          MadTravel UI Components
        </h1>
        <p class="text-navy-slate max-w-xl mx-auto mt-2.5 text-base md:text-lg leading-relaxed">
          Semua komponen telah dimigrasikan ke utilitas <strong>Tailwind CSS</strong>, tetap mempertahankan gaya <strong>Soft Neo-Brutalism & Tropical UI</strong> dengan performa tinggi.
        </p>
      </section>

      <!-- Section: Buttons -->
      <section class="mb-10">
        <AppCard variant="pop">
          <template #header>
            <div class="flex justify-between items-center">
              <h2 class="text-lg font-bold font-display text-navy">1. Buttons (Tombol & Action)</h2>
              <AppBadge variant="coral">AppButton & SwapRouteButton</AppBadge>
            </div>
          </template>

          <div class="flex flex-col gap-5">
            <!-- Button Variants -->
            <div>
              <div class="text-xs font-extrabold text-navy-muted mb-2.5 uppercase tracking-wider">VARIAN WARNA</div>
              <div class="flex gap-3 flex-wrap items-center">
                <AppButton variant="primary">🔥 Primary Coral</AppButton>
                <AppButton variant="turquoise">🌴 Turquoise Deal</AppButton>
                <AppButton variant="sunny">⚡ Sunny Booking</AppButton>
                <AppButton variant="outline">🔍 Outline Compare</AppButton>
                <AppButton variant="ghost">Batal / Ghost</AppButton>
                <SwapRouteButton @click="triggerToast('sunny')" />
              </div>
            </div>

            <!-- Button Sizes -->
            <div>
              <div class="text-xs font-extrabold text-navy-muted mb-2.5 uppercase tracking-wider">UKURAN (SIZES)</div>
              <div class="flex gap-3 flex-wrap items-center">
                <AppButton variant="primary" size="sm">Kecil (sm)</AppButton>
                <AppButton variant="primary" size="md">Standar (md)</AppButton>
                <AppButton variant="primary" size="lg">Besar (lg)</AppButton>
              </div>
            </div>
          </div>
        </AppCard>
      </section>

      <!-- Section: Badges & Tags -->
      <section class="mb-10">
        <AppCard variant="pop">
          <template #header>
            <div class="flex justify-between items-center">
              <h2 class="text-lg font-bold font-display text-navy">2. Badges, Tags & OTA Pills</h2>
              <AppBadge variant="turquoise">AppBadge & OtaBadge</AppBadge>
            </div>
          </template>

          <div class="flex flex-col gap-5">
            <div>
              <div class="text-xs font-extrabold text-navy-muted mb-2.5 uppercase tracking-wider">STANDARD BADGES</div>
              <div class="flex gap-3 flex-wrap items-center">
                <AppBadge variant="sunny">⚡ Promo Terbatas</AppBadge>
                <AppBadge variant="coral">🔥 Diskon 24%</AppBadge>
                <AppBadge variant="turquoise">🌴 Metasearch Real-Time</AppBadge>
                <AppBadge variant="lime">✅ Harga Termurah</AppBadge>
                <AppBadge variant="purple">💎 Nomad Pro</AppBadge>
              </div>
            </div>

            <div>
              <div class="text-xs font-extrabold text-navy-muted mb-2.5 uppercase tracking-wider">POP TACTILE BADGES</div>
              <div class="flex gap-3 flex-wrap items-center">
                <AppBadge variant="sunny" pop>🏆 PILIHAN TERBAIK</AppBadge>
                <AppBadge variant="coral" pop>💥 FLASH SALE 50%</AppBadge>
                <AppBadge variant="lime" pop>🎉 TARGET TERCAPAI</AppBadge>
                <AppBadge type="highlight">Hemat Rp 350.000!</AppBadge>
                <AppBadge type="promo">FITUR BARU</AppBadge>
                <AppBadge type="brand">METASEARCH+</AppBadge>
              </div>
            </div>

            <div>
              <div class="text-xs font-extrabold text-navy-muted mb-2.5 uppercase tracking-wider">OTA BRAND BADGES</div>
              <div class="flex gap-3 flex-wrap items-center">
                <OtaBadge ota="traveloka" />
                <OtaBadge ota="tiket" />
                <OtaBadge ota="agoda" />
                <OtaBadge ota="booking" />
                <OtaBadge ota="trip" />
                <OtaBadge ota="direct" />
              </div>
            </div>
          </div>
        </AppCard>
      </section>

      <!-- Section: Cards & Bento -->
      <section class="mb-10">
        <div class="flex justify-between items-center mb-4">
          <h2 class="text-lg font-bold font-display text-navy">3. Cards & Bento Containers</h2>
          <AppBadge variant="lime">AppCard, BentoCard & DestinationCard</AppBadge>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Destination Card -->
          <DestinationCard
            title="Canggu & Uluwatu, Bali"
            subtitle="Pantai tropis & beach club terbaik"
            emoji="🏝️🍹"
            badge-text="🔥 Turun 21%"
            rating="4.9 (12.4rb)"
            deal-summary="✈️ Tiket PP + 🏨 Hotel 3M"
            savings="Hemat Rp 420rb"
            :ota-prices="sampleOtaPrices"
            cta-text="Lihat Deal ➔"
            @deal-click="triggerToast('turquoise')"
            @alert-click="isModalOpen = true"
          />

          <!-- Bento Feature Cards -->
          <div class="flex flex-col gap-5">
            <BentoCard
              tint="ocean"
              badge-text="BENTO GRID"
              title="Deteksi Error Fare 24/7"
              description="Bot kami memindai 120+ OTA secara real-time dan mengirimkan notifikasi saat harga anjlok."
            >
              <template #action>
                <AppButton variant="primary" size="sm" block @click="triggerToast('coral')">
                  Aktifkan Radar ➔
                </AppButton>
              </template>
            </BentoCard>

            <BentoCard
              tint="lime"
              badge-text="SMART RADAR"
              badge-variant="lime"
              title="Multi-OTA Aggregation"
              description="Satu kali klik untuk melihat disparitas harga tiket Traveloka vs Tiket.com vs Agoda."
            >
              <template #action>
                <AppButton variant="turquoise" size="sm" block @click="triggerToast('lime')">
                  Bandingkan Sekarang ➔
                </AppButton>
              </template>
            </BentoCard>
          </div>
        </div>
      </section>

      <!-- Section: Form Inputs & Controls -->
      <section class="mb-10">
        <AppCard variant="pop">
          <template #header>
            <div class="flex justify-between items-center">
              <h2 class="text-lg font-bold font-display text-navy">4. Form Inputs & Controls</h2>
              <AppBadge variant="purple">FormInput, Select, Datepicker, Toggles</AppBadge>
            </div>
          </template>

          <div class="flex flex-col gap-6">
            <!-- Text Inputs & Addons -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormInput
                v-model="sampleName"
                label="Nama Lengkap"
                placeholder="Contoh: Achmad Eko"
                required
                hint="Sesuai nama yang tertera pada KTP / Paspor."
              />

              <FormInput
                v-model="sampleEmail"
                label="Email Peringatan"
                type="email"
                placeholder="nama@email.com"
                prefix="✉️"
                hint="Notifikasi promo akan dikirimkan ke email ini."
              />
            </div>

            <!-- Search Field & Custom Input Group -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <SearchField
                v-model="searchOrigin"
                label="🛫 Dari Mana"
                subtext="Soekarno-Hatta Intl, Indonesia"
              />

              <div class="flex flex-col mb-4">
                <label class="font-bold text-xs text-navy uppercase tracking-wider mb-2 select-none">
                  Input Pencarian dengan Tombol Aksi
                </label>
                <div class="flex items-stretch w-full">
                  <span class="inline-flex items-center px-4 bg-sand border-2 border-r-0 border-border rounded-l-md font-bold text-navy-slate select-none text-sm">
                    🔍
                  </span>
                  <input
                    type="text"
                    class="w-full px-4 py-3 bg-white border-2 border-border text-[0.94rem] font-medium text-navy placeholder:text-navy-muted shadow-pop-sm focus:outline-none focus:border-border-bold"
                    placeholder="Cari rute, hotel, atau kota..."
                  >
                  <AppButton
                    variant="primary"
                    class="!rounded-l-none"
                    @click="triggerToast('turquoise')"
                  >
                    Cari
                  </AppButton>
                </div>
              </div>
            </div>

            <!-- Custom Dropdown & Searchable Combobox -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormSelect
                v-model="selectedCabin"
                label="Kelas Penerbangan (Standard Select)"
                :options="cabinOptions"
              />

              <FormSelect
                v-model="selectedDestination"
                label="Bandara / Kota Tujuan (Searchable Select)"
                :options="destinationOptions"
                searchable
                search-placeholder="🔍 Ketik nama kota atau kode bandara..."
              />
            </div>

            <!-- Datepickers (Single & Range) -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormDatepicker
                v-model="selectedDate"
                mode="single"
                label="📅 Tanggal Keberangkatan (Single Datepicker)"
              />

              <FormDatepicker
                v-model="selectedDateRange"
                mode="range"
                label="📅 Rentang Tanggal Liburan (Date Range Picker)"
              />
            </div>

            <!-- Radio, Checkbox, Toggle, Range Slider -->
            <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <FormRadioGroup
                  v-model="tripType"
                  label="Tipe Perjalanan"
                  :options="tripOptions"
                />

                <div class="mt-4">
                  <div class="font-bold text-xs text-navy uppercase tracking-wider mb-2 select-none">
                    Varian Checkbox & OTA Pills
                  </div>
                  <div class="flex gap-4 flex-wrap items-center mt-1">
                    <FormCheckbox v-model="checkboxTurquoise" variant="turquoise" label="Turquoise" />
                    <FormCheckbox v-model="checkboxCoral" variant="coral" label="Coral" />
                    <FormCheckbox v-model="checkboxLime" variant="lime" label="Lime" />
                    <FormCheckbox v-model="checkboxSunny" variant="sunny" label="Sunny" />
                  </div>

                  <div class="flex gap-2 flex-wrap mt-3">
                    <OtaCheckPill :model-value="true" label="Traveloka" />
                    <OtaCheckPill :model-value="true" label="Tiket.com" />
                    <OtaCheckPill :model-value="true" label="Agoda" />
                    <OtaCheckPill :model-value="true" color="lime" label="⚡ Termasuk Bagasi & Pajak" />
                  </div>
                </div>
              </div>

              <div>
                <div class="font-bold text-xs text-navy uppercase tracking-wider mb-2 select-none">
                  Segmented Toggle Switcher
                </div>
                <SegmentedToggle
                  v-model="billingCycle"
                  :options="billingOptions"
                />

                <div class="mt-4">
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

            <!-- Textarea -->
            <FormTextarea
              v-model="sampleNotes"
              label="Catatan Khusus / Permintaan Khusus Hotel"
              placeholder="Contoh: Kamar bebas asap rokok, check-in lebih awal..."
              hint="Maksimal 500 karakter."
            />
          </div>
        </AppCard>
      </section>

      <!-- Section: Alerts, Toasts & Modals -->
      <section class="mb-10">
        <AppCard variant="pop">
          <template #header>
            <div class="flex justify-between items-center">
              <h2 class="text-lg font-bold font-display text-navy">5. Alerts, Toasts & Modal Dialogs</h2>
              <AppBadge variant="sunny">AlertCallout, useToast & AppModal</AppBadge>
            </div>
          </template>

          <div class="flex flex-col gap-4">
            <!-- Alert Callouts -->
            <AlertCallout
              variant="lime"
              title="Target Harga Tercapai!"
              message="Tiket Bali turun di bawah target Rp 950.000 hari ini."
            >
              <template #action>
                <AppButton variant="primary" size="sm" @click="triggerToast('lime')">
                  Sikat Sekarang ➔
                </AppButton>
              </template>
            </AlertCallout>

            <AlertCallout
              variant="sunny"
              title="Prediksi AI: Harga Akan Naik Besok"
              message="Tren penerbangan akhir pekan menunjukkan kenaikan 18%. Waktu terbaik beli hari ini."
            />

            <AlertCallout
              variant="coral"
              title="Error Fare Terdeteksi!"
              message="Salah pasang harga tiket Garuda rute Labuan Bajo. Cepat pesan sebelum dibatalkan sistem."
            />

            <!-- Triggers for Toast & Modal -->
            <div class="mt-3">
              <div class="text-xs font-extrabold text-navy-muted mb-2.5 uppercase tracking-wider">INTERACTIVE TRIGGERS</div>
              <div class="flex gap-3 flex-wrap items-center">
                <AppButton variant="primary" size="sm" @click="triggerToast('coral')">
                  Trigger Toast Coral 🔥
                </AppButton>
                <AppButton variant="turquoise" size="sm" @click="triggerToast('lime')">
                  Trigger Toast Lime ✅
                </AppButton>
                <AppButton variant="sunny" size="sm" @click="triggerToast('sunny')">
                  Trigger Toast Sunny ⚡
                </AppButton>
                <AppButton variant="outline" size="sm" @click="isModalOpen = true">
                  Buka Modal Dialog ↗
                </AppButton>
              </div>
            </div>
          </div>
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
          model-value="Jakarta (CGK) ➔ Bali (DPS)"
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

    <!-- 6. Footer -->
    <AppFooter />
  </div>
</template>
