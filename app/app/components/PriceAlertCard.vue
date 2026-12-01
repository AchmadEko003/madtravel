<template>
  <div 
    :class="[
      'border-2 rounded-lg shadow-pop p-5 mb-4 cursor-pointer transition-all duration-200 select-none',
      active 
        ? 'border-turquoise-dark bg-turquoise-tint -translate-y-0.5 ring-2 ring-turquoise/40' 
        : 'border-border-bold bg-white hover:border-turquoise-dark hover:bg-turquoise-tint/50 hover:-translate-y-0.5'
    ]"
    @click="$emit('select', id)"
  >
    <div class="flex justify-between items-start flex-wrap gap-2">
      <!-- Info Left Side -->
      <div>
        <div class="flex items-center gap-2 mb-1 flex-wrap">
          <AppBadge :variant="type === 'flight' ? 'turquoise' : 'purple'" size="sm">
            {{ type === 'flight' ? '✈️ Penerbangan' : '🏨 Hotel & Villa' }}
          </AppBadge>
          
          <span class="text-xs text-navy-slate font-bold">
            📅 {{ dateRange }}
          </span>

          <AppBadge :variant="isTargetMet ? 'lime' : 'sky'" size="sm">
            {{ isTargetMet ? '🎯 TARGET TERCAPAI!' : '⏳ Memantau...' }}
          </AppBadge>
        </div>

        <h4 class="font-display font-extrabold text-navy text-base sm:text-lg">
          {{ route }}
        </h4>

        <div class="text-xs text-navy-slate mt-1 font-medium">
          Maskapai/Kamar: <strong class="text-navy">{{ airline }}</strong> • Termurah di <strong class="text-navy">{{ bestOta }}</strong>
        </div>
      </div>

      <!-- Price Target & Current Right Side -->
      <div class="text-right ml-auto">
        <div class="text-[11px] text-navy-muted font-medium">
          Target: <span class="font-mono font-bold">{{ formatMoney(targetPrice) }}</span>
        </div>
        <div 
          :class="[
            'font-mono font-black text-xl sm:text-2xl mt-0.5',
            isTargetMet ? 'text-lime-dark' : 'text-coral'
          ]"
        >
          {{ formatMoney(currentLowest) }}
        </div>
        <div class="text-[10px] font-bold mt-0.5" :class="isTargetMet ? 'text-lime-dark' : 'text-navy-muted'">
          {{ isTargetMet ? 'Hemat ' + formatMoney(targetPrice - currentLowest) : 'Selisih +' + formatMoney(currentLowest - targetPrice) }}
        </div>
      </div>
    </div>

    <!-- Actions / Channels -->
    <div class="flex justify-between items-center flex-wrap gap-2 mt-3 pt-3 border-t border-dashed border-border/80">
      <div class="flex items-center gap-2 text-xs text-navy-slate font-bold">
        <span>Notifikasi via:</span>
        <span class="inline-flex items-center gap-1 bg-white border border-border-bold/30 rounded px-2 py-0.5 text-[11px]">
          📱 WhatsApp
        </span>
        <span class="inline-flex items-center gap-1 bg-white border border-border-bold/30 rounded px-2 py-0.5 text-[11px]">
          ✉️ Email
        </span>
      </div>

      <div class="flex items-center gap-2">
        <button 
          type="button"
          class="text-xs text-navy-muted hover:text-coral font-bold px-2 py-1 rounded transition-colors"
          title="Hapus Pantauan"
          @click.stop="$emit('delete', id)"
        >
          🗑️ Hapus
        </button>
        <AppButton 
          variant="outline" 
          size="sm" 
          @click.stop="$emit('check-now', id)"
        >
          Cek Tiket ➔
        </AppButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export interface PriceAlertProps {
  id: string | number
  type?: 'flight' | 'hotel'
  dateRange: string
  route: string
  airline: string
  bestOta: string
  targetPrice: number
  currentLowest: number
  active?: boolean
}

const props = withDefaults(defineProps<PriceAlertProps>(), {
  type: 'flight',
  active: false
})

defineEmits<{
  (e: 'select', id: string | number): void
  (e: 'delete', id: string | number): void
  (e: 'check-now', id: string | number): void
}>()

const isTargetMet = computed(() => {
  return props.currentLowest <= props.targetPrice
})

function formatMoney(amount: number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(amount)
}
</script>
