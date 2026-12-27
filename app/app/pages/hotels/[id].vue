<script setup lang="ts">
import type { DateRange } from '~/components/FormDatepicker.vue'
import type { GuestRoomValue } from '~/components/FormGuestRoom.vue'
import type { HotelRoom } from '~/composables/useHotelsCatalog'
import {
  formatDistanceKm,
  getPoiIcon,
  getRatingLabel
} from '~/utils/liteApiHotelAdapter'

const route = useRoute()
const router = useRouter()
const { formatMoney } = useCurrency()
const { getHotelById } = useHotelsCatalog()
const { parseDateRangeQuery, parseGuestRoomQuery } = useHotelSearch()

const hotelId = computed(() => String(route.params.id || ''))
const hotel = computed(() => getHotelById(hotelId.value))

useHead(() => ({
  title: hotel.value
    ? `${hotel.value.name} — MadTravel Hotel Detail`
    : 'Hotel Tidak Ditemukan — MadTravel'
}))

// Sync search parameters from query string
const dateRange = ref<DateRange>(
  parseDateRangeQuery(
    typeof route.query.checkIn === 'string' ? route.query.checkIn : undefined,
    typeof route.query.checkOut === 'string' ? route.query.checkOut : undefined
  )
)
const guestRoom = ref<GuestRoomValue>(
  parseGuestRoomQuery(
    typeof route.query.adults === 'string' ? route.query.adults : undefined,
    typeof route.query.children === 'string' ? route.query.children : undefined,
    typeof route.query.rooms === 'string' ? route.query.rooms : undefined
  )
)
const selectedRoomId = ref<string>(hotel.value?.rooms[0]?.id || '')

watch(
  hotel,
  (val) => {
    if (val && !val.rooms.some(r => r.id === selectedRoomId.value)) {
      selectedRoomId.value = val.rooms[0]?.id || ''
    }
  },
  { immediate: true }
)

const selectedRoom = computed(() => {
  if (!hotel.value) return undefined
  return hotel.value.rooms.find(r => r.id === selectedRoomId.value) || hotel.value.rooms[0]
})

const nightsCount = computed(() => {
  if (!dateRange.value.start || !dateRange.value.end) return 1
  const d1 = new Date(dateRange.value.start)
  const d2 = new Date(dateRange.value.end)
  const diffDays = Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24))
  return Math.max(1, diffDays)
})

function calcDisplayNightly(basePrice: number) {
  return Math.round(basePrice * 1.21)
}

const roomSubtotal = computed(() => {
  if (!selectedRoom.value) return 0
  return selectedRoom.value.basePrice * nightsCount.value * guestRoom.value.rooms
})

const taxAmount = computed(() => Math.round(roomSubtotal.value * 0.21))
const grandTotal = computed(() => roomSubtotal.value + taxAmount.value)

const ratingNum = computed(() => Number(hotel.value?.rating || 0))
const ratingLabel = computed(() => getRatingLabel(ratingNum.value))

const googleMapsUrl = computed(() => {
  const loc = hotel.value?.location
  if (!loc) return null
  return `https://www.google.com/maps/search/?api=1&query=${loc.latitude},${loc.longitude}`
})

const backToListRoute = computed(() => ({
  path: '/hotels',
  query: {
    checkIn: dateRange.value.start,
    checkOut: dateRange.value.end,
    adults: String(guestRoom.value.adults),
    children: String(guestRoom.value.children),
    rooms: String(guestRoom.value.rooms)
  }
}))

// Expandable Facilities & POI & Room Details
const showAllFacilities = ref(false)
const visibleFacilities = computed(() => {
  const list = hotel.value?.facilities || []
  return showAllFacilities.value ? list : list.slice(0, 12)
})

const showAllPoi = ref(false)
const visiblePoi = computed(() => {
  const list = hotel.value?.poi || []
  return showAllPoi.value ? list : list.slice(0, 6)
})

const expandedRoomDetails = reactive<Record<string, boolean>>({})
function toggleRoomDetails(roomId: string) {
  expandedRoomDetails[roomId] = !expandedRoomDetails[roomId]
}

// Property Highlights derived from policyAttributes
const policyHighlights = computed(() => {
  const h = hotel.value
  if (!h) return []
  const items: Array<{ icon: string; label: string; value: string }> = []

  const checkInText = h.checkinEnd
    ? `${h.checkinStart || h.checkInTime} – ${h.checkinEnd}`
    : (h.checkinStart || h.checkInTime)
  items.push({ icon: '🕒', label: 'Check-in', value: checkInText })
  items.push({ icon: '🚪', label: 'Check-out', value: `Hingga ${h.checkOutTime}` })

  if (h.policyAttributes?.wifi?.free) {
    items.push({ icon: '📶', label: 'Wi-Fi', value: 'Gratis di kamar' })
  }
  if (h.policyAttributes?.parking?.free || h.parking === 'FREE') {
    const valet = h.policyAttributes?.parking?.valet ? ' • Valet tersedia' : ''
    items.push({ icon: '🅿️', label: 'Parkir', value: `Gratis${valet}` })
  }
  if (typeof h.childAllowed === 'boolean' || typeof h.policyAttributes?.children?.allowed === 'boolean') {
    const allowed = h.policyAttributes?.children?.allowed ?? h.childAllowed
    items.push({ icon: '👨‍👩‍👧', label: 'Anak-anak', value: allowed ? 'Diperbolehkan' : 'Khusus dewasa' })
  }
  if (typeof h.petsAllowed === 'boolean' || typeof h.policyAttributes?.pets?.allowed === 'boolean') {
    const allowed = h.policyAttributes?.pets?.allowed ?? h.petsAllowed
    items.push({ icon: '🐾', label: 'Hewan Peliharaan', value: allowed ? 'Diperbolehkan' : 'Tidak diperbolehkan' })
  }
  if (h.policyAttributes?.foodAndDrink?.restaurant || h.policyAttributes?.foodAndDrink?.bar) {
    items.push({ icon: '🍽️', label: 'Makan & Minum', value: [h.policyAttributes.foodAndDrink.restaurant ? 'Restoran' : '', h.policyAttributes.foodAndDrink.bar ? 'Bar' : ''].filter(Boolean).join(' • ') })
  }
  if (h.policyAttributes?.facilities?.fitnessCenter || h.policyAttributes?.facilities?.spaServices) {
    items.push({ icon: '💆', label: 'Wellness', value: [h.policyAttributes.facilities.fitnessCenter ? 'Fitness Center' : '', h.policyAttributes.facilities.spaServices ? 'Spa' : ''].filter(Boolean).join(' • ') })
  }

  return items
})

// Lightbox State (supports Hotel Gallery & Room Gallery)
interface LightboxItem {
  src: string
  failover?: string
  caption: string
}

const isLightboxOpen = ref(false)
const lightboxTitle = ref('')
const lightboxItems = ref<LightboxItem[]>([])
const activeGalleryIdx = ref(0)

function openHotelLightbox(idx: number) {
  if (!hotel.value) return
  lightboxTitle.value = hotel.value.name
  lightboxItems.value = hotel.value.gallery.map(g => ({
    src: g.src,
    failover: g.failover,
    caption: g.caption
  }))
  activeGalleryIdx.value = idx
  isLightboxOpen.value = true
}

function openRoomGallery(room: HotelRoom) {
  lightboxTitle.value = `${hotel.value?.name || ''} — ${room.type}`
  const photos = room.photos && room.photos.length > 0
    ? room.photos.map((p, i) => ({
        src: p.src,
        failover: p.failover,
        caption: p.caption || `${room.type} — Foto ${i + 1}`
      }))
    : [{ src: room.image, caption: room.type }]
  lightboxItems.value = photos
  activeGalleryIdx.value = 0
  isLightboxOpen.value = true
}

function prevLightboxPhoto() {
  const len = lightboxItems.value.length
  if (len <= 1) return
  activeGalleryIdx.value = (activeGalleryIdx.value - 1 + len) % len
}

function nextLightboxPhoto() {
  const len = lightboxItems.value.length
  if (len <= 1) return
  activeGalleryIdx.value = (activeGalleryIdx.value + 1) % len
}

function handleLightboxKeydown(e: KeyboardEvent) {
  if (!isLightboxOpen.value) return
  if (e.key === 'ArrowLeft') prevLightboxPhoto()
  if (e.key === 'ArrowRight') nextLightboxPhoto()
}

onMounted(() => {
  if (import.meta.client) {
    document.addEventListener('keydown', handleLightboxKeydown)
  }
})

onUnmounted(() => {
  if (import.meta.client) {
    document.removeEventListener('keydown', handleLightboxKeydown)
  }
})

// Image error failover handler (prevents infinite error loops)
function handleImgError(e: Event, failover?: string) {
  const img = e.target as HTMLImageElement
  if (!img || img.dataset.fallbackApplied === '1') return
  if (failover && img.src !== failover) {
    img.dataset.fallbackApplied = '1'
    img.src = failover
  }
}

function getSentimentBarColor(score: number) {
  if (score >= 9) return 'bg-lime'
  if (score >= 8) return 'bg-turquoise'
  return 'bg-sky'
}

function goToBooking(roomId?: string) {
  if (!hotel.value) return
  const targetRoomId = roomId || selectedRoom.value?.id || ''
  router.push({
    path: '/booking',
    query: {
      hotelId: hotel.value.id,
      roomId: targetRoomId,
      checkIn: dateRange.value.start,
      checkOut: dateRange.value.end,
      adults: String(guestRoom.value.adults),
      children: String(guestRoom.value.children),
      rooms: String(guestRoom.value.rooms)
    }
  })
}
</script>

<template>
  <main class="container mx-auto px-4 pt-6 pb-20">
    <!-- Not Found State -->
    <div v-if="!hotel" class="py-16">
      <AppCard variant="pop" class="text-center max-w-xl mx-auto py-12 px-6">
        <div class="text-5xl mb-3">🏝️</div>
        <h1 class="font-display font-bold text-2xl sm:text-3xl text-navy mb-2">
          Hotel Tidak Ditemukan
        </h1>
        <p class="text-navy-slate mb-6">
          Maaf, properti yang Anda cari tidak tersedia atau tautannya sudah berubah.
        </p>
        <AppButton to="/hotels" variant="primary" size="md">
          ← Kembali ke Daftar Hotel
        </AppButton>
      </AppCard>
    </div>

    <!-- Hotel Detail Content -->
    <template v-else>
      <!-- Breadcrumb / Back Navigation -->
      <div class="flex items-center justify-between flex-wrap gap-3 mb-5">
        <NuxtLink
          :to="backToListRoute"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border-2 border-border-bold shadow-pop-sm font-bold text-sm text-navy hover:bg-sand-alt hover:-translate-x-0.5 transition-all"
        >
          ← Kembali ke Daftar Hotel
        </NuxtLink>

        <div class="text-xs font-bold text-navy-slate flex items-center gap-2 flex-wrap">
          <NuxtLink to="/" class="hover:text-coral">Beranda</NuxtLink>
          <span>/</span>
          <NuxtLink :to="backToListRoute" class="hover:text-coral">Hotel &amp; Resort</NuxtLink>
          <span>/</span>
          <span class="text-navy">{{ hotel.name }}</span>
        </div>
      </div>

      <!-- Hotel Header -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
        <div>
          <div class="flex items-center gap-2 flex-wrap mb-2">
            <AppBadge variant="sky" pop>🏨 {{ hotel.hotelType || hotel.category }}</AppBadge>
            <AppBadge v-if="hotel.chain" variant="turquoise">{{ hotel.chain }}</AppBadge>
            <AppBadge variant="lime">✓ {{ hotel.cancellationPolicy }}</AppBadge>
            <span class="inline-flex items-center gap-1.5 bg-white border-2 border-border-bold shadow-pop-sm rounded-full px-3 py-1 text-xs font-extrabold text-navy">
              <span>⭐ {{ hotel.rating }}/10</span>
              <span class="text-turquoise-dark">{{ ratingLabel }}</span>
              <span class="text-navy-muted font-semibold">• {{ hotel.reviews }}</span>
            </span>
          </div>
          <h1 class="font-display font-bold text-3xl sm:text-4xl text-navy leading-tight">
            {{ hotel.name }}
          </h1>
          <p class="text-sm text-navy-slate font-semibold mt-1 flex items-center gap-2 flex-wrap">
            <span>{{ hotel.stars }}</span>
            <span>•</span>
            <span>📍 {{ hotel.address }}<template v-if="hotel.zip"> {{ hotel.zip }}</template></span>
            <template v-if="hotel.phone">
              <span>•</span>
              <span class="font-mono text-xs text-navy">📞 {{ hotel.phone }}</span>
            </template>
            <template v-if="hotel.airportCode">
              <span>•</span>
              <span class="text-xs font-bold text-turquoise-dark">✈️ {{ hotel.airportCode }}</span>
            </template>
          </p>
        </div>

        <div class="md:text-right shrink-0">
          <div class="text-xs font-bold text-navy-slate uppercase tracking-wider">Mulai dari</div>
          <div class="flex items-baseline md:justify-end gap-1.5">
            <span class="font-mono font-black text-3xl text-coral">
              {{ formatMoney(calcDisplayNightly(hotel.basePrice)) }}
            </span>
            <span class="text-xs font-bold text-navy-slate">/malam</span>
          </div>
          <a href="#rooms" class="inline-block text-xs font-extrabold text-turquoise-dark hover:underline mt-0.5">
            Lihat {{ hotel.rooms.length }} Pilihan Kamar ↓
          </a>
        </div>
      </div>

      <!-- Bento Photo Gallery (Supports 30+ LiteAPI Photos) -->
      <section class="grid grid-cols-1 md:grid-cols-[1.5fr_1fr] gap-3 mb-8">
        <!-- Main Photo -->
        <button
          type="button"
          class="group relative h-[280px] sm:h-[360px] md:h-[420px] rounded-xl overflow-hidden border-[3px] border-border-bold shadow-pop bg-navy cursor-pointer text-left"
          @click="openHotelLightbox(0)"
        >
          <img
            :src="hotel.gallery[0]?.src || hotel.image"
            :alt="hotel.gallery[0]?.caption || hotel.name"
            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          >
          <div class="absolute inset-0 bg-gradient-to-t from-navy/65 via-transparent to-transparent pointer-events-none" />
          <div class="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2">
            <span class="text-white text-xs sm:text-sm font-bold drop-shadow-sm truncate">
              {{ hotel.gallery[0]?.caption }}
            </span>
            <span class="bg-white/95 text-navy border-2 border-border-bold shadow-pop-sm rounded-full px-3 py-1 text-xs font-extrabold whitespace-nowrap">
              📷 Lihat {{ hotel.gallery.length }} Foto
            </span>
          </div>
        </button>

        <!-- Secondary Photo Tiles (2x2 if 5+ photos, stacked if <= 3) -->
        <div
          class="grid gap-3 md:h-[420px]"
          :class="hotel.gallery.length >= 5 ? 'grid-cols-2 grid-rows-2' : 'grid-cols-2 md:grid-cols-1'"
        >
          <button
            v-for="(item, idx) in hotel.gallery.slice(1, hotel.gallery.length >= 5 ? 5 : 3)"
            :key="`${item.src}-${idx}`"
            type="button"
            class="group relative h-[140px] md:h-full rounded-xl overflow-hidden border-[3px] border-border-bold shadow-pop bg-navy cursor-pointer text-left"
            @click="openHotelLightbox(idx + 1)"
          >
            <img
              :src="item.src"
              :alt="item.caption"
              loading="lazy"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            >
            <div
              v-if="hotel.gallery.length > 5 && idx === 3"
              class="absolute inset-0 bg-navy/65 backdrop-blur-[2px] flex items-center justify-center text-white font-display font-bold text-lg"
            >
              +{{ hotel.gallery.length - 5 }} Foto Lainnya
            </div>
            <div
              v-else
              class="absolute inset-0 bg-gradient-to-t from-navy/55 via-transparent to-transparent pointer-events-none"
            />
          </button>
        </div>
      </section>

      <!-- Main 2-Column Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-[1.45fr_0.85fr] gap-7 items-start">
        <!-- Left Column: Info, Facilities, Rooms, Reviews, POI -->
        <div class="flex flex-col gap-6">
          <!-- About Property & Policies -->
          <AppCard variant="pop">
            <h2 class="font-display font-bold text-xl text-navy mb-3">
              🌴 Tentang {{ hotel.name }}
            </h2>

            <div
              v-if="hotel.descriptionHtml"
              class="text-navy-slate text-sm sm:text-[0.95rem] leading-relaxed [&_p]:mb-2.5 [&_strong]:text-navy [&_b]:text-navy [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:mb-2.5"
              v-html="hotel.descriptionHtml"
            />
            <p v-else class="text-navy-slate text-sm sm:text-[0.95rem] leading-relaxed">
              {{ hotel.description }}
            </p>

            <!-- Important Information Callout -->
            <div
              v-if="hotel.importantInformation"
              class="mt-4 bg-coral-tint/70 border-2 border-coral-light rounded-lg p-3.5 flex items-start gap-2.5 text-sm"
            >
              <span class="text-lg shrink-0">⚠️</span>
              <div>
                <div class="font-extrabold text-coral text-xs uppercase tracking-wider mb-0.5">
                  Informasi Penting Properti
                </div>
                <p class="text-navy font-medium text-xs sm:text-sm">
                  {{ hotel.importantInformation }}
                </p>
              </div>
            </div>

            <!-- Structured Policies Grid -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-5 pt-4 border-t-2 border-dashed border-border">
              <div
                v-for="item in policyHighlights"
                :key="item.label"
                class="bg-sand rounded-md border border-border p-3"
              >
                <div class="text-[0.68rem] font-extrabold text-navy-muted uppercase tracking-wider">
                  {{ item.icon }} {{ item.label }}
                </div>
                <div class="font-bold text-navy text-xs sm:text-sm mt-0.5 leading-snug">
                  {{ item.value }}
                </div>
              </div>
            </div>
          </AppCard>

          <!-- Facilities (Expandable for 39+ items) -->
          <AppCard variant="pop">
            <div class="flex items-center justify-between gap-2 mb-3.5">
              <h2 class="font-display font-bold text-xl text-navy">
                ✨ Fasilitas Properti ({{ hotel.facilities.length }})
              </h2>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              <div
                v-for="fac in visibleFacilities"
                :key="fac.label"
                class="flex items-center gap-2.5 bg-sand border-2 border-border rounded-md px-3.5 py-2.5 text-xs sm:text-sm font-bold text-navy"
              >
                <span class="text-base shrink-0">{{ fac.icon }}</span>
                <span class="truncate">{{ fac.label }}</span>
              </div>
            </div>

            <button
              v-if="hotel.facilities.length > 12"
              type="button"
              class="mt-4 px-4 py-2 rounded-full bg-white border-2 border-border-bold shadow-pop-sm text-xs font-extrabold text-navy hover:bg-sky hover:text-white transition-all cursor-pointer"
              @click="showAllFacilities = !showAllFacilities"
            >
              {{ showAllFacilities ? 'Sembunyikan Fasilitas ▲' : `Lihat Semua ${hotel.facilities.length} Fasilitas ▾` }}
            </button>
          </AppCard>

          <!-- Room Selection -->
          <section id="rooms" class="scroll-mt-24">
            <div class="flex items-center justify-between flex-wrap gap-2 mb-3.5">
              <h2 class="font-display font-bold text-2xl text-navy">
                🛏️ Pilihan Tipe Kamar ({{ hotel.rooms.length }})
              </h2>
              <span class="text-xs font-bold text-turquoise-dark">
                {{ nightsCount }} malam • {{ guestRoom.rooms }} kamar
              </span>
            </div>

            <div class="flex flex-col gap-4">
              <article
                v-for="room in hotel.rooms"
                :key="room.id"
                class="bg-white border-2 rounded-xl overflow-hidden transition-all duration-200 cursor-pointer"
                :class="selectedRoomId === room.id
                  ? 'border-coral shadow-pop ring-4 ring-coral/20'
                  : 'border-border-bold shadow-pop-sm hover:shadow-pop'"
                @click="selectedRoomId = room.id"
              >
                <div class="grid grid-cols-1 sm:grid-cols-[215px_1fr]">
                  <!-- Room Photo -->
                  <div class="relative h-[180px] sm:h-full bg-navy border-b-2 sm:border-b-0 sm:border-r-2 border-border-bold overflow-hidden">
                    <img
                      :src="room.image"
                      :alt="room.type"
                      loading="lazy"
                      class="w-full h-full object-cover"
                      @error="handleImgError($event, room.photos?.[0]?.failover)"
                    >
                    <span
                      v-if="selectedRoomId === room.id"
                      class="absolute top-2.5 left-2.5 bg-lime text-white border-2 border-border-bold shadow-pop-sm rounded-full px-2.5 py-0.5 text-[0.68rem] font-extrabold"
                    >
                      ✓ DIPILIH
                    </span>
                    <button
                      v-if="room.photos && room.photos.length > 0"
                      type="button"
                      class="absolute bottom-2.5 right-2.5 bg-navy/80 backdrop-blur-sm text-white text-[0.68rem] font-extrabold px-2.5 py-1 rounded-full border border-white/25 hover:bg-sky cursor-pointer transition-all"
                      @click.stop="openRoomGallery(room)"
                    >
                      📷 {{ room.photos.length }} Foto
                    </button>
                  </div>

                  <!-- Room Details -->
                  <div class="p-4 flex flex-col justify-between gap-3">
                    <div>
                      <div class="flex items-start justify-between gap-2 flex-wrap">
                        <h3 class="font-display font-extrabold text-lg text-navy leading-snug">
                          {{ room.type }}
                        </h3>
                        <span
                          v-for="v in (room.views || [])"
                          :key="v"
                          class="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-sky-tint text-sky-dark border border-sky-light whitespace-nowrap"
                        >
                          🌆 {{ v }}
                        </span>
                      </div>

                      <div class="text-xs text-navy-slate font-semibold mt-1 flex items-center gap-2 flex-wrap">
                        <span>📐 {{ room.size }}</span>
                        <span>•</span>
                        <span>🛏️ {{ room.bedType }}</span>
                        <span>•</span>
                        <span>👥 {{ room.maxGuests }}</span>
                      </div>

                      <p class="text-xs text-navy font-bold mt-2">
                        ✓ {{ room.inclusion }}
                      </p>

                      <div class="flex flex-wrap gap-1.5 mt-2">
                        <span
                          v-for="p in room.perks"
                          :key="p"
                          class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-sand border border-border text-navy-slate"
                        >
                          {{ p }}
                        </span>
                        <span class="text-[11px] font-bold px-2 py-0.5 rounded-full bg-lime-tint text-lime-dark border border-emerald-300">
                          ✓ {{ room.cancellation }}
                        </span>
                      </div>

                      <!-- Toggle Room Full Description & Amenities -->
                      <button
                        v-if="room.descriptionHtml || (room.roomAmenities && room.roomAmenities.length > 0)"
                        type="button"
                        class="mt-2.5 text-xs font-extrabold text-sky-dark hover:underline cursor-pointer"
                        @click.stop="toggleRoomDetails(room.id)"
                      >
                        {{ expandedRoomDetails[room.id]
                          ? 'Sembunyikan Detail Kamar ▲'
                          : `Detail & Fasilitas Kamar (${room.roomAmenities?.length || 0}) ▾` }}
                      </button>
                    </div>

                    <div class="pt-3 border-t-2 border-dashed border-border flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                      <div>
                        <div v-if="room.originalBasePrice && room.originalBasePrice > room.basePrice" class="font-mono text-xs text-navy-muted line-through">
                          {{ formatMoney(calcDisplayNightly(room.originalBasePrice)) }}
                        </div>
                        <div class="flex items-baseline gap-1">
                          <span class="font-mono font-black text-xl text-coral">
                            {{ formatMoney(calcDisplayNightly(room.basePrice)) }}
                          </span>
                          <span class="text-xs font-semibold text-navy-slate">/malam</span>
                        </div>
                        <div class="text-[0.7rem] text-navy-muted font-medium">
                          Termasuk pajak 21%
                        </div>
                      </div>

                      <div class="flex gap-2">
                        <AppButton
                          :variant="selectedRoomId === room.id ? 'turquoise' : 'outline'"
                          size="sm"
                          @click.stop="selectedRoomId = room.id"
                        >
                          {{ selectedRoomId === room.id ? 'Terpilih ✓' : 'Pilih Kamar' }}
                        </AppButton>
                        <AppButton
                          variant="primary"
                          size="sm"
                          @click.stop="goToBooking(room.id)"
                        >
                          Pesan ➔
                        </AppButton>
                      </div>
                    </div>
                  </div>
                </div>

                <!-- Expanded Room Amenities & Description -->
                <div
                  v-if="expandedRoomDetails[room.id]"
                  class="bg-sand-alt border-t-2 border-dashed border-border p-4"
                  @click.stop
                >
                  <div
                    v-if="room.descriptionHtml"
                    class="text-xs sm:text-sm text-navy-slate leading-relaxed mb-3 [&_p]:mb-1.5 [&_strong]:text-navy [&_b]:text-navy"
                    v-html="room.descriptionHtml"
                  />
                  <div v-if="room.roomAmenities && room.roomAmenities.length > 0">
                    <div class="text-[0.72rem] font-extrabold text-navy uppercase tracking-wider mb-2">
                      Fasilitas Kamar ({{ room.roomAmenities.length }})
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                      <span
                        v-for="amenity in room.roomAmenities"
                        :key="amenity"
                        class="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white border border-border-bold/20 text-navy"
                      >
                        ✓ {{ amenity }}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            </div>
          </section>

          <!-- Guest Reviews Sentiment Analysis (LiteAPI sentiment_analysis) -->
          <AppCard v-if="hotel.sentimentAnalysis" variant="pop">
            <div class="flex items-center justify-between flex-wrap gap-3 mb-4 pb-3.5 border-b-2 border-dashed border-border">
              <div>
                <h2 class="font-display font-bold text-xl text-navy">
                  💬 Ringkasan Ulasan Tamu
                </h2>
                <p class="text-xs text-navy-slate mt-0.5">
                  Dirangkum dari {{ hotel.reviews }} tamu terverifikasi.
                </p>
              </div>
              <div class="flex items-center gap-3 bg-lime-tint border-2 border-lime rounded-xl px-4 py-2 shadow-pop-sm">
                <span class="font-mono font-black text-2xl text-lime-dark">{{ hotel.rating }}</span>
                <div class="text-xs leading-tight">
                  <div class="font-extrabold text-navy">{{ ratingLabel }}</div>
                  <div class="text-navy-slate font-semibold">/ 10 skor</div>
                </div>
              </div>
            </div>

            <!-- Category Score Bars -->
            <div
              v-if="hotel.sentimentAnalysis.categories?.length"
              class="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-5"
            >
              <div
                v-for="cat in hotel.sentimentAnalysis.categories"
                :key="cat.name"
                class="bg-sand border border-border rounded-lg p-3"
              >
                <div class="flex items-center justify-between gap-2 mb-1.5">
                  <span class="font-extrabold text-xs text-navy">{{ cat.name }}</span>
                  <span class="font-mono font-black text-xs text-navy">{{ cat.rating }}/10</span>
                </div>
                <div class="w-full h-2.5 bg-white border border-border-bold/25 rounded-full overflow-hidden mb-1.5">
                  <div
                    class="h-full rounded-full transition-all"
                    :class="getSentimentBarColor(cat.rating)"
                    :style="{ width: `${Math.min(100, Math.max(0, cat.rating * 10))}%` }"
                  />
                </div>
                <p class="text-[0.72rem] text-navy-slate leading-snug">
                  {{ cat.description }}
                </p>
              </div>
            </div>

            <!-- Pros & Cons -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div class="bg-lime-tint/70 border-2 border-emerald-300 rounded-lg p-3.5">
                <div class="font-extrabold text-xs text-lime-dark uppercase tracking-wider mb-2">
                  👍 Yang Disukai Tamu
                </div>
                <ul class="flex flex-col gap-1.5 text-xs font-semibold text-navy">
                  <li v-for="pro in hotel.sentimentAnalysis.pros" :key="pro" class="flex items-start gap-1.5">
                    <span class="text-lime-dark shrink-0">✓</span>
                    <span>{{ pro }}</span>
                  </li>
                </ul>
              </div>

              <div class="bg-coral-tint/60 border-2 border-coral-light rounded-lg p-3.5">
                <div class="font-extrabold text-xs text-coral uppercase tracking-wider mb-2">
                  💡 Perlu Diperhatikan
                </div>
                <ul class="flex flex-col gap-1.5 text-xs font-semibold text-navy">
                  <li v-for="con in hotel.sentimentAnalysis.cons" :key="con" class="flex items-start gap-1.5">
                    <span class="text-coral shrink-0">•</span>
                    <span>{{ con }}</span>
                  </li>
                </ul>
              </div>
            </div>
          </AppCard>

          <!-- Nearby Places (LiteAPI poi + Google Maps Link) -->
          <AppCard variant="pop">
            <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
              <div>
                <h2 class="font-display font-bold text-xl text-navy">
                  📍 Lokasi &amp; Tempat Menarik Sekitar
                </h2>
                <p class="text-xs text-navy-slate font-semibold mt-0.5">
                  {{ hotel.address }}<template v-if="hotel.zip"> {{ hotel.zip }}</template>
                </p>
              </div>
              <a
                v-if="googleMapsUrl"
                :href="googleMapsUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white border-2 border-border-bold shadow-pop-sm text-xs font-extrabold text-sky-dark hover:bg-sky hover:text-white transition-all"
              >
                🗺️ Buka di Google Maps ↗
              </a>
            </div>

            <div v-if="hotel.poi && hotel.poi.length > 0" class="flex flex-col gap-2">
              <div
                v-for="place in visiblePoi"
                :key="place.name"
                class="flex items-center justify-between gap-3 bg-sand border border-border rounded-md px-3.5 py-2.5 text-sm"
              >
                <div class="flex items-center gap-2 min-w-0">
                  <span class="shrink-0">{{ getPoiIcon(place.category) }}</span>
                  <span class="font-bold text-navy truncate">{{ place.name }}</span>
                  <span
                    v-if="place.importance === 'iconic'"
                    class="text-[0.62rem] font-extrabold uppercase px-2 py-0.5 rounded-full bg-sky text-white shrink-0"
                  >
                    Iconic
                  </span>
                </div>
                <span class="font-mono text-xs font-bold text-turquoise-dark whitespace-nowrap shrink-0">
                  {{ formatDistanceKm(place.distanceKm) }}
                </span>
              </div>

              <button
                v-if="hotel.poi.length > 6"
                type="button"
                class="mt-2 self-start px-4 py-1.5 rounded-full bg-white border-2 border-border-bold shadow-pop-sm text-xs font-extrabold text-navy hover:bg-sky hover:text-white transition-all cursor-pointer"
                @click="showAllPoi = !showAllPoi"
              >
                {{ showAllPoi ? 'Sembunyikan Lokasi ▲' : `Lihat Semua ${hotel.poi.length} Lokasi ▾` }}
              </button>
            </div>

            <div v-else class="flex flex-col gap-2">
              <div
                v-for="place in hotel.nearbyPlaces"
                :key="place.name"
                class="flex items-center justify-between gap-3 bg-sand border border-border rounded-md px-3.5 py-2.5 text-sm"
              >
                <span class="font-bold text-navy">🧭 {{ place.name }}</span>
                <span class="font-mono text-xs font-bold text-turquoise-dark whitespace-nowrap">
                  {{ place.distance }}
                </span>
              </div>
            </div>
          </AppCard>
        </div>

        <!-- Right Column: Sticky Direct Booking Summary -->
        <aside class="lg:sticky lg:top-24 bg-white border-[3px] border-border-bold rounded-xl shadow-[8px_8px_0px_#0F2942] p-5 flex flex-col gap-4">
          <div class="flex items-center justify-between gap-2 pb-3 border-b-2 border-dashed border-border">
            <div class="min-w-0">
              <div class="text-[0.7rem] font-extrabold text-turquoise-dark uppercase tracking-wider">
                Ringkasan Reservasi
              </div>
              <div class="font-display font-bold text-lg text-navy leading-snug truncate">
                {{ selectedRoom?.type }}
              </div>
            </div>
            <AppBadge variant="lime">{{ nightsCount }} Malam</AppBadge>
          </div>

          <div class="flex flex-col gap-3">
            <FormDatepicker
              v-model="dateRange"
              mode="range"
              label="📅 Check-in – Check-out"
              class="!mb-0"
            />
            <FormGuestRoom
              v-model="guestRoom"
              label="🛏️ Tamu & Kamar"
              class="!mb-0"
            />
          </div>

          <!-- Transparent Price Breakdown -->
          <div class="bg-sand border-2 border-border rounded-md p-3.5 flex flex-col gap-2 text-sm">
            <div class="flex justify-between items-center gap-2 text-navy-slate">
              <span>{{ formatMoney(selectedRoom?.basePrice || 0) }} × {{ nightsCount }} malam × {{ guestRoom.rooms }} kamar</span>
              <span class="font-mono font-bold text-navy">{{ formatMoney(roomSubtotal) }}</span>
            </div>
            <div class="flex justify-between items-center gap-2 text-navy-slate pb-2 border-b border-dashed border-border">
              <span>Pajak &amp; layanan (21%)</span>
              <span class="font-mono font-bold text-navy">{{ formatMoney(taxAmount) }}</span>
            </div>
            <div class="flex justify-between items-baseline gap-2 pt-1">
              <span class="font-extrabold text-navy">Total Harga</span>
              <span class="font-mono font-black text-2xl text-coral">{{ formatMoney(grandTotal) }}</span>
            </div>
            <div class="text-[0.72rem] text-lime-dark font-bold">
              ✓ Harga final transparan tanpa biaya tambahan saat check-in.
            </div>
          </div>

          <AppButton variant="primary" size="lg" block @click="goToBooking()">
            ⚡ Pesan Sekarang ➔
          </AppButton>

          <p class="text-[0.72rem] text-center text-navy-muted font-medium">
            Konfirmasi instan • Opsi pembatalan fleksibel sesuai kebijakan kamar.
          </p>
        </aside>
      </div>

      <!-- Lightbox Modal with Thumbnail Strip -->
      <AppModal
        v-model="isLightboxOpen"
        badge-text="📷 GALERI FOTO"
        badge-variant="sky"
        :title="lightboxTitle"
        :subtitle="lightboxItems[activeGalleryIdx]?.caption"
        max-width="860px"
      >
        <div class="flex flex-col gap-3">
          <div class="relative rounded-lg overflow-hidden border-2 border-border-bold bg-navy">
            <img
              :src="lightboxItems[activeGalleryIdx]?.src"
              :alt="lightboxItems[activeGalleryIdx]?.caption"
              class="w-full max-h-[58vh] object-cover"
              @error="handleImgError($event, lightboxItems[activeGalleryIdx]?.failover)"
            >
            <button
              v-if="lightboxItems.length > 1"
              type="button"
              class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 text-navy border-2 border-border-bold shadow-pop-sm font-black flex items-center justify-center hover:bg-sky hover:text-white cursor-pointer"
              aria-label="Foto sebelumnya"
              @click="prevLightboxPhoto"
            >
              ❮
            </button>
            <button
              v-if="lightboxItems.length > 1"
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 text-navy border-2 border-border-bold shadow-pop-sm font-black flex items-center justify-center hover:bg-sky hover:text-white cursor-pointer"
              aria-label="Foto berikutnya"
              @click="nextLightboxPhoto"
            >
              ❯
            </button>
          </div>

          <!-- Scrollable Thumbnail Strip -->
          <div v-if="lightboxItems.length > 1" class="flex gap-2 overflow-x-auto pb-1">
            <button
              v-for="(thumb, idx) in lightboxItems"
              :key="`${thumb.src}-${idx}`"
              type="button"
              class="w-16 h-12 rounded-md overflow-hidden border-2 shrink-0 cursor-pointer transition-all"
              :class="activeGalleryIdx === idx ? 'border-coral ring-2 ring-coral/40 scale-105' : 'border-border opacity-70 hover:opacity-100'"
              :aria-label="`Tampilkan foto ${idx + 1}`"
              @click="activeGalleryIdx = idx"
            >
              <img
                :src="thumb.src"
                :alt="thumb.caption"
                loading="lazy"
                class="w-full h-full object-cover"
                @error="handleImgError($event, thumb.failover)"
              >
            </button>
          </div>
        </div>

        <template #footer="{ close }">
          <span class="text-xs font-extrabold text-navy-slate mr-auto">
            Foto {{ activeGalleryIdx + 1 }} / {{ lightboxItems.length }}
          </span>
          <AppButton variant="outline" size="sm" @click="close">✕ Tutup</AppButton>
        </template>
      </AppModal>
    </template>
  </main>
</template>
