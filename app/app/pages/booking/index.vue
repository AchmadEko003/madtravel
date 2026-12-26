<script setup lang="ts">
const route = useRoute()
const { formatMoney } = useCurrency()
const { showToast } = useToast()
const { getHotelById } = useHotelsCatalog()
const { parseDateRangeQuery, parseGuestRoomQuery } = useHotelSearch()

const hotelId = computed(() => (typeof route.query.hotelId === 'string' ? route.query.hotelId : ''))
const hotel = computed(() => (hotelId.value ? getHotelById(hotelId.value) : undefined))

const roomId = computed(() => (typeof route.query.roomId === 'string' ? route.query.roomId : ''))
const selectedRoom = computed(() => {
  if (!hotel.value) return undefined
  return hotel.value.rooms.find(r => r.id === roomId.value) || hotel.value.rooms[0]
})

const dateRange = computed(() =>
  parseDateRangeQuery(
    typeof route.query.checkIn === 'string' ? route.query.checkIn : undefined,
    typeof route.query.checkOut === 'string' ? route.query.checkOut : undefined
  )
)

const guestRoom = computed(() =>
  parseGuestRoomQuery(
    typeof route.query.adults === 'string' ? route.query.adults : undefined,
    typeof route.query.children === 'string' ? route.query.children : undefined,
    typeof route.query.rooms === 'string' ? route.query.rooms : undefined
  )
)

const nightsCount = computed(() => {
  const d1 = new Date(dateRange.value.start)
  const d2 = new Date(dateRange.value.end)
  const diffDays = Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24))
  return Math.max(1, diffDays)
})

const monthShort = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
function formatDateId(dateStr: string) {
  const parts = dateStr.split('-')
  if (parts.length !== 3) return dateStr
  const d = parseInt(parts[2] || '1', 10)
  const m = parseInt(parts[1] || '1', 10) - 1
  return `${d} ${monthShort[m] || ''} ${parts[0]}`
}

useHead(() => ({
  title: hotel.value
    ? `Pesan ${hotel.value.name} — MadTravel`
    : 'Pemesanan Hotel — MadTravel'
}))

// Stepper State
const currentStep = ref<1 | 2 | 3>(1)
const maxReachedStep = ref<1 | 2 | 3>(1)
const isConfirmed = ref(false)
const bookingCode = ref('')

const steps = [
  { id: 1 as const, label: 'Data Tamu', sub: 'Info pemesan' },
  { id: 2 as const, label: 'Voucher & Info', sub: 'Promo & refund' },
  { id: 3 as const, label: 'Ringkasan', sub: 'Konfirmasi akhir' }
]

function scrollToTop() {
  if (import.meta.client) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function jumpToStep(stepId: 1 | 2 | 3) {
  if (isConfirmed.value) return
  if (stepId <= maxReachedStep.value) {
    currentStep.value = stepId
    scrollToTop()
  }
}

// Step 1: Guest Info State
const guestTitle = ref<'Bapak' | 'Ibu' | 'Saudari'>('Bapak')
const firstName = ref('')
const lastName = ref('')
const email = ref('')
const phone = ref('')
const bookingForOther = ref(false)
const otherGuestName = ref('')
const specialRequest = ref('')

const quickRequests = ['Bebas Rokok', 'Lantai Atas', 'Check-in Awal', 'Ranjang King']

function appendQuickRequest(text: string) {
  if (!specialRequest.value.trim()) {
    specialRequest.value = text
    return
  }
  if (!specialRequest.value.toLowerCase().includes(text.toLowerCase())) {
    specialRequest.value = `${specialRequest.value.trim()}, ${text}`
  }
}

const step1Errors = reactive({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  otherGuestName: ''
})

function validateStep1(): boolean {
  step1Errors.firstName = ''
  step1Errors.lastName = ''
  step1Errors.email = ''
  step1Errors.phone = ''
  step1Errors.otherGuestName = ''

  let valid = true
  if (!firstName.value.trim()) {
    step1Errors.firstName = 'Nama depan wajib diisi.'
    valid = false
  }
  if (!lastName.value.trim()) {
    step1Errors.lastName = 'Nama belakang wajib diisi.'
    valid = false
  }
  const emailTrimmed = email.value.trim()
  if (!emailTrimmed) {
    step1Errors.email = 'Email konfirmasi wajib diisi.'
    valid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed)) {
    step1Errors.email = 'Format email tidak valid.'
    valid = false
  }
  const digits = phone.value.replace(/\D/g, '')
  if (!digits || digits.length < 8) {
    step1Errors.phone = 'Masukkan nomor WhatsApp yang valid.'
    valid = false
  }
  if (bookingForOther.value && !otherGuestName.value.trim()) {
    step1Errors.otherGuestName = 'Nama tamu utama wajib diisi.'
    valid = false
  }

  return valid
}

function goToStep2() {
  if (!validateStep1()) {
    showToast('Lengkapi Data Tamu', 'Mohon periksa kembali kolom yang masih kosong atau belum valid.', 'coral')
    return
  }
  currentStep.value = 2
  if (maxReachedStep.value < 2) maxReachedStep.value = 2
  scrollToTop()
}

// Step 2: Voucher & Policy State
interface VoucherDef {
  code: string
  label: string
  description: string
  type: 'percent' | 'flat'
  value: number
  maxDiscount?: number
}

const availableVouchers: VoucherDef[] = [
  { code: 'MADTRAVEL10', label: 'Diskon 10%', description: 'Potongan 10% hingga Rp 500.000', type: 'percent', value: 10, maxDiscount: 500000 },
  { code: 'LIBURAN250', label: 'Potongan Rp 250rb', description: 'Langsung hemat Rp 250.000 tanpa min. malam', type: 'flat', value: 250000 },
  { code: 'STAYBALI', label: 'Diskon 15%', description: 'Promo spesial Bali hingga Rp 750.000', type: 'percent', value: 15, maxDiscount: 750000 }
]

const voucherInput = ref('')
const appliedVoucher = ref<VoucherDef | null>(null)
const voucherError = ref('')
const agreedPolicy = ref(false)
const policyError = ref('')

const roomSubtotal = computed(() => {
  if (!selectedRoom.value) return 0
  return selectedRoom.value.basePrice * nightsCount.value * guestRoom.value.rooms
})

const taxAmount = computed(() => Math.round(roomSubtotal.value * 0.21))

const voucherDiscount = computed(() => {
  if (!appliedVoucher.value) return 0
  const v = appliedVoucher.value
  if (v.type === 'flat') {
    return Math.min(v.value, roomSubtotal.value)
  }
  const pct = Math.round((roomSubtotal.value * v.value) / 100)
  return v.maxDiscount ? Math.min(pct, v.maxDiscount) : pct
})

const grandTotal = computed(() => Math.max(0, roomSubtotal.value + taxAmount.value - voucherDiscount.value))

function applyVoucher(customCode?: string) {
  voucherError.value = ''
  const raw = (customCode ?? voucherInput.value).trim().toUpperCase()
  if (!raw) {
    voucherError.value = 'Masukkan kode voucher terlebih dahulu.'
    return
  }

  const found = availableVouchers.find(v => v.code === raw)
  if (!found) {
    voucherError.value = `Kode voucher "${raw}" tidak ditemukan atau sudah berakhir.`
    return
  }

  voucherInput.value = found.code
  appliedVoucher.value = found
  showToast('Voucher Berhasil Dipakai! 🎉', `${found.code} — ${found.description}`, 'lime')
}

function removeVoucher() {
  appliedVoucher.value = null
  voucherInput.value = ''
  voucherError.value = ''
  showToast('Voucher Dihapus', 'Total harga telah dihitung ulang tanpa diskon voucher.', 'sky')
}

const isRefundable = computed(() => {
  const c = selectedRoom.value?.cancellation.toLowerCase() || ''
  return c.includes('gratis') || c.includes('fleksibel')
})

function goToStep3() {
  policyError.value = ''
  if (!agreedPolicy.value) {
    policyError.value = 'Centang persetujuan kebijakan pembatalan & ketentuan menginap untuk melanjutkan.'
    showToast('Persetujuan Diperlukan', 'Harap setujui kebijakan refund & ketentuan menginap.', 'coral')
    return
  }
  currentStep.value = 3
  maxReachedStep.value = 3
  scrollToTop()
}

// Step 3: Confirmation
const fullOrdererName = computed(() => `${guestTitle.value} ${firstName.value.trim()} ${lastName.value.trim()}`.trim())
const displayGuestName = computed(() => (bookingForOther.value && otherGuestName.value.trim() ? otherGuestName.value.trim() : fullOrdererName.value))

function confirmBooking() {
  if (!hotel.value || !selectedRoom.value) return
  const rand = Math.floor(1000 + Math.random() * 9000)
  bookingCode.value = `MT-2026-${rand}`
  isConfirmed.value = true
  showToast('Reservasi Dikonfirmasi! 🎉', `Kode booking ${bookingCode.value} telah dikirim ke ${email.value}.`, 'lime')
  scrollToTop()
}

const backToHotelRoute = computed(() => {
  if (!hotel.value) return '/hotels'
  return {
    path: `/hotels/${hotel.value.id}`,
    query: {
      checkIn: dateRange.value.start,
      checkOut: dateRange.value.end,
      adults: String(guestRoom.value.adults),
      children: String(guestRoom.value.children),
      rooms: String(guestRoom.value.rooms)
    }
  }
})
</script>

<template>
  <main class="container mx-auto px-4 pt-6 pb-20">
    <!-- Empty / Invalid Selection Fallback -->
    <div v-if="!hotel || !selectedRoom" class="py-16">
      <AppCard variant="pop" class="text-center max-w-xl mx-auto py-12 px-6">
        <div class="text-5xl mb-3">🛏️</div>
        <h1 class="font-display font-bold text-2xl sm:text-3xl text-navy mb-2">
          Belum Ada Kamar Dipilih
        </h1>
        <p class="text-navy-slate mb-6 text-sm">
          Silakan pilih hotel dan tipe kamar terlebih dahulu untuk melanjutkan proses pemesanan.
        </p>
        <AppButton to="/hotels" variant="primary" size="md">
          ← Jelajahi Daftar Hotel
        </AppButton>
      </AppCard>
    </div>

    <template v-else>
      <!-- Top Back Link & Page Heading -->
      <div class="flex items-center justify-between flex-wrap gap-3 mb-5">
        <NuxtLink
          :to="backToHotelRoute"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border-2 border-border-bold shadow-pop-sm font-bold text-sm text-navy hover:bg-sand-alt hover:-translate-x-0.5 transition-all"
        >
          ← Kembali ke Detail Hotel
        </NuxtLink>

        <AppBadge variant="turquoise" pop>🔒 Pemesanan Aman &amp; Instan</AppBadge>
      </div>

      <!-- Confirmed Success Screen -->
      <div v-if="isConfirmed" class="max-w-2xl mx-auto py-6">
        <AppCard variant="pop" class="p-6 sm:p-8 text-center">
          <div class="w-16 h-16 mx-auto rounded-full bg-lime-tint border-[3px] border-lime shadow-pop-sm flex items-center justify-center text-3xl mb-4">
            ✅
          </div>
          <AppBadge variant="lime" pop class="mb-3">RESERVASI BERHASIL</AppBadge>
          <h1 class="font-display font-bold text-2xl sm:text-3xl text-navy mb-2">
            Terima Kasih, {{ firstName }}!
          </h1>
          <p class="text-navy-slate text-sm mb-5">
            Konfirmasi dan voucher menginap telah disiapkan untuk dikirim ke <strong>{{ email }}</strong> &amp; WhatsApp <strong>+62 {{ phone }}</strong>.
          </p>

          <div class="bg-sand border-2 border-border-bold rounded-xl p-4 mb-5 text-left">
            <div class="flex items-center justify-between flex-wrap gap-2 pb-3 mb-3 border-b-2 border-dashed border-border">
              <div>
                <div class="text-[0.7rem] font-extrabold text-navy-muted uppercase tracking-wider">Kode Booking</div>
                <div class="font-mono font-black text-xl text-coral">{{ bookingCode }}</div>
              </div>
              <AppBadge variant="sky">{{ nightsCount }} Malam • {{ guestRoom.rooms }} Kamar</AppBadge>
            </div>

            <div class="flex items-center gap-3 mb-3">
              <img :src="hotel.image" :alt="hotel.name" class="w-16 h-14 rounded-md object-cover border-2 border-border-bold shrink-0">
              <div class="min-w-0">
                <div class="font-display font-bold text-base text-navy truncate">{{ hotel.name }}</div>
                <div class="text-xs text-navy-slate font-semibold truncate">{{ selectedRoom.type }}</div>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs mb-3">
              <div class="bg-white border border-border rounded-md p-2.5">
                <div class="text-navy-muted font-bold uppercase text-[0.66rem]">Check-in</div>
                <div class="font-bold text-navy">{{ formatDateId(dateRange.start) }} ({{ hotel.checkInTime }})</div>
              </div>
              <div class="bg-white border border-border rounded-md p-2.5">
                <div class="text-navy-muted font-bold uppercase text-[0.66rem]">Check-out</div>
                <div class="font-bold text-navy">{{ formatDateId(dateRange.end) }} ({{ hotel.checkOutTime }})</div>
              </div>
            </div>

            <div class="flex items-center justify-between text-sm pt-2 border-t border-dashed border-border">
              <span class="font-bold text-navy-slate">Nama Tamu Utama</span>
              <span class="font-extrabold text-navy">{{ displayGuestName }}</span>
            </div>
            <div v-if="appliedVoucher" class="flex items-center justify-between text-sm pt-1.5">
              <span class="font-bold text-lime-dark">Voucher ({{ appliedVoucher.code }})</span>
              <span class="font-mono font-bold text-lime-dark">−{{ formatMoney(voucherDiscount) }}</span>
            </div>
            <div class="flex items-baseline justify-between pt-2.5 mt-2 border-t-2 border-border-bold">
              <span class="font-extrabold text-navy">Total Pembayaran</span>
              <span class="font-mono font-black text-2xl text-coral">{{ formatMoney(grandTotal) }}</span>
            </div>
          </div>

          <div class="flex flex-col sm:flex-row gap-3 justify-center">
            <AppButton :to="backToHotelRoute" variant="outline" size="md">
              ← Kembali ke Detail Hotel
            </AppButton>
            <AppButton to="/hotels" variant="primary" size="md">
              🔍 Cari Hotel Lainnya
            </AppButton>
          </div>
        </AppCard>
      </div>

      <!-- 3-Step Checkout Flow -->
      <template v-else>
        <!-- Progress Stepper Bar -->
        <div class="bg-white border-[3px] border-border-bold rounded-xl shadow-pop p-4 mb-6">
          <div class="grid grid-cols-3 gap-2 sm:gap-4">
            <button
              v-for="step in steps"
              :key="step.id"
              type="button"
              class="flex items-center gap-2.5 sm:gap-3 p-2.5 sm:p-3 rounded-lg border-2 text-left transition-all"
              :class="[
                currentStep === step.id
                  ? 'bg-sky text-white border-border-bold shadow-pop-sm cursor-default'
                  : step.id < currentStep || step.id <= maxReachedStep
                    ? 'bg-lime-tint text-navy border-lime cursor-pointer hover:-translate-y-0.5'
                    : 'bg-sand text-navy-muted border-border cursor-not-allowed'
              ]"
              :disabled="step.id > maxReachedStep"
              @click="jumpToStep(step.id)"
            >
              <span
                class="w-8 h-8 rounded-full border-2 border-border-bold flex items-center justify-center font-mono font-black text-sm shrink-0"
                :class="[
                  currentStep === step.id
                    ? 'bg-white text-sky-dark'
                    : step.id < currentStep
                      ? 'bg-lime text-white'
                      : 'bg-white text-navy-muted'
                ]"
              >
                {{ step.id < currentStep ? '✓' : step.id }}
              </span>
              <div class="min-w-0">
                <div class="font-display font-bold text-xs sm:text-sm leading-tight truncate">
                  {{ step.label }}
                </div>
                <div
                  class="text-[0.68rem] font-semibold truncate hidden sm:block"
                  :class="currentStep === step.id ? 'text-white/90' : 'text-navy-slate'"
                >
                  {{ step.sub }}
                </div>
              </div>
            </button>
          </div>
        </div>

        <!-- 2-Column Main Checkout Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-[1.45fr_0.85fr] gap-7 items-start">
          <!-- Left: Active Step Content -->
          <div>
            <!-- STEP 1: Input Nama & Data Tamu -->
            <AppCard v-if="currentStep === 1" variant="pop" class="p-5 sm:p-6">
              <div class="mb-5 pb-3.5 border-b-2 border-dashed border-border">
                <AppBadge variant="sky" class="mb-2">STEP 1 DARI 3</AppBadge>
                <h1 class="font-display font-bold text-2xl text-navy">
                  Data Pemesan &amp; Nama Tamu
                </h1>
                <p class="text-sm text-navy-slate mt-1">
                  Pastikan nama sesuai KTP/Paspor agar proses check-in berjalan lancar.
                </p>
              </div>

              <form @submit.prevent="goToStep2">
                <!-- Title Selection -->
                <div class="mb-4">
                  <div class="text-[0.82rem] font-extrabold text-navy uppercase tracking-wider mb-2">
                    Sapaan
                  </div>
                  <div class="flex gap-2 flex-wrap">
                    <button
                      v-for="t in (['Bapak', 'Ibu', 'Saudari'] as const)"
                      :key="t"
                      type="button"
                      class="px-4 py-1.5 rounded-full border-2 font-bold text-sm cursor-pointer transition-all"
                      :class="guestTitle === t
                        ? 'bg-turquoise text-white border-border-bold shadow-pop-sm'
                        : 'bg-sand text-navy border-border hover:border-border-bold'"
                      @click="guestTitle = t"
                    >
                      {{ t }}
                    </button>
                  </div>
                </div>

                <!-- First & Last Name -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                  <FormInput
                    id="booking-first-name"
                    v-model="firstName"
                    label="Nama Depan"
                    placeholder="Contoh: Budi"
                    :error-message="step1Errors.firstName"
                    required
                  />
                  <FormInput
                    id="booking-last-name"
                    v-model="lastName"
                    label="Nama Belakang"
                    placeholder="Contoh: Santoso"
                    :error-message="step1Errors.lastName"
                    required
                  />
                </div>

                <!-- Email & Phone -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4">
                  <FormInput
                    id="booking-email"
                    v-model="email"
                    type="email"
                    label="Email Konfirmasi"
                    placeholder="budi@email.com"
                    hint="Voucher kamar akan dikirim ke email ini."
                    :error-message="step1Errors.email"
                    required
                  />
                  <FormInput
                    id="booking-phone"
                    v-model="phone"
                    type="tel"
                    label="No. WhatsApp"
                    prefix="+62"
                    placeholder="81234567890"
                    hint="Untuk notifikasi instan status reservasi."
                    :error-message="step1Errors.phone"
                    required
                  />
                </div>

                <!-- Booking for someone else -->
                <div class="bg-sand border-2 border-border rounded-lg p-3.5 mb-4">
                  <label class="flex items-center gap-2.5 cursor-pointer select-none font-bold text-sm text-navy">
                    <input v-model="bookingForOther" type="checkbox">
                    <span>Saya memesan kamar untuk tamu lain</span>
                  </label>

                  <div v-if="bookingForOther" class="mt-3 pt-3 border-t border-dashed border-border">
                    <FormInput
                      id="booking-other-guest"
                      v-model="otherGuestName"
                      label="Nama Lengkap Tamu Utama"
                      placeholder="Sesuai KTP/Paspor tamu yang menginap"
                      :error-message="step1Errors.otherGuestName"
                      required
                      class="!mb-0"
                    />
                  </div>
                </div>

                <!-- Special Request -->
                <FormTextarea
                  id="booking-special-request"
                  v-model="specialRequest"
                  label="Permintaan Khusus (Opsional)"
                  placeholder="Contoh: kamar bebas rokok, lantai atas, check-in lebih awal..."
                  :rows="3"
                  hint="Permintaan khusus tergantung ketersediaan properti saat check-in."
                />

                <div class="flex flex-wrap gap-2 -mt-2 mb-6">
                  <button
                    v-for="req in quickRequests"
                    :key="req"
                    type="button"
                    class="text-xs font-bold px-3 py-1 rounded-full bg-sand border-[1.5px] border-border-bold/30 text-navy hover:bg-sky-tint hover:border-border-bold cursor-pointer transition-all"
                    @click="appendQuickRequest(req)"
                  >
                    + {{ req }}
                  </button>
                </div>

                <div class="flex justify-end pt-4 border-t-2 border-dashed border-border">
                  <AppButton type="submit" variant="primary" size="md">
                    Lanjut ke Voucher &amp; Info ➔
                  </AppButton>
                </div>
              </form>
            </AppCard>

            <!-- STEP 2: Input Voucher & Info Kebijakan Refund -->
            <div v-else-if="currentStep === 2" class="flex flex-col gap-5">
              <!-- Voucher Card -->
              <AppCard variant="pop" class="p-5 sm:p-6">
                <div class="mb-4 pb-3.5 border-b-2 border-dashed border-border">
                  <AppBadge variant="sky" class="mb-2">STEP 2 DARI 3</AppBadge>
                  <h1 class="font-display font-bold text-2xl text-navy">
                    Kode Voucher &amp; Kebijakan Refund
                  </h1>
                  <p class="text-sm text-navy-slate mt-1">
                    Gunakan kode voucher promo jika tersedia, lalu tinjau ketentuan pembatalan dan refund sebelum mengonfirmasi.
                  </p>
                </div>

                <div class="flex flex-col sm:flex-row gap-2.5 items-start">
                  <div class="flex-1 w-full">
                    <FormInput
                      id="voucher-code"
                      v-model="voucherInput"
                      label="🎟️ Kode Voucher Promo"
                      placeholder="Masukkan kode voucher (cth: MADTRAVEL10)"
                      :error-message="voucherError"
                      :is-valid="Boolean(appliedVoucher)"
                      class="!mb-0"
                    >
                      <template #append>
                        <button
                          type="button"
                          class="px-5 py-2.5 bg-turquoise hover:bg-turquoise-dark text-white border-2 border-l-0 border-border-bold rounded-r-md font-extrabold text-sm shadow-pop-sm cursor-pointer transition-all"
                          @click="applyVoucher()"
                        >
                          Terapkan
                        </button>
                      </template>
                    </FormInput>
                  </div>
                </div>

                <!-- Applied Voucher State -->
                <div
                  v-if="appliedVoucher"
                  class="mt-3 bg-lime-tint border-2 border-lime rounded-lg px-4 py-3 flex items-center justify-between gap-3"
                >
                  <div>
                    <div class="font-extrabold text-sm text-lime-dark">
                      ✓ Voucher {{ appliedVoucher.code }} aktif!
                    </div>
                    <div class="text-xs font-semibold text-navy-slate">
                      {{ appliedVoucher.description }} • Hemat <strong>{{ formatMoney(voucherDiscount) }}</strong>
                    </div>
                  </div>
                  <button
                    type="button"
                    class="text-xs font-extrabold text-coral hover:underline cursor-pointer shrink-0"
                    @click="removeVoucher"
                  >
                    Hapus
                  </button>
                </div>

                <!-- Available Demo Voucher Chips -->
                <div class="mt-4">
                  <div class="text-[0.72rem] font-extrabold text-navy-muted uppercase tracking-wider mb-2">
                    Voucher Tersedia (Klik untuk Pakai):
                  </div>
                  <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <button
                      v-for="v in availableVouchers"
                      :key="v.code"
                      type="button"
                      class="p-3 rounded-lg border-2 text-left cursor-pointer transition-all"
                      :class="appliedVoucher?.code === v.code
                        ? 'bg-lime-tint border-lime shadow-pop-sm'
                        : 'bg-sand border-border hover:border-border-bold hover:-translate-y-0.5'"
                      @click="applyVoucher(v.code)"
                    >
                      <div class="font-mono font-black text-xs text-coral">🏷️ {{ v.code }}</div>
                      <div class="font-extrabold text-xs text-navy mt-0.5">{{ v.label }}</div>
                      <div class="text-[0.68rem] text-navy-slate mt-0.5">{{ v.description }}</div>
                    </button>
                  </div>
                </div>
              </AppCard>

              <!-- Refund & Policy Info Card -->
              <AppCard variant="pop" class="p-5 sm:p-6">
                <div class="flex items-center justify-between flex-wrap gap-2 mb-4">
                  <h2 class="font-display font-bold text-xl text-navy">
                    🛡️ Info Refund, Pembatalan &amp; Ketentuan
                  </h2>
                  <AppBadge :variant="isRefundable ? 'lime' : 'coral'">
                    {{ isRefundable ? 'REFUNDABLE • FLEKSIBEL' : 'TERBATAS' }}
                  </AppBadge>
                </div>

                <!-- Structured Refund Timeline -->
                <div class="flex flex-col gap-2.5 mb-5">
                  <div class="bg-lime-tint/70 border-2 border-emerald-300 rounded-lg p-3.5 flex items-start gap-3">
                    <span class="text-lg">✅</span>
                    <div class="text-sm">
                      <div class="font-extrabold text-lime-dark">Pembatalan Gratis (Hingga H-2 Check-in)</div>
                      <div class="text-xs text-navy-slate mt-0.5">
                        Pengembalian dana <strong>100%</strong> ke metode pembayaran awal dengan estimasi proses 3–5 hari kerja.
                      </div>
                    </div>
                  </div>
                  <div class="bg-sand border-2 border-border rounded-lg p-3.5 flex items-start gap-3">
                    <span class="text-lg">⚠️</span>
                    <div class="text-sm">
                      <div class="font-extrabold text-navy">Pembatalan Kurang dari 48 Jam</div>
                      <div class="text-xs text-navy-slate mt-0.5">
                        Dikenakan biaya pembatalan sebesar tarif 1 malam pertama (belum termasuk selisih voucher promo).
                      </div>
                    </div>
                  </div>
                  <div class="bg-coral-tint/70 border-2 border-coral-light rounded-lg p-3.5 flex items-start gap-3">
                    <span class="text-lg">🚫</span>
                    <div class="text-sm">
                      <div class="font-extrabold text-coral">Tidak Hadir (No-Show)</div>
                      <div class="text-xs text-navy-slate mt-0.5">
                        Pemesanan yang tidak dibatalkan dan tamu tidak hadir pada tanggal check-in tidak dapat di-refund.
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Check-in / Out & Included -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
                  <div class="bg-sand border border-border rounded-lg p-3.5">
                    <div class="text-[0.72rem] font-extrabold text-navy-muted uppercase tracking-wider mb-1.5">
                      🕒 Waktu Check-in &amp; Check-out
                    </div>
                    <div class="text-sm font-bold text-navy">Check-in: {{ hotel.checkInTime }}</div>
                    <div class="text-sm font-bold text-navy">Check-out: {{ hotel.checkOutTime }}</div>
                    <div class="text-[0.72rem] text-navy-slate mt-1">
                      Wajib menunjukkan KTP/Paspor asli &amp; kode booking saat check-in.
                    </div>
                  </div>

                  <div class="bg-sand border border-border rounded-lg p-3.5">
                    <div class="text-[0.72rem] font-extrabold text-navy-muted uppercase tracking-wider mb-1.5">
                      🎁 Termasuk dalam Reservasi
                    </div>
                    <div class="text-sm font-bold text-navy">✓ {{ selectedRoom.inclusion }}</div>
                    <div class="flex flex-wrap gap-1.5 mt-2">
                      <span
                        v-for="p in selectedRoom.perks"
                        :key="p"
                        class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-border text-navy-slate"
                      >
                        {{ p }}
                      </span>
                    </div>
                  </div>
                </div>

                <!-- Agreement Checkbox -->
                <div
                  class="p-3.5 rounded-lg border-2 transition-all mb-5"
                  :class="policyError ? 'bg-coral-tint border-coral' : 'bg-sky-tint/50 border-sky-light'"
                >
                  <label class="flex items-start gap-2.5 cursor-pointer select-none text-sm font-bold text-navy">
                    <input v-model="agreedPolicy" type="checkbox" class="mt-0.5" @change="policyError = ''">
                    <span>
                      Saya telah membaca dan menyetujui kebijakan pembatalan, refund, serta syarat &amp; ketentuan menginap di {{ hotel.name }}.
                    </span>
                  </label>
                  <p v-if="policyError" class="text-xs font-bold text-coral mt-2">
                    ⚠️ {{ policyError }}
                  </p>
                </div>

                <div class="flex flex-col sm:flex-row justify-between gap-3 pt-4 border-t-2 border-dashed border-border">
                  <AppButton variant="outline" size="md" @click="currentStep = 1; scrollToTop()">
                    ← Kembali ke Data Tamu
                  </AppButton>
                  <AppButton variant="primary" size="md" @click="goToStep3">
                    Lanjut ke Ringkasan ➔
                  </AppButton>
                </div>
              </AppCard>
            </div>

            <!-- STEP 3: Ringkasan / Summary -->
            <AppCard v-else variant="pop" class="p-5 sm:p-6">
              <div class="mb-5 pb-3.5 border-b-2 border-dashed border-border">
                <AppBadge variant="sky" class="mb-2">STEP 3 DARI 3</AppBadge>
                <h1 class="font-display font-bold text-2xl text-navy">
                  Ringkasan Pemesanan
                </h1>
                <p class="text-sm text-navy-slate mt-1">
                  Periksa kembali seluruh detail sebelum mengonfirmasi reservasi Anda.
                </p>
              </div>

              <!-- Hotel & Room Summary -->
              <div class="bg-sand border-2 border-border rounded-xl p-4 mb-4">
                <div class="flex items-center gap-3.5 mb-3">
                  <img :src="hotel.image" :alt="hotel.name" class="w-20 h-16 rounded-lg object-cover border-2 border-border-bold shrink-0">
                  <div class="min-w-0">
                    <div class="text-xs font-bold text-turquoise-dark">{{ hotel.category }}</div>
                    <div class="font-display font-bold text-lg text-navy leading-snug">{{ hotel.name }}</div>
                    <div class="text-xs text-navy-slate truncate">📍 {{ hotel.address }}</div>
                  </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs pt-3 border-t border-dashed border-border">
                  <div>
                    <div class="font-bold text-navy-muted uppercase text-[0.66rem]">Tipe Kamar</div>
                    <div class="font-extrabold text-navy mt-0.5">{{ selectedRoom.type }}</div>
                    <div class="text-navy-slate">{{ selectedRoom.size }} • {{ selectedRoom.bedType }}</div>
                  </div>
                  <div>
                    <div class="font-bold text-navy-muted uppercase text-[0.66rem]">Check-in → Check-out</div>
                    <div class="font-extrabold text-navy mt-0.5">{{ formatDateId(dateRange.start) }} → {{ formatDateId(dateRange.end) }}</div>
                    <div class="text-navy-slate">{{ nightsCount }} Malam</div>
                  </div>
                  <div>
                    <div class="font-bold text-navy-muted uppercase text-[0.66rem]">Tamu &amp; Kamar</div>
                    <div class="font-extrabold text-navy mt-0.5">
                      {{ guestRoom.adults }} Dewasa{{ guestRoom.children > 0 ? `, ${guestRoom.children} Anak` : '' }}
                    </div>
                    <div class="text-navy-slate">{{ guestRoom.rooms }} Kamar</div>
                  </div>
                </div>
              </div>

              <!-- Guest Summary -->
              <div class="bg-white border-2 border-border rounded-xl p-4 mb-4">
                <div class="flex items-center justify-between mb-2">
                  <h2 class="font-display font-bold text-base text-navy">👤 Data Pemesan &amp; Tamu</h2>
                  <button
                    type="button"
                    class="text-xs font-extrabold text-sky-dark hover:underline cursor-pointer"
                    @click="currentStep = 1; scrollToTop()"
                  >
                    Ubah
                  </button>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                  <div><span class="text-navy-muted">Pemesan:</span> <strong class="text-navy">{{ fullOrdererName }}</strong></div>
                  <div><span class="text-navy-muted">Tamu Utama:</span> <strong class="text-navy">{{ displayGuestName }}</strong></div>
                  <div><span class="text-navy-muted">Email:</span> <strong class="text-navy">{{ email }}</strong></div>
                  <div><span class="text-navy-muted">WhatsApp:</span> <strong class="text-navy">+62 {{ phone }}</strong></div>
                </div>
                <div v-if="specialRequest.trim()" class="mt-2 pt-2 border-t border-dashed border-border text-xs text-navy-slate">
                  <strong>Permintaan Khusus:</strong> {{ specialRequest }}
                </div>
              </div>

              <!-- Voucher & Policy Summary -->
              <div class="bg-white border-2 border-border rounded-xl p-4 mb-4">
                <div class="flex items-center justify-between mb-2">
                  <h2 class="font-display font-bold text-base text-navy">🎟️ Voucher &amp; Kebijakan</h2>
                  <button
                    type="button"
                    class="text-xs font-extrabold text-sky-dark hover:underline cursor-pointer"
                    @click="currentStep = 2; scrollToTop()"
                  >
                    Ubah
                  </button>
                </div>
                <div class="text-sm flex items-center justify-between mb-1.5">
                  <span class="text-navy-muted">Voucher Promo</span>
                  <span v-if="appliedVoucher" class="font-mono font-extrabold text-lime-dark">
                    {{ appliedVoucher.code }} (−{{ formatMoney(voucherDiscount) }})
                  </span>
                  <span v-else class="font-semibold text-navy-slate">Tidak menggunakan voucher</span>
                </div>
                <div class="text-xs text-navy-slate">
                  ✓ {{ selectedRoom.cancellation }} • Check-in {{ hotel.checkInTime }} • Check-out {{ hotel.checkOutTime }}
                </div>
              </div>

              <!-- Final Payment Breakdown -->
              <div class="bg-sand border-2 border-border-bold rounded-xl p-4 mb-5 text-sm">
                <h2 class="font-display font-bold text-base text-navy mb-3">🧾 Rincian Pembayaran</h2>
                <div class="flex justify-between items-center text-navy-slate mb-1.5">
                  <span>Tarif kamar ({{ formatMoney(selectedRoom.basePrice) }} × {{ nightsCount }} malam × {{ guestRoom.rooms }} kamar)</span>
                  <span class="font-mono font-bold text-navy">{{ formatMoney(roomSubtotal) }}</span>
                </div>
                <div class="flex justify-between items-center text-navy-slate mb-1.5">
                  <span>Pajak &amp; layanan (21%)</span>
                  <span class="font-mono font-bold text-navy">{{ formatMoney(taxAmount) }}</span>
                </div>
                <div v-if="appliedVoucher" class="flex justify-between items-center text-lime-dark font-bold mb-1.5">
                  <span>Diskon Voucher ({{ appliedVoucher.code }})</span>
                  <span class="font-mono">−{{ formatMoney(voucherDiscount) }}</span>
                </div>
                <div class="flex justify-between items-baseline pt-3 mt-2 border-t-2 border-dashed border-border-bold">
                  <span class="font-extrabold text-navy text-base">Total Pembayaran</span>
                  <span class="font-mono font-black text-2xl text-coral">{{ formatMoney(grandTotal) }}</span>
                </div>
              </div>

              <div class="flex flex-col sm:flex-row justify-between gap-3 pt-4 border-t-2 border-dashed border-border">
                <AppButton variant="outline" size="md" @click="currentStep = 2; scrollToTop()">
                  ← Kembali ke Voucher &amp; Info
                </AppButton>
                <AppButton variant="primary" size="lg" @click="confirmBooking">
                  ⚡ Konfirmasi &amp; Pesan Sekarang ➔
                </AppButton>
              </div>
            </AppCard>
          </div>

          <!-- Right: Persistent Sticky Order Summary Sidebar -->
          <aside class="lg:sticky lg:top-24 bg-white border-[3px] border-border-bold rounded-xl shadow-[8px_8px_0px_#0F2942] p-5 flex flex-col gap-4">
            <div class="flex items-center gap-3 pb-3.5 border-b-2 border-dashed border-border">
              <img
                :src="hotel.image"
                :alt="hotel.name"
                class="w-16 h-16 rounded-lg object-cover border-2 border-border-bold shrink-0"
              >
              <div class="min-w-0">
                <div class="text-[0.68rem] font-extrabold text-turquoise-dark uppercase tracking-wider">
                  {{ hotel.category }}
                </div>
                <div class="font-display font-bold text-base text-navy leading-snug truncate">
                  {{ hotel.name }}
                </div>
                <div class="text-xs text-navy-slate font-semibold">
                  ⭐ {{ hotel.rating }} • {{ hotel.area.split('•')[0]?.trim() }}
                </div>
              </div>
            </div>

            <div class="text-xs flex flex-col gap-2">
              <div class="flex justify-between gap-2">
                <span class="text-navy-muted font-semibold">Kamar</span>
                <span class="font-extrabold text-navy text-right">{{ selectedRoom.type }}</span>
              </div>
              <div class="flex justify-between gap-2">
                <span class="text-navy-muted font-semibold">Check-in</span>
                <span class="font-bold text-navy">{{ formatDateId(dateRange.start) }}</span>
              </div>
              <div class="flex justify-between gap-2">
                <span class="text-navy-muted font-semibold">Check-out</span>
                <span class="font-bold text-navy">{{ formatDateId(dateRange.end) }}</span>
              </div>
              <div class="flex justify-between gap-2">
                <span class="text-navy-muted font-semibold">Durasi</span>
                <span class="font-bold text-navy">{{ nightsCount }} Malam</span>
              </div>
              <div class="flex justify-between gap-2">
                <span class="text-navy-muted font-semibold">Tamu</span>
                <span class="font-bold text-navy">
                  {{ guestRoom.adults }} Dewasa{{ guestRoom.children > 0 ? `, ${guestRoom.children} Anak` : '' }} • {{ guestRoom.rooms }} Kamar
                </span>
              </div>
            </div>

            <div class="bg-sand border-2 border-border rounded-md p-3.5 flex flex-col gap-2 text-xs">
              <div class="flex justify-between items-center text-navy-slate">
                <span>{{ formatMoney(selectedRoom.basePrice) }} × {{ nightsCount }} malam × {{ guestRoom.rooms }} kamar</span>
                <span class="font-mono font-bold text-navy">{{ formatMoney(roomSubtotal) }}</span>
              </div>
              <div class="flex justify-between items-center text-navy-slate">
                <span>Pajak &amp; layanan (21%)</span>
                <span class="font-mono font-bold text-navy">{{ formatMoney(taxAmount) }}</span>
              </div>
              <div v-if="appliedVoucher" class="flex justify-between items-center text-lime-dark font-bold">
                <span>Voucher {{ appliedVoucher.code }}</span>
                <span class="font-mono">−{{ formatMoney(voucherDiscount) }}</span>
              </div>
              <div class="flex justify-between items-baseline pt-2.5 mt-1 border-t border-dashed border-border-bold">
                <span class="font-extrabold text-navy text-sm">Total</span>
                <span class="font-mono font-black text-xl text-coral">{{ formatMoney(grandTotal) }}</span>
              </div>
            </div>

            <div class="text-[0.72rem] text-lime-dark font-bold bg-lime-tint/70 border border-emerald-300 rounded-md px-3 py-2">
              ✓ {{ selectedRoom.cancellation }} • Harga transparan tanpa biaya tersembunyi.
            </div>
          </aside>
        </div>
      </template>
    </template>
  </main>
</template>
