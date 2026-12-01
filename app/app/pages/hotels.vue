<script setup lang="ts">
const { formatMoney } = useCurrency()
const { showToast } = useToast()

useHead({
  title: 'Bandingkan Harga Hotel & Villa di Bali — MadTravel Metasearch'
})

// Search Bar State
const destination = ref('Bali (Uluwatu, Canggu, Ubud)')
const dateRange = ref('18 Des – 21 Des 2026')
const guests = ref('2 Dewasa • 1 Kamar')
const taxMode = ref<'base' | 'net'>('net')

// Filter & Map Selection State
const activeFilter = ref<'all' | 'pool' | 'breakfast' | 'beach'>('all')
const activeHotelId = ref<string>('ht-1')
const isRoomModalOpen = ref(false)
const modalHotelId = ref<string>('ht-1')

interface RawHotel {
  id: string
  name: string
  area: string
  stars: string
  rating: string
  reviews: string
  emoji: string
  gradient: string
  tags: ('pool' | 'breakfast' | 'beach')[]
  perks: string[]
  mapPos: { top: string; left: string }
  otas: {
    name: string
    basePrice: number
    note: string
    best?: boolean
  }[]
  rooms: {
    type: string
    agoda: number
    traveloka: number
    booking: number
    inclusion: string
  }[]
}

const hotelsCatalog: RawHotel[] = [
  {
    id: 'ht-1',
    name: 'The Kayon Jungle Resort',
    area: 'Payangan, Ubud • Tepi Lembah Tropis',
    stars: '⭐⭐⭐⭐⭐',
    rating: '4.96',
    reviews: '3.420 ulasan',
    emoji: '🌴🏊‍♂️',
    gradient: 'linear-gradient(135deg, #00B4A2 0%, #0F2942 100%)',
    tags: ['pool', 'breakfast'],
    perks: ['Gratis Sarapan Floating', 'Infinity Pool 3 Tingkat', 'Pembatalan Gratis'],
    mapPos: { top: '24%', left: '52%' },
    otas: [
      { name: 'Agoda', basePrice: 2450000, note: 'Gratis Sarapan + Cashback', best: true },
      { name: 'Booking.com', basePrice: 2790000, note: 'Bayar saat Check-in' },
      { name: 'Traveloka', basePrice: 2680000, note: 'Kupon EPIC Sale' }
    ],
    rooms: [
      { type: 'Kayon Premier Suite', agoda: 2450000, traveloka: 2680000, booking: 2790000, inclusion: 'Sarapan 2 Orang + Afternoon Tea' },
      { type: 'Jungle Pool Villa (Private Pool)', agoda: 3690000, traveloka: 3850000, booking: 4120000, inclusion: 'Private Infinity Pool + Butler 24 Jam' }
    ]
  },
  {
    id: 'ht-2',
    name: 'Potato Head Suites & Studios',
    area: 'Seminyak & Petitenget • Akses Langsung Pantai',
    stars: '⭐⭐⭐⭐⭐',
    rating: '4.91',
    reviews: '5.180 ulasan',
    emoji: '🏖️🍹',
    gradient: 'linear-gradient(135deg, #FF5A36 0%, #0EA5E9 100%)',
    tags: ['beach', 'breakfast'],
    perks: ['Akses VIP Beach Club', 'Zero-Waste Luxury', 'Welcome Sunset Cocktail'],
    mapPos: { top: '56%', left: '28%' },
    otas: [
      { name: 'Traveloka', basePrice: 2890000, note: 'Termasuk Daybed Beach Club', best: true },
      { name: 'Tiket.com', basePrice: 3120000, note: 'Gratis Sarapan Pagi' },
      { name: 'Agoda', basePrice: 3350000, note: 'Free Cancellation' }
    ],
    rooms: [
      { type: 'Sunrise Studio King', agoda: 3350000, traveloka: 2890000, booking: 3250000, inclusion: 'Gratis Masuk Beach Club + Sarapan' },
      { type: 'Bamboo Pool Suite', agoda: 4650000, traveloka: 4390000, booking: 4800000, inclusion: 'Private Plunge Pool + Sunset Drink' }
    ]
  },
  {
    id: 'ht-3',
    name: 'Uluwatu Cliff Ocean Villa',
    area: 'Pecatu, Uluwatu • Tebing Laut Samudra Hindia',
    stars: '⭐⭐⭐⭐⭐',
    rating: '4.94',
    reviews: '2.190 ulasan',
    emoji: '🌅🌊',
    gradient: 'linear-gradient(135deg, #4F46E5 0%, #00B4A2 100%)',
    tags: ['pool', 'beach', 'breakfast'],
    perks: ['Private Cliff Pool', 'Shuttle Gratis ke Pantai Padang-Padang', 'Sarapan di Villa'],
    mapPos: { top: '78%', left: '38%' },
    otas: [
      { name: 'Tiket.com', basePrice: 1950000, note: 'Flash Deal Hemat 28%!', best: true },
      { name: 'Agoda', basePrice: 2240000, note: 'Termasuk Sarapan' },
      { name: 'Booking.com', basePrice: 2590000, note: 'Genius Discount Lv.2' }
    ],
    rooms: [
      { type: 'One-Bedroom Ocean Pool Villa', agoda: 2240000, traveloka: 2150000, booking: 1950000, inclusion: 'Private Pool + Sarapan Terapung' },
      { type: 'Two-Bedroom Family Cliff Residence', agoda: 3890000, traveloka: 3750000, booking: 3600000, inclusion: 'Untuk 4 Dewasa + BBQ Seafood Gratis' }
    ]
  },
  {
    id: 'ht-4',
    name: 'Canggu Tropical Surf Resort',
    area: 'Batu Bolong, Canggu • 100m dari Pantai Surf',
    stars: '⭐⭐⭐⭐',
    rating: '4.85',
    reviews: '4.090 ulasan',
    emoji: '🏄‍♂️🥥',
    gradient: 'linear-gradient(135deg, #10B981 0%, #0284C7 100%)',
    tags: ['beach'],
    perks: ['Co-Working Space Cepat', 'Lagoon Pool Luas', 'Sewa Papan Surf Gratis'],
    mapPos: { top: '48%', left: '22%' },
    otas: [
      { name: 'Agoda', basePrice: 1120000, note: 'Diskon Member Rahasia', best: true },
      { name: 'Traveloka', basePrice: 1250000, note: 'Bisa Bayar saat Check-In' },
      { name: 'Trip.com', basePrice: 1340000, note: 'Gratis Kopi Pagi' }
    ],
    rooms: [
      { type: 'Tropical Lagoon Access Room', agoda: 1120000, traveloka: 1250000, booking: 1340000, inclusion: 'Akses Kolam Langsung dari Teras' },
      { type: 'Roof Deck Surf Loft', agoda: 1490000, traveloka: 1580000, booking: 1620000, inclusion: 'Balkon Sunset + Gratis Kursus Surf 1 Jam' }
    ]
  }
]

function calcPrice(basePrice: number) {
  return taxMode.value === 'net' ? Math.round(basePrice * 1.21) : basePrice
}

const filteredHotels = computed(() => {
  if (activeFilter.value === 'all') return hotelsCatalog
  return hotelsCatalog.filter(h => h.tags.includes(activeFilter.value as 'pool' | 'breakfast' | 'beach'))
})

const selectedMapHotel = computed(() => {
  return hotelsCatalog.find(h => h.id === activeHotelId.value) || hotelsCatalog[0]
})

const modalHotel = computed(() => {
  return hotelsCatalog.find(h => h.id === modalHotelId.value) || hotelsCatalog[0]
})

function openRoomModal(hotelId: string) {
  modalHotelId.value = hotelId
  isRoomModalOpen.value = true
}

function selectHotelFromMap(hotelId: string) {
  activeHotelId.value = hotelId
  if (import.meta.client) {
    const el = document.getElementById(`hotel-card-${hotelId}`)
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }
}

function getBestRoomOta(room: RawHotel['rooms'][number]) {
  const entries = [
    { name: 'Agoda', ota: 'agoda', price: calcPrice(room.agoda) },
    { name: 'Traveloka', ota: 'traveloka', price: calcPrice(room.traveloka) },
    { name: 'Booking.com', ota: 'booking', price: calcPrice(room.booking) }
  ]
  const minPrice = Math.min(...entries.map(e => e.price))
  return entries.map(e => ({ ...e, isBest: e.price === minPrice }))
}
</script>

<template>
  <main class="container mx-auto px-4 pt-6 pb-16">
    <!-- Hotel Search Bar -->
    <div class="bg-white border-[3px] border-border-bold rounded-xl shadow-[8px_8px_0px_#0F2942] px-5 py-4">
      <form @submit.prevent="showToast('Memindai Tarif Kamar...', 'Harga terbaru dari Agoda, Booking.com, Traveloka & Tiket.com berhasil diperbarui!', 'turquoise')">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1.6fr_1.2fr_1.1fr_1fr_auto] gap-3 items-stretch">
          <SearchField
            v-model="destination"
            label="🏖️ Destinasi / Nama Properti"
            sub-text="1.420 properti dibandingkan"
          />

          <SearchField
            v-model="dateRange"
            label="📅 Check-In – Check-Out"
            sub-text="3 Malam • Peak Season Deal"
          />

          <SearchField
            v-model="guests"
            label="🛏️ Tamu & Kamar"
            sub-text="Tampilkan harga total / per malam"
          />

          <div class="bg-sand border-2 border-border rounded-md px-3.5 py-2.5 flex flex-col justify-between transition-all duration-200 focus-within:bg-white focus-within:border-border-bold focus-within:shadow-pop-sm">
            <label for="tax-mode-select" class="text-[0.72rem] font-extrabold text-navy-slate uppercase tracking-wider mb-1">
              🧾 Mode Tampilan Harga
            </label>
            <select
              id="tax-mode-select"
              v-model="taxMode"
              class="w-full bg-transparent border-none outline-none font-bold text-[0.92rem] text-navy cursor-pointer"
              @change="showToast('Mode Pajak Diubah', 'Seluruh tarif hotel & pin peta telah disesuaikan.', 'sky')"
            >
              <option value="base">Harga Dasar / Malam</option>
              <option value="net">Harga Final (+Pajak 21%)</option>
            </select>
            <div class="text-[0.75rem] text-lime-dark font-bold mt-0.5 truncate">
              Anti Jebakan Pajak OTA!
            </div>
          </div>

          <AppButton type="submit" variant="primary" class="h-full min-h-[62px]">
            🔍 Cari Hotel
          </AppButton>
        </div>
      </form>
    </div>

    <!-- Quick Filter Chips -->
    <div class="flex items-center justify-between flex-wrap gap-3 mt-5 px-4 py-3.5 bg-white border-2 border-border-bold rounded-lg shadow-pop-sm">
      <div class="flex items-center gap-2 flex-wrap">
        <span class="font-extrabold text-[0.85rem] text-navy mr-1">⚡ Filter Cepat:</span>
        <button
          v-for="chip in [
            { id: 'all', label: '🌟 Semua Properti (4)' },
            { id: 'pool', label: '🏊 Private Pool Villa' },
            { id: 'breakfast', label: '🥐 Gratis Sarapan' },
            { id: 'beach', label: '🌊 Tepi Pantai' }
          ]"
          :key="chip.id"
          type="button"
          class="px-3.5 py-1.5 rounded-full border-2 font-bold text-[0.82rem] cursor-pointer transition-all duration-200 ease-bounce"
          :class="activeFilter === chip.id
            ? 'bg-sky text-white border-border-bold shadow-pop-sm'
            : 'bg-sand border-border text-navy hover:border-border-bold'"
          @click="activeFilter = chip.id as typeof activeFilter"
        >
          {{ chip.label }}
        </button>
      </div>

      <div class="text-[0.82rem] font-bold text-turquoise-dark">
        💡 Selisih harga kamar yang sama antar OTA hari ini mencapai <strong>{{ formatMoney(640000) }}/malam!</strong>
      </div>
    </div>

    <!-- Split Layout: Left Hotel Cards, Right Interactive Map -->
    <div class="grid grid-cols-1 lg:grid-cols-[1.25fr_0.75fr] gap-6 items-start mt-6">
      <!-- Hotel Results Column -->
      <section>
        <HotelCard
          v-for="hotel in filteredHotels"
          :id="`hotel-card-${hotel.id}`"
          :key="hotel.id"
          :name="hotel.name"
          :area="hotel.area"
          :gradient="hotel.gradient"
          :emoji="hotel.emoji"
          :rating="hotel.rating"
          :stars="hotel.stars"
          :reviews="hotel.reviews"
          :save-amount="calcPrice(Math.max(...hotel.otas.map(o => o.basePrice)) - Math.min(...hotel.otas.map(o => o.basePrice)))"
          :perks="hotel.perks"
          :highlighted="activeHotelId === hotel.id"
          :tax-included="taxMode === 'net'"
          :otas="hotel.otas.map(o => ({
            name: o.name,
            price: calcPrice(o.basePrice),
            note: o.note,
            best: o.best
          }))"
          @hover="activeHotelId = hotel.id"
          @alert="showToast('Hotel Price Alert Aktif!', `Kami akan kirim notifikasi WA jika tarif ${hotel.name} turun.`, 'lime')"
          @compare-rooms="openRoomModal(hotel.id)"
          @select-ota="(ota) => showToast(`Membuka ${ota.name}...`, `Memeriksa ketersediaan kamar di ${hotel.name}.`, 'turquoise')"
          @book="(ota) => showToast(`Mengarahkan ke ${ota?.name}...`, `Harga terbaik untuk ${hotel.name} siap dibooking!`, 'lime')"
        />
      </section>

      <!-- Interactive Tropical Bali Map Mockup -->
      <aside class="lg:sticky lg:top-24 bg-[#C9F0EC] border-[3px] border-border-bold rounded-xl shadow-pop h-[420px] lg:h-[calc(100vh-120px)] min-h-[520px] overflow-hidden flex flex-col justify-between">
        <div class="px-4 py-3.5 bg-white border-b-2 border-border-bold flex justify-between items-center">
          <div>
            <div class="font-extrabold text-[0.92rem] text-navy">
              🗺️ Peta Perbandingan Harga Bali
            </div>
            <div class="text-xs text-navy-slate">
              Klik pin harga di peta untuk melihat detail kamar
            </div>
          </div>
          <AppBadge variant="lime">Live Sync</AppBadge>
        </div>

        <div class="relative flex-1 overflow-hidden bg-[radial-gradient(circle_at_25%_30%,#FFF6E6_0%,#E2F1D8_45%,#A5E6DF_70%,#7CD8CE_100%)]">
          <!-- Decorative SVG Roads & Coastline -->
          <svg
            width="100%"
            height="100%"
            viewBox="0 0 500 500"
            preserveAspectRatio="none"
            class="absolute inset-0 opacity-55 pointer-events-none"
          >
            <path d="M50,90 Q180,40 320,100 T460,260 Q410,410 250,450 T60,310 Z" fill="#DCFCE7" stroke="#00B4A2" stroke-width="4" stroke-dasharray="8 4" />
            <path d="M120,150 Q240,220 340,170 T260,390" fill="none" stroke="#0EA5E9" stroke-width="3" stroke-dasharray="5 5" />
            <text x="235" y="135" fill="#0F2942" font-size="13" font-weight="800" opacity="0.6">🌿 UBUD</text>
            <text x="125" y="275" fill="#0F2942" font-size="13" font-weight="800" opacity="0.6">🏄‍♂️ CANGGU</text>
            <text x="195" y="420" fill="#0F2942" font-size="13" font-weight="800" opacity="0.6">🌅 ULUWATU</text>
            <text x="330" y="360" fill="#0F2942" font-size="13" font-weight="800" opacity="0.6">🏖️ NUSA DUA</text>
          </svg>

          <!-- Dynamic Map Pins -->
          <button
            v-for="hotel in filteredHotels"
            :key="hotel.id"
            type="button"
            class="absolute border-2 border-border-bold shadow-pop-sm rounded-full px-3 py-1 font-mono font-extrabold text-xs cursor-pointer transition-all duration-200 ease-bounce whitespace-nowrap after:content-[''] after:absolute after:-bottom-[7px] after:left-1/2 after:-translate-x-1/2 after:border-x-[6px] after:border-t-[7px] after:border-x-transparent after:border-t-border-bold"
            :class="activeHotelId === hotel.id
              ? 'bg-coral text-white scale-110 -translate-y-1 z-20'
              : 'bg-white text-navy hover:bg-coral hover:text-white hover:scale-110 hover:-translate-y-1 z-[5]'"
            :style="{ top: hotel.mapPos.top, left: hotel.mapPos.left }"
            @click="selectHotelFromMap(hotel.id)"
          >
            {{ formatMoney(calcPrice(hotel.otas[0]?.basePrice || 0)) }}
          </button>
        </div>

        <!-- Selected Map Pin Preview -->
        <div v-if="selectedMapHotel" class="px-4 py-3.5 bg-white border-t-2 border-border-bold flex items-center justify-between gap-3">
          <div class="min-w-0">
            <div class="text-[0.72rem] font-extrabold text-turquoise-dark uppercase tracking-wider">
              Pin Terpilih di Peta
            </div>
            <div class="font-extrabold text-[0.95rem] text-navy truncate">
              {{ selectedMapHotel.name }} ({{ selectedMapHotel.otas[0]?.name }})
            </div>
          </div>
          <AppButton variant="primary" size="sm" @click="openRoomModal(selectedMapHotel.id)">
            Bandingkan Kamar ➔
          </AppButton>
        </div>
      </aside>
    </div>

    <!-- Modal: Room-by-Room Multi-OTA Price Comparison -->
    <AppModal
      v-model="isRoomModalOpen"
      badge-text="🛏️ PERBANDINGAN TIPE KAMAR & OTA"
      badge-variant="sky"
      :title="modalHotel?.name"
      :subtitle="modalHotel?.area"
      max-width="680px"
    >
      <div v-if="modalHotel" class="flex flex-col gap-3.5">
        <div
          v-for="room in modalHotel.rooms"
          :key="room.type"
          class="bg-sand border-2 border-border-bold rounded-md p-4"
        >
          <div class="font-display font-bold text-base text-navy">
            {{ room.type }}
          </div>
          <div class="text-xs text-navy-slate mb-3">
            ✓ {{ room.inclusion }}
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              v-for="offer in getBestRoomOta(room)"
              :key="offer.name"
              type="button"
              class="p-3 rounded-[12px] text-left cursor-pointer transition-all duration-200 hover:-translate-y-0.5"
              :class="offer.isBest
                ? 'bg-lime-tint border-2 border-lime shadow-pop-sm'
                : 'bg-white border border-border hover:border-border-bold'"
              @click="showToast(`Booking via ${offer.name}`, `${room.type} — ${formatMoney(offer.price)}/malam`, 'lime'); isRoomModalOpen = false"
            >
              <div class="flex items-center justify-between gap-1 mb-1.5">
                <OtaBadge :ota="offer.ota" :label="offer.name" />
                <span v-if="offer.isBest" class="text-[0.65rem] font-black text-lime-dark">
                  TERMURAH
                </span>
              </div>
              <div class="font-mono font-black text-sm" :class="offer.isBest ? 'text-lime-dark' : 'text-navy'">
                {{ formatMoney(offer.price) }}
              </div>
              <div class="text-[0.7rem] text-navy-muted mt-0.5">
                {{ taxMode === 'net' ? 'Termasuk pajak' : 'Belum termasuk pajak' }}
              </div>
            </button>
          </div>
        </div>
      </div>

      <template #footer="{ close }">
        <AppButton variant="outline" size="sm" @click="close">
          ✕ Tutup
        </AppButton>
      </template>
    </AppModal>
  </main>
</template>
