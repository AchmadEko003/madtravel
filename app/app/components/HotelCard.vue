<script setup lang="ts">
export interface HotelProps {
  id: string | number
  to?: string | Record<string, any>
  layout?: 'list' | 'grid'
  name: string
  area: string
  chain?: string
  description?: string
  category?: string
  image: string
  gallery?: string[]
  gradient?: string
  rating?: string | number
  stars?: string
  reviews?: string
  price: number
  originalPrice?: number
  roomHighlight?: string
  cancellationPolicy?: string
  roomsCount?: number
  perks?: string[]
  highlighted?: boolean
  taxIncluded?: boolean
}

const props = withDefaults(defineProps<HotelProps>(), {
  to: undefined,
  layout: 'list',
  chain: undefined,
  description: undefined,
  category: 'RESORT',
  gallery: () => [],
  gradient: 'linear-gradient(135deg, #16806B 0%, #0F2942 100%)',
  rating: '4.8',
  stars: '★★★★★',
  reviews: '500+ ulasan',
  originalPrice: undefined,
  roomHighlight: 'Kamar Deluxe • Pilihan Terbaik',
  cancellationPolicy: 'Konfirmasi Instan',
  roomsCount: undefined,
  perks: () => [],
  highlighted: false,
  taxIncluded: true
})

const emit = defineEmits<{
  (e: 'hover'): void
  (e: 'open-detail'): void
}>()

const router = useRouter()
const { formatMoney } = useCurrency()

const photoList = computed(() => {
  const unique = new Set<string>()
  if (props.image) unique.add(props.image)
  for (const src of props.gallery) {
    if (src) unique.add(src)
  }
  return Array.from(unique)
})

const activePhotoIdx = ref(0)
const imageError = ref(false)

const currentPhoto = computed(() => {
  return photoList.value[activePhotoIdx.value] || props.image
})

const discountPercent = computed(() => {
  if (!props.originalPrice || props.originalPrice <= props.price) return 0
  return Math.round(((props.originalPrice - props.price) / props.originalPrice) * 100)
})

function prevPhoto() {
  if (photoList.value.length <= 1) return
  imageError.value = false
  activePhotoIdx.value = (activePhotoIdx.value - 1 + photoList.value.length) % photoList.value.length
}

function nextPhoto() {
  if (photoList.value.length <= 1) return
  imageError.value = false
  activePhotoIdx.value = (activePhotoIdx.value + 1) % photoList.value.length
}

function goToPhoto(idx: number) {
  imageError.value = false
  activePhotoIdx.value = idx
}

function handleOpenDetail() {
  emit('open-detail')
  if (props.to) {
    router.push(props.to)
  }
}
</script>

<template>
  <article
    :class="[
      'group bg-white border-2 border-border-bold rounded-xl shadow-pop overflow-hidden transition-all duration-200 cursor-pointer hover:-translate-y-0.5 hover:shadow-pop-hover focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky/40',
      layout === 'grid' ? 'flex flex-col h-full' : 'grid grid-cols-1 md:grid-cols-[300px_1fr]',
      highlighted ? 'border-coral ring-4 ring-coral/20' : 'hover:border-navy'
    ]"
    role="link"
    tabindex="0"
    :aria-label="`Lihat detail ${name}`"
    @mouseenter="emit('hover')"
    @click="handleOpenDetail"
    @keydown.enter.prevent="handleOpenDetail"
    @keydown.space.prevent="handleOpenDetail"
  >
    <!-- Photo Gallery Container -->
    <div
      :class="[
        'relative overflow-hidden bg-navy select-none shrink-0',
        layout === 'grid'
          ? 'h-[185px] w-full border-b-2 border-border-bold'
          : 'h-[220px] md:h-full md:min-h-[245px] border-b-2 md:border-b-0 md:border-r-2 border-border-bold'
      ]"
      :style="{ background: gradient }"
    >
      <img
        v-if="!imageError && currentPhoto"
        :src="currentPhoto"
        :alt="name"
        loading="lazy"
        class="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        @error="imageError = true"
      >
      <div
        v-else
        class="w-full h-full flex items-center justify-center text-5xl text-white/90"
      >
        🏨
      </div>

      <!-- Bottom Scrim Overlay -->
      <div class="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/20 to-transparent pointer-events-none" />

      <!-- Top Left Badge: Discount or Category -->
      <div class="absolute top-3 left-3 z-[2]">
        <span
          v-if="discountPercent > 0"
          class="inline-flex items-center gap-1 whitespace-nowrap font-extrabold uppercase tracking-wide text-[0.7rem] px-2.5 py-1 rounded-full border-2 border-border-bold shadow-pop-sm bg-coral text-white"
        >
          🔥 Hemat {{ discountPercent }}%
        </span>
        <span
          v-else
          class="inline-flex items-center gap-1 whitespace-nowrap font-extrabold uppercase tracking-wide text-[0.7rem] px-2.5 py-1 rounded-full border-2 border-border-bold shadow-pop-sm bg-sky text-white"
        >
          🏨 {{ category }}
        </span>
      </div>

      <!-- Top Right Rating Pill -->
      <div class="absolute top-3 right-3 z-[2]">
        <span class="inline-flex items-center gap-1 whitespace-nowrap bg-white/95 text-navy border-2 border-border-bold shadow-pop-sm rounded-full px-2.5 py-0.5 text-xs font-extrabold">
          ⭐ {{ rating }}
        </span>
      </div>

      <!-- Mini Gallery Prev/Next Buttons -->
      <template v-if="photoList.length > 1">
        <button
          type="button"
          class="absolute left-2.5 top-1/2 -translate-y-1/2 z-[3] w-7 h-7 rounded-full bg-white/90 text-navy border-[1.5px] border-border-bold shadow-pop-sm flex items-center justify-center text-xs font-black opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all hover:bg-sky hover:text-white cursor-pointer"
          aria-label="Foto sebelumnya"
          @click.stop="prevPhoto"
        >
          ❮
        </button>
        <button
          type="button"
          class="absolute right-2.5 top-1/2 -translate-y-1/2 z-[3] w-7 h-7 rounded-full bg-white/90 text-navy border-[1.5px] border-border-bold shadow-pop-sm flex items-center justify-center text-xs font-black opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all hover:bg-sky hover:text-white cursor-pointer"
          aria-label="Foto berikutnya"
          @click.stop="nextPhoto"
        >
          ❯
        </button>
      </template>

      <!-- Bottom Info Bar over Scrim -->
      <div class="absolute inset-x-3 bottom-3 z-[2] flex items-end justify-between gap-2">
        <div class="text-[0.72rem] font-bold text-white drop-shadow-sm truncate">
          {{ stars }} • {{ reviews }}
        </div>

        <div v-if="photoList.length > 1" class="flex items-center gap-1.5 shrink-0" @click.stop>
          <div v-if="layout === 'list'" class="hidden sm:flex items-center gap-1">
            <button
              v-for="(src, idx) in photoList"
              :key="src"
              type="button"
              class="h-1.5 rounded-full transition-all cursor-pointer"
              :class="activePhotoIdx === idx ? 'w-4 bg-white' : 'w-1.5 bg-white/55 hover:bg-white/85'"
              :aria-label="`Lihat foto ${idx + 1}`"
              @click="goToPhoto(idx)"
            />
          </div>
          <span class="bg-navy/70 backdrop-blur-sm text-white text-[0.66rem] font-extrabold px-2 py-0.5 rounded-full border border-white/25 whitespace-nowrap">
            📷 {{ activePhotoIdx + 1 }}/{{ photoList.length }}
          </span>
        </div>
      </div>
    </div>

    <!-- Content Area: Grid vs List -->
    <div
      :class="[
        'flex-1 flex flex-col justify-between',
        layout === 'grid' ? 'p-4 gap-2.5' : 'p-5 gap-3.5'
      ]"
    >
      <div>
        <div class="text-xs font-bold text-turquoise-dark flex items-center gap-1.5 mb-1">
          <span class="truncate">📍 {{ area }}</span>
          <span
            v-if="chain"
            class="shrink-0 text-[0.66rem] font-extrabold px-2 py-0.5 rounded-full bg-sand border border-border-bold/20 text-navy-slate"
          >
            {{ chain }}
          </span>
        </div>
        <h3
          :class="[
            'font-display font-extrabold text-navy leading-snug group-hover:text-coral transition-colors',
            layout === 'grid' ? 'text-base' : 'text-xl'
          ]"
        >
          {{ name }}
        </h3>

        <p
          v-if="layout === 'list' && description"
          class="text-xs text-navy-slate mt-1.5 line-clamp-2 leading-relaxed"
        >
          {{ description }}
        </p>

        <!-- Perks list -->
        <div v-if="perks && perks.length" class="flex gap-1.5 flex-wrap mt-2">
          <span
            v-for="(perk, idx) in (layout === 'grid' ? perks.slice(0, 2) : perks)"
            :key="idx"
            :class="[
              'inline-flex items-center font-bold rounded-full border border-border-bold/20 bg-turquoise/12 text-turquoise-dark',
              layout === 'grid' ? 'text-[10.5px] px-2 py-0.5' : 'text-[11px] px-2.5 py-0.5'
            ]"
          >
            ✓ {{ perk }}
          </span>
          <span
            v-if="layout === 'grid' && perks.length > 2"
            class="inline-flex items-center font-bold text-[10.5px] px-2 py-0.5 rounded-full border border-border bg-sand text-navy-slate"
          >
            +{{ perks.length - 2 }}
          </span>
        </div>

        <!-- Room highlight in Grid Mode -->
        <div v-if="layout === 'grid'" class="mt-3 pt-2.5 border-t border-dashed border-border flex flex-col gap-1.5">
          <div class="font-bold text-xs text-navy truncate">
            {{ roomHighlight }}
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <span class="inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full bg-lime-tint text-lime-dark border border-emerald-300 whitespace-nowrap">
              ✓ {{ cancellationPolicy }}
            </span>
            <span v-if="roomsCount" class="text-[11px] font-bold text-navy-slate whitespace-nowrap">
              {{ roomsCount }} tipe kamar
            </span>
          </div>
        </div>
      </div>

      <!-- Footer: Grid Mode -->
      <div
        v-if="layout === 'grid'"
        class="pt-3 border-t-2 border-dashed border-border flex flex-col gap-2.5"
      >
        <div class="min-w-0">
          <div v-if="originalPrice && originalPrice > price" class="font-mono text-[0.72rem] text-navy-muted line-through">
            {{ formatMoney(originalPrice) }}
          </div>
          <div class="flex items-baseline gap-1 flex-wrap">
            <span v-if="price > 0" class="font-mono font-black text-xl text-coral tracking-tight leading-none">
              {{ formatMoney(price) }}
            </span>
            <span v-else class="font-bold text-sm text-turquoise-dark">
              Cek Harga di Detail
            </span>
            <span v-if="price > 0" class="text-[0.72rem] font-semibold text-navy-slate">
              /malam
            </span>
          </div>
          <div v-if="price > 0" class="text-[0.68rem] text-navy-muted font-medium mt-0.5">
            {{ taxIncluded ? 'Termasuk pajak 21%' : 'Belum pajak 21%' }}
          </div>
        </div>

        <AppButton
          variant="primary"
          size="sm"
          block
          @click.stop="handleOpenDetail"
        >
          Lihat Detail ➔
        </AppButton>
      </div>

      <!-- Footer: List Mode -->
      <div
        v-else
        class="pt-3.5 border-t-2 border-dashed border-border flex flex-col sm:flex-row sm:items-end justify-between gap-3"
      >
        <div class="flex flex-col gap-1.5 min-w-0">
          <div class="font-bold text-sm text-navy truncate">
            {{ roomHighlight }}
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <span class="inline-flex items-center text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-lime-tint text-lime-dark border border-emerald-300 whitespace-nowrap">
              ✓ {{ cancellationPolicy }}
            </span>
            <span v-if="roomsCount" class="text-[11px] font-bold text-navy-slate whitespace-nowrap">
              {{ roomsCount }} tipe kamar tersedia
            </span>
          </div>
          <div class="text-[0.74rem] text-navy-muted font-medium">
            🧾 {{ taxIncluded ? 'Harga Final (Termasuk Pajak 21%)' : 'Harga Dasar (Belum Pajak 21%)' }}
          </div>
        </div>

        <div class="sm:text-right shrink-0 flex sm:flex-col items-end justify-between gap-2.5">
          <div>
            <div v-if="originalPrice && originalPrice > price" class="flex items-center sm:justify-end gap-1.5">
              <span class="font-mono text-xs text-navy-muted line-through">
                {{ formatMoney(originalPrice) }}
              </span>
              <span class="text-[0.68rem] font-extrabold text-lime-dark">
                Hemat {{ formatMoney(originalPrice - price) }}
              </span>
            </div>
            <div class="flex items-baseline sm:justify-end gap-1">
              <span v-if="price > 0" class="font-mono font-black text-2xl text-coral tracking-tight leading-none">
                {{ formatMoney(price) }}
              </span>
              <span v-else class="font-bold text-base text-turquoise-dark">
                Cek Harga di Detail
              </span>
              <span v-if="price > 0" class="text-xs font-semibold text-navy-slate">
                /malam
              </span>
            </div>
          </div>

          <AppButton
            variant="primary"
            size="sm"
            @click.stop="handleOpenDetail"
          >
            Lihat Detail ➔
          </AppButton>
        </div>
      </div>
    </div>
  </article>
</template>
