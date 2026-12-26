<script setup lang="ts">
import type { DateRange } from '~/components/FormDatepicker.vue'
import type { GuestRoomValue } from '~/components/FormGuestRoom.vue'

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
const taxMode = ref<'base' | 'net'>(route.query.tax === 'base' ? 'base' : 'net')
const taxModeOptions = [
  { value: 'base', label: 'Harga Dasar / Malam' },
  { value: 'net', label: 'Harga Final (+Pajak 21%)' }
]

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
  return taxMode.value === 'net' ? Math.round(basePrice * 1.21) : basePrice
}

const roomSubtotal = computed(() => {
  if (!selectedRoom.value) return 0
  return selectedRoom.value.basePrice * nightsCount.value * guestRoom.value.rooms
})

const taxAmount = computed(() => Math.round(roomSubtotal.value * 0.21))
const grandTotal = computed(() => roomSubtotal.value + taxAmount.value)

const backToListRoute = computed(() => ({
  path: '/hotels',
  query: {
    checkIn: dateRange.value.start,
    checkOut: dateRange.value.end,
    adults: String(guestRoom.value.adults),
    children: String(guestRoom.value.children),
    rooms: String(guestRoom.value.rooms),
    tax: taxMode.value
  }
}))

// Lightbox State
const isLightboxOpen = ref(false)
const activeGalleryIdx = ref(0)

function openLightbox(idx: number) {
  activeGalleryIdx.value = idx
  isLightboxOpen.value = true
}

function prevLightboxPhoto() {
  if (!hotel.value) return
  const len = hotel.value.gallery.length
  activeGalleryIdx.value = (activeGalleryIdx.value - 1 + len) % len
}

function nextLightboxPhoto() {
  if (!hotel.value) return
  const len = hotel.value.gallery.length
  activeGalleryIdx.value = (activeGalleryIdx.value + 1) % len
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
      rooms: String(guestRoom.value.rooms),
      tax: taxMode.value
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
            <AppBadge variant="sky" pop>🏨 {{ hotel.category }}</AppBadge>
            <AppBadge variant="lime">✓ {{ hotel.cancellationPolicy }}</AppBadge>
            <span class="inline-flex items-center gap-1 bg-white border-2 border-border-bold shadow-pop-sm rounded-full px-3 py-1 text-xs font-extrabold text-navy">
              ⭐ {{ hotel.rating }} • {{ hotel.reviews }}
            </span>
          </div>
          <h1 class="font-display font-bold text-3xl sm:text-4xl text-navy leading-tight">
            {{ hotel.name }}
          </h1>
          <p class="text-sm text-navy-slate font-semibold mt-1">
            {{ hotel.stars }} • 📍 {{ hotel.address }}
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

      <!-- Bento Photo Gallery -->
      <section class="grid grid-cols-1 md:grid-cols-[1.65fr_1fr] gap-3 mb-8">
        <!-- Main Photo -->
        <button
          type="button"
          class="group relative h-[280px] sm:h-[360px] md:h-[420px] rounded-xl overflow-hidden border-[3px] border-border-bold shadow-pop bg-navy cursor-pointer text-left"
          @click="openLightbox(0)"
        >
          <img
            :src="hotel.gallery[0]?.src || hotel.image"
            :alt="hotel.gallery[0]?.caption || hotel.name"
            class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          >
          <div class="absolute inset-0 bg-gradient-to-t from-navy/65 via-transparent to-transparent pointer-events-none" />
          <div class="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2">
            <span class="text-white text-xs sm:text-sm font-bold drop-shadow-sm">
              {{ hotel.gallery[0]?.caption }}
            </span>
            <span class="bg-white/95 text-navy border-2 border-border-bold shadow-pop-sm rounded-full px-3 py-1 text-xs font-extrabold whitespace-nowrap">
              📷 Lihat {{ hotel.gallery.length }} Foto
            </span>
          </div>
        </button>

        <!-- Secondary Stacked Photos -->
        <div class="grid grid-cols-2 md:grid-cols-1 gap-3 md:h-[420px]">
          <button
            v-for="(item, idx) in hotel.gallery.slice(1, 3)"
            :key="item.src"
            type="button"
            class="group relative h-[150px] md:h-full rounded-xl overflow-hidden border-[3px] border-border-bold shadow-pop bg-navy cursor-pointer text-left"
            @click="openLightbox(idx + 1)"
          >
            <img
              :src="item.src"
              :alt="item.caption"
              class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            >
            <div class="absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-transparent pointer-events-none" />
            <span class="absolute bottom-2.5 left-3 right-3 text-white text-[0.72rem] font-bold drop-shadow-sm line-clamp-1">
              {{ item.caption }}
            </span>
          </button>
        </div>
      </section>

      <!-- Main 2-Column Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-[1.45fr_0.85fr] gap-7 items-start">
        <!-- Left Column: Info, Facilities, Rooms, Nearby -->
        <div class="flex flex-col gap-6">
          <!-- About Property -->
          <AppCard variant="pop">
            <h2 class="font-display font-bold text-xl text-navy mb-2.5">
              🌴 Tentang {{ hotel.name }}
            </h2>
            <p class="text-navy-slate text-sm sm:text-[0.95rem] leading-relaxed">
              {{ hotel.description }}
            </p>

            <div class="flex flex-wrap gap-2 mt-4">
              <span
                v-for="perk in hotel.perks"
                :key="perk"
                class="inline-flex items-center text-xs font-bold px-3 py-1 rounded-full bg-turquoise-tint text-turquoise-dark border border-turquoise-light"
              >
                ✓ {{ perk }}
              </span>
            </div>

            <div class="grid grid-cols-2 gap-3 mt-5 pt-4 border-t-2 border-dashed border-border">
              <div class="bg-sand rounded-md border border-border p-3">
                <div class="text-[0.7rem] font-extrabold text-navy-muted uppercase tracking-wider">Check-in</div>
                <div class="font-mono font-extrabold text-navy text-base mt-0.5">{{ hotel.checkInTime }}</div>
              </div>
              <div class="bg-sand rounded-md border border-border p-3">
                <div class="text-[0.7rem] font-extrabold text-navy-muted uppercase tracking-wider">Check-out</div>
                <div class="font-mono font-extrabold text-navy text-base mt-0.5">{{ hotel.checkOutTime }}</div>
              </div>
            </div>
          </AppCard>

          <!-- Facilities -->
          <AppCard variant="pop">
            <h2 class="font-display font-bold text-xl text-navy mb-3.5">
              ✨ Fasilitas Unggulan
            </h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              <div
                v-for="fac in hotel.facilities"
                :key="fac.label"
                class="flex items-center gap-2.5 bg-sand border-2 border-border rounded-md px-3.5 py-2.5 text-sm font-bold text-navy"
              >
                <span class="text-lg">{{ fac.icon }}</span>
                <span>{{ fac.label }}</span>
              </div>
            </div>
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
                class="bg-white border-2 rounded-xl overflow-hidden grid grid-cols-1 sm:grid-cols-[200px_1fr] transition-all duration-200 cursor-pointer"
                :class="selectedRoomId === room.id
                  ? 'border-coral shadow-pop ring-4 ring-coral/20'
                  : 'border-border-bold shadow-pop-sm hover:shadow-pop'"
                @click="selectedRoomId = room.id"
              >
                <!-- Room Photo -->
                <div class="relative h-[165px] sm:h-full bg-navy border-b-2 sm:border-b-0 sm:border-r-2 border-border-bold overflow-hidden">
                  <img
                    :src="room.image"
                    :alt="room.type"
                    class="w-full h-full object-cover"
                  >
                  <span
                    v-if="selectedRoomId === room.id"
                    class="absolute top-2.5 left-2.5 bg-lime text-white border-2 border-border-bold shadow-pop-sm rounded-full px-2.5 py-0.5 text-[0.68rem] font-extrabold"
                  >
                    ✓ DIPILIH
                  </span>
                </div>

                <!-- Room Details -->
                <div class="p-4 flex flex-col justify-between gap-3">
                  <div>
                    <h3 class="font-display font-extrabold text-lg text-navy leading-snug">
                      {{ room.type }}
                    </h3>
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
                        {{ taxMode === 'net' ? 'Termasuk pajak 21%' : 'Belum termasuk pajak 21%' }}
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
              </article>
            </div>
          </section>

          <!-- Nearby Places -->
          <AppCard variant="pop">
            <h2 class="font-display font-bold text-xl text-navy mb-3">
              📍 Lokasi &amp; Sekitar Properti
            </h2>
            <p class="text-xs text-navy-slate font-semibold mb-3.5">
              {{ hotel.address }}
            </p>
            <div class="flex flex-col gap-2">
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
            <div>
              <div class="text-[0.7rem] font-extrabold text-turquoise-dark uppercase tracking-wider">
                Ringkasan Reservasi
              </div>
              <div class="font-display font-bold text-lg text-navy leading-snug">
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
            <FormSelect
              v-model="taxMode"
              :options="taxModeOptions"
              label="🧾 Mode Harga"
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

      <!-- Lightbox Modal -->
      <AppModal
        v-model="isLightboxOpen"
        badge-text="📷 GALERI FOTO"
        badge-variant="sky"
        :title="hotel.name"
        :subtitle="hotel.gallery[activeGalleryIdx]?.caption"
        max-width="820px"
      >
        <div class="relative rounded-lg overflow-hidden border-2 border-border-bold bg-navy">
          <img
            :src="hotel.gallery[activeGalleryIdx]?.src"
            :alt="hotel.gallery[activeGalleryIdx]?.caption"
            class="w-full max-h-[60vh] object-cover"
          >
          <button
            v-if="hotel.gallery.length > 1"
            type="button"
            class="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 text-navy border-2 border-border-bold shadow-pop-sm font-black flex items-center justify-center hover:bg-sky hover:text-white cursor-pointer"
            aria-label="Foto sebelumnya"
            @click="prevLightboxPhoto"
          >
            ❮
          </button>
          <button
            v-if="hotel.gallery.length > 1"
            type="button"
            class="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 text-navy border-2 border-border-bold shadow-pop-sm font-black flex items-center justify-center hover:bg-sky hover:text-white cursor-pointer"
            aria-label="Foto berikutnya"
            @click="nextLightboxPhoto"
          >
            ❯
          </button>
        </div>

        <template #footer="{ close }">
          <span class="text-xs font-extrabold text-navy-slate mr-auto">
            Foto {{ activeGalleryIdx + 1 }} dari {{ hotel.gallery.length }}
          </span>
          <AppButton variant="outline" size="sm" @click="close">✕ Tutup</AppButton>
        </template>
      </AppModal>
    </template>
  </main>
</template>
