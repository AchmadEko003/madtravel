<script setup lang="ts">
interface Props {
  title: string
  subtitle?: string
  emoji?: string
  artGradient?: string
  badgeText?: string
  badgeVariant?: 'sky' | 'coral' | 'turquoise' | 'lime' | 'purple'
  rating?: string | number
  dealSummary?: string
  savings?: string
  priceLabel?: string
  price?: string
  originalPrice?: string
  priceUnit?: string
  highlights?: string[]
  ctaText?: string
  ctaVariant?: 'primary' | 'turquoise' | 'sky' | 'outline' | 'ghost'
  hasAlertBtn?: boolean
}

withDefaults(defineProps<Props>(), {
  subtitle: undefined,
  emoji: '🌴',
  artGradient: 'linear-gradient(135deg, #00B4A2 0%, #059669 100%)',
  badgeText: undefined,
  badgeVariant: 'sky',
  rating: undefined,
  dealSummary: '🏨 Hotel & Villa Pilihan',
  savings: undefined,
  priceLabel: 'Mulai dari',
  price: undefined,
  originalPrice: undefined,
  priceUnit: '/malam • Termasuk pajak',
  highlights: () => [],
  ctaText: 'Lihat Hotel ➔',
  ctaVariant: 'turquoise',
  hasAlertBtn: false
})

const emit = defineEmits<{
  (e: 'dealClick'): void
  (e: 'alertClick'): void
}>()
</script>

<template>
  <article class="bg-white border-2 border-border-bold rounded-lg shadow-pop overflow-hidden transition-all duration-200 hover:-translate-y-1.5 hover:shadow-pop-lg flex flex-col">
    <!-- Destination Art Header -->
    <div
      class="h-[185px] relative p-4 flex flex-col justify-between border-b-2 border-border-bold overflow-hidden text-white"
      :style="{ background: artGradient }"
    >
      <div class="flex justify-between items-start">
        <AppBadge v-if="badgeText" :variant="badgeVariant" pop>
          {{ badgeText }}
        </AppBadge>
        <span v-else />

        <span
          v-if="rating"
          class="bg-navy/50 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-bold text-white"
        >
          ⭐ {{ rating }}
        </span>
      </div>

      <div>
        <div v-if="emoji" class="text-3xl leading-none">
          {{ emoji }}
        </div>
        <h3 class="text-lg font-bold font-display text-white mt-1.5 drop-shadow-sm">
          {{ title }}
        </h3>
        <p v-if="subtitle" class="text-xs text-white/90">
          {{ subtitle }}
        </p>
      </div>
    </div>

    <!-- Destination Body -->
    <div class="p-5 flex-1 flex flex-col justify-between">
      <div>
        <div v-if="dealSummary || savings" class="flex justify-between items-center text-xs text-navy-slate gap-2">
          <span>{{ dealSummary }}</span>
          <span v-if="savings" class="text-lime-dark font-extrabold">{{ savings }}</span>
        </div>

        <slot name="rate-box">
          <div v-if="price" class="my-3.5 p-3 bg-sand rounded-sm border-[1.5px] border-dashed border-border flex flex-col gap-2">
            <div class="flex items-end justify-between gap-2 flex-wrap">
              <div>
                <div class="text-[0.72rem] font-bold text-navy-slate uppercase tracking-wider">
                  {{ priceLabel }}
                </div>
                <div class="flex items-baseline gap-2 mt-0.5">
                  <span class="font-mono font-black text-xl text-coral tracking-tight">
                    {{ price }}
                  </span>
                  <span v-if="originalPrice" class="font-mono text-xs text-navy-muted line-through">
                    {{ originalPrice }}
                  </span>
                </div>
              </div>
              <span class="text-[0.7rem] font-semibold text-navy-muted">
                {{ priceUnit }}
              </span>
            </div>

            <div v-if="highlights && highlights.length > 0" class="flex flex-wrap gap-1.5 pt-2 border-t border-dashed border-border">
              <span
                v-for="(item, idx) in highlights"
                :key="idx"
                class="inline-flex items-center text-[11px] font-bold px-2 py-0.5 rounded-full bg-white border border-border-bold/20 text-navy"
              >
                ✓ {{ item }}
              </span>
            </div>
          </div>
        </slot>
      </div>

      <!-- Action Buttons -->
      <div class="flex items-center justify-between gap-2 mt-2.5">
        <AppButton
          :variant="ctaVariant"
          size="sm"
          class="flex-1"
          @click="emit('dealClick')"
        >
          {{ ctaText }}
        </AppButton>
        <AppButton
          v-if="hasAlertBtn"
          variant="outline"
          size="sm"
          title="Pasang Alert"
          @click="emit('alertClick')"
        >
          🔔
        </AppButton>
      </div>
    </div>
  </article>
</template>
