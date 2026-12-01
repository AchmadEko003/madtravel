<script setup lang="ts">
export interface FlightOtaOffer {
  name: string
  ota: string
  price: string
  perks?: string
  isLowest?: boolean
}

interface Props {
  tag?: string
  savingsText?: string
  airline: string
  flightCode: string
  baggage: string
  logoText?: string
  logoBg?: string
  depTime: string
  depAirport: string
  arrTime: string
  arrAirport: string
  duration: string
  stopText?: string
  isDirect?: boolean
  bestOta: string
  bestOtaName: string
  price: string
  priceNote?: string
  otas?: FlightOtaOffer[]
  defaultOpen?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  tag: 'PILIHAN TERBAIK',
  savingsText: undefined,
  logoText: '✈️',
  logoBg: '#00B4A2',
  stopText: 'Langsung (Direct)',
  isDirect: true,
  priceNote: '/orang • Sudah termasuk pajak',
  otas: () => [],
  defaultOpen: false
})

const emit = defineEmits<{
  (e: 'selectDeal'): void
}>()

const isDrawerOpen = ref(props.defaultOpen)
</script>

<template>
  <article class="bg-white border-2 border-border-bold rounded-lg shadow-pop mb-5 overflow-hidden transition-all duration-200">
    <!-- Top Promo / Saving Strip -->
    <div class="bg-sand border-b-[1.5px] border-border px-5 py-2 flex justify-between items-center flex-wrap gap-2 text-xs">
      <AppBadge variant="sky" class="text-[0.72rem]">
        {{ tag }}
      </AppBadge>
      <span v-if="savingsText" class="font-bold text-lime-dark">
        {{ savingsText }}
      </span>
    </div>

    <!-- Main Card Body Grid -->
    <div class="grid grid-cols-1 lg:grid-cols-[1.1fr_1.5fr_1.2fr] gap-5 p-5 items-center">
      <!-- 1. Airline Info -->
      <div class="flex items-center gap-3.5">
        <div
          class="w-12 h-12 rounded-[14px] border-2 border-border-bold flex items-center justify-center font-extrabold text-lg flex-shrink-0 text-white shadow-pop-sm"
          :style="{ background: logoBg }"
        >
          {{ logoText }}
        </div>
        <div>
          <div class="font-extrabold text-base text-navy">
            {{ airline }}
          </div>
          <div class="text-xs text-navy-slate font-medium">
            {{ flightCode }}
          </div>
          <AppBadge variant="turquoise" class="mt-1.5 text-[0.7rem]">
            🧳 {{ baggage }}
          </AppBadge>
        </div>
      </div>

      <!-- 2. Route Timeline -->
      <div class="flex items-center gap-3.5 justify-center">
        <div class="text-center">
          <div class="font-mono text-xl font-extrabold text-navy">
            {{ depTime }}
          </div>
          <div class="text-xs font-bold text-navy-slate">
            {{ depAirport }}
          </div>
        </div>

        <div class="flex-1 text-center relative px-2">
          <div class="text-xs font-bold text-navy-slate mb-1">
            {{ duration }}
          </div>
          <div class="h-[3px] bg-border-bold rounded-full relative my-1.5 flex items-center justify-center">
            <span class="bg-white px-1.5 text-xs">✈️</span>
          </div>
          <div
            class="text-xs font-extrabold"
            :class="isDirect ? 'text-lime-dark' : 'text-coral'"
          >
            {{ stopText }}
          </div>
        </div>

        <div class="text-center">
          <div class="font-mono text-xl font-extrabold text-navy">
            {{ arrTime }}
          </div>
          <div class="text-xs font-bold text-navy-slate">
            {{ arrAirport }}
          </div>
        </div>
      </div>

      <!-- 3. Best OTA Deal & Action -->
      <div class="lg:border-l-2 lg:border-dashed lg:border-border lg:pl-5 flex flex-col lg:items-end justify-center">
        <div class="flex items-center gap-2 mb-1">
          <span class="text-xs text-navy-slate">Termurah di</span>
          <OtaBadge :ota="bestOta" :label="bestOtaName" />
        </div>
        <div class="font-mono text-2xl font-black text-coral">
          {{ price }}
        </div>
        <div class="text-[0.73rem] text-navy-muted mb-2.5">
          {{ priceNote }}
        </div>
        <div class="flex gap-2 w-full justify-end flex-wrap sm:flex-nowrap">
          <AppButton
            v-if="otas && otas.length > 0"
            variant="outline"
            size="sm"
            @click="isDrawerOpen = !isDrawerOpen"
          >
            🏪 Adu {{ otas.length }} OTA {{ isDrawerOpen ? '▲' : '▾' }}
          </AppButton>
          <AppButton
            variant="primary"
            size="sm"
            @click="emit('selectDeal')"
          >
            Pilih Deal ➔
          </AppButton>
        </div>
      </div>
    </div>

    <!-- Expandable Multi-OTA Comparison Drawer -->
    <div v-show="isDrawerOpen" class="bg-sand-alt border-t-2 border-border-bold p-5">
      <div class="text-xs font-extrabold text-navy uppercase tracking-wider mb-3">
        Perbandingan Harga Semua OTA:
      </div>
      <div class="flex flex-col gap-2.5">
        <div
          v-for="(offer, idx) in otas"
          :key="idx"
          class="border-2 rounded-md p-3 grid grid-cols-1 sm:grid-cols-[1.2fr_1.3fr_1fr_auto] items-center gap-3"
          :class="offer.isLowest ? 'bg-lime-tint border-lime shadow-pop-sm' : 'bg-white border-border'"
        >
          <div class="flex items-center gap-2">
            <OtaBadge :ota="offer.ota" :label="offer.name" />
            <span v-if="offer.isLowest" class="text-[0.65rem] font-extrabold text-lime-dark bg-lime-tint px-2 py-0.5 rounded-full">
              TERMURAH
            </span>
          </div>

          <div class="text-xs text-navy-slate">
            {{ offer.perks || 'Termasuk Pajak & Bagasi Standar' }}
          </div>

          <div class="font-mono text-base font-extrabold" :class="offer.isLowest ? 'text-lime-dark' : 'text-navy'">
            {{ offer.price }}
          </div>

          <div>
            <AppButton variant="primary" size="sm" @click="emit('selectDeal')">
              Pilih ➔
            </AppButton>
          </div>
        </div>
      </div>
    </div>
  </article>
</template>
