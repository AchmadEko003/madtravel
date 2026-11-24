<template>
  <div 
    :class="[
      'rounded-2xl border-2 border-border-bold p-6 flex flex-col justify-between relative transition-all duration-300',
      popular 
        ? 'bg-gradient-to-b from-[#FFFDF8] to-[#E6F8F6] border-coral shadow-[8px_10px_0px_#0F2942] -translate-y-2' 
        : 'bg-card shadow-pop hover:-translate-y-1'
    ]"
  >
    <!-- Popular Floating Pill Badge -->
    <div 
      v-if="popular" 
      class="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-coral text-white text-xs font-black px-4 py-1 rounded-full border-2 border-border-bold shadow-pop-sm uppercase tracking-wider whitespace-nowrap"
    >
      ⭐ PALING DIREKOMENDASIKAN
    </div>

    <div>
      <!-- Category Badge -->
      <div v-if="tag">
        <AppBadge :variant="popular ? 'coral' : 'turquoise'" size="sm">
          {{ tag }}
        </AppBadge>
      </div>

      <!-- Plan Name & Description -->
      <h3 class="font-display font-extrabold text-navy text-2xl mt-2.5">
        {{ name }}
      </h3>
      <p class="text-xs text-text-slate font-medium mt-1 min-h-[32px]">
        {{ description }}
      </p>

      <!-- Price Block -->
      <div class="mt-4 pt-3 border-t border-border-color/60">
        <div class="flex items-baseline gap-1">
          <span class="font-mono font-black text-3xl sm:text-4xl text-navy">
            {{ formattedPrice }}
          </span>
          <span class="text-xs text-text-muted font-bold font-sans">
            {{ period }}
          </span>
        </div>
        <p v-if="subPrice" class="text-[11px] text-text-slate font-medium mt-0.5">
          {{ subPrice }}
        </p>
      </div>

      <!-- Feature List -->
      <ul class="my-5 flex flex-col gap-2.5 text-xs sm:text-sm">
        <li 
          v-for="(feat, idx) in features" 
          :key="idx"
          :class="[
            'flex items-start gap-2.5 leading-snug',
            feat.included !== false ? 'text-text-navy' : 'text-text-muted'
          ]"
        >
          <span class="font-mono font-bold shrink-0">
            {{ feat.included !== false ? '✅' : '✖' }}
          </span>
          <span :class="{ 'font-semibold': feat.highlight }">
            {{ feat.text }}
          </span>
        </li>
      </ul>
    </div>

    <!-- CTA Button -->
    <div class="pt-3">
      <AppButton 
        :variant="popular ? 'primary' : (ctaVariant || 'outline')" 
        class="w-full text-center justify-center font-bold"
        size="md"
        @click="$emit('select')"
      >
        {{ ctaText }}
      </AppButton>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export interface PricingFeature {
  text: string
  included?: boolean
  highlight?: boolean
}

export interface PricingPlanProps {
  name: string
  tag?: string
  description: string
  price: number | string
  period?: string
  subPrice?: string
  popular?: boolean
  features: PricingFeature[]
  ctaText?: string
  ctaVariant?: 'primary' | 'turquoise' | 'sunny' | 'outline' | 'ghost'
}

const props = withDefaults(defineProps<PricingPlanProps>(), {
  period: '/ bulan',
  popular: false,
  ctaText: 'Pilih Paket',
  ctaVariant: 'outline'
})

defineEmits<{
  (e: 'select'): void
}>()

const formattedPrice = computed(() => {
  if (typeof props.price === 'number') {
    if (props.price === 0) return 'Rp 0'
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(props.price)
  }
  return props.price
})
</script>
