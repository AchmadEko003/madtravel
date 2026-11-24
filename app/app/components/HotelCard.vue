<template>
  <article 
    :class="[
      'bg-card border-2 border-border-bold rounded-2xl shadow-pop mb-5 overflow-hidden grid grid-cols-1 md:grid-cols-[230px_1fr] transition-all duration-200',
      highlighted ? 'border-coral ring-4 ring-coral/25' : 'hover:border-navy'
    ]"
    @mouseenter="$emit('hover')"
  >
    <!-- Visual Left Side -->
    <div 
      class="p-4 flex flex-col justify-between text-white relative border-b-2 md:border-b-0 md:border-r-2 border-border-bold"
      :style="{ background: gradient }"
    >
      <div class="flex justify-between items-center gap-2">
        <span v-if="saveAmount" class="inline-flex items-center gap-1 font-extrabold uppercase tracking-wide font-sans text-xs px-2.5 py-1 rounded-full border-2 border-border-bold shadow-pop-sm bg-sunny text-navy">
          Hemat {{ formatMoney(saveAmount) }}
        </span>
        <span class="text-xs font-extrabold bg-black/35 px-2.5 py-1 rounded-full ml-auto">
          ⭐ {{ rating }}
        </span>
      </div>

      <div class="text-5xl text-center my-4 select-none">
        {{ emoji }}
      </div>

      <div class="text-xs opacity-95 font-bold font-sans">
        {{ stars }} • {{ reviews }}
      </div>
    </div>

    <!-- Content Right Side -->
    <div class="p-5 flex flex-col justify-between">
      <div>
        <div class="flex justify-between items-start gap-2">
          <div>
            <h3 class="font-display font-extrabold text-navy text-lg sm:text-xl leading-snug">
              {{ name }}
            </h3>
            <p class="text-xs text-text-slate font-medium mt-0.5">
              📍 {{ area }}
            </p>
          </div>
          <button 
            type="button" 
            class="px-2.5 py-1.5 rounded-lg border-2 border-border-bold bg-white text-navy font-bold text-xs shadow-pop-sm hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop transition-all shrink-0"
            title="Lacak Harga Hotel Ini"
            @click="$emit('alert')"
          >
            🔔
          </button>
        </div>

        <!-- Perks list -->
        <div v-if="perks && perks.length" class="flex gap-1.5 flex-wrap mt-2.5">
          <span 
            v-for="(perk, idx) in perks" 
            :key="idx"
            class="inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full border border-border-bold/30 bg-turquoise/15 text-turquoise-dark"
          >
            ✓ {{ perk }}
          </span>
        </div>
      </div>

      <!-- OTA Price Matrix Grid -->
      <div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3.5 pt-3.5 border-t-2 border-dashed border-border-color">
          <div 
            v-for="ota in otas" 
            :key="ota.name"
            :class="[
              'p-2.5 rounded-lg border transition-all cursor-pointer select-none',
              ota.best 
                ? 'bg-[#EBF7EA] border-2 border-lime shadow-pop-sm' 
                : 'bg-sand border-border-color hover:border-border-bold hover:-translate-y-0.5'
            ]"
            @click="$emit('select-ota', ota)"
          >
            <div class="flex justify-between items-center mb-1">
              <span 
                :class="[
                  'text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border font-mono tracking-wider',
                  getOtaBadgeClass(ota.name)
                ]"
              >
                {{ ota.name }}
              </span>
              <span v-if="ota.best" class="text-[9px] font-black text-lime-dark tracking-wider">
                TERMURAH
              </span>
            </div>
            <div 
              :class="[
                'font-mono font-black text-sm tracking-tight',
                ota.best ? 'text-lime-dark' : 'text-navy'
              ]"
            >
              {{ formatMoney(ota.price) }}
            </div>
            <div class="text-[10px] text-text-slate mt-0.5 line-clamp-1">
              {{ ota.note }}
            </div>
          </div>
        </div>

        <!-- Footer Actions -->
        <div class="flex justify-between items-center flex-wrap gap-2 mt-3">
          <span class="text-xs text-text-muted font-medium">
            🧾 {{ taxIncluded ? 'Harga Final (Termasuk Pajak 21%)' : 'Harga Dasar (Belum Pajak 21%)' }}
          </span>
          <div class="flex gap-2">
            <AppButton variant="outline" size="sm" @click="$emit('compare-rooms')">
              🛏️ Bandingkan Kamar
            </AppButton>
            <AppButton variant="primary" size="sm" @click="$emit('book', bestOta)">
              Pesan di {{ bestOta?.name }} ➔
            </AppButton>
          </div>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export interface HotelOtaDeal {
  name: string
  price: number
  note: string
  best?: boolean
}

export interface HotelProps {
  id: string | number
  name: string
  area: string
  gradient?: string
  emoji?: string
  rating?: string | number
  stars?: string
  reviews?: string
  saveAmount?: number
  perks?: string[]
  otas: HotelOtaDeal[]
  highlighted?: boolean
  taxIncluded?: boolean
}

const props = withDefaults(defineProps<HotelProps>(), {
  gradient: 'linear-gradient(135deg, #16806B 0%, #0F2942 100%)',
  emoji: '🏨',
  rating: '4.8',
  stars: '★★★★★',
  reviews: '500+ ulasan',
  highlighted: false,
  taxIncluded: true
})

defineEmits<{
  (e: 'hover'): void
  (e: 'alert'): void
  (e: 'compare-rooms'): void
  (e: 'select-ota', ota: HotelOtaDeal): void
  (e: 'book', ota?: HotelOtaDeal): void
}>()

const bestOta = computed(() => {
  return props.otas.find(o => o.best) || props.otas[0]
})

function formatMoney(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(amount)
}

function getOtaBadgeClass(name: string) {
  const n = name.toLowerCase()
  if (n.includes('traveloka')) return 'bg-[#E3F2FD] text-[#007CE8] border-[#007CE8]'
  if (n.includes('tiket')) return 'bg-[#FFF9C4] text-[#E65100] border-[#F57F17]'
  if (n.includes('agoda')) return 'bg-[#EDE7F6] text-[#5E35B1] border-[#5E35B1]'
  if (n.includes('booking')) return 'bg-[#E1F5FE] text-[#003580] border-[#003580]'
  if (n.includes('trip')) return 'bg-[#FFEBEE] text-[#D32F2F] border-[#D32F2F]'
  return 'bg-sand text-navy border-border-bold'
}
</script>
