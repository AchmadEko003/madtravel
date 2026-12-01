<script setup lang="ts">
export type OtaProvider = 'traveloka' | 'tiket' | 'agoda' | 'booking' | 'trip' | 'direct'

interface Props {
  ota: OtaProvider | string
  label?: string
}

const props = defineProps<Props>()

const defaultLabels: Record<string, string> = {
  traveloka: 'Traveloka',
  tiket: 'Tiket.com',
  agoda: 'Agoda',
  booking: 'Booking.com',
  trip: 'Trip.com',
  direct: 'Web Maskapai Resmi'
}

const displayLabel = computed(() => {
  return props.label || defaultLabels[props.ota] || props.ota
})

const badgeClass = computed(() => {
  const base = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[8px] font-extrabold text-xs border-[1.5px] border-navy/15 select-none'

  const otaStyles: Record<string, string> = {
    traveloka: 'bg-sky-100 text-sky-600',
    tiket: 'bg-amber-100 text-amber-600',
    agoda: 'bg-pink-100 text-pink-600',
    booking: 'bg-blue-100 text-blue-800',
    trip: 'bg-indigo-100 text-indigo-700',
    direct: 'bg-green-100 text-green-700'
  }

  return [base, otaStyles[props.ota] || 'bg-slate-100 text-navy'].join(' ')
})
</script>

<template>
  <span :class="badgeClass">
    <slot>{{ displayLabel }}</slot>
  </span>
</template>
