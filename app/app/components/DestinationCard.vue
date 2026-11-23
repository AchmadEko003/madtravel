<script setup lang="ts">
export interface OtaPriceItem {
  ota: string
  price: string
  isLowest?: boolean
  label?: string
}

interface Props {
  title: string
  subtitle?: string
  emoji?: string
  artGradient?: string
  badgeText?: string
  badgeVariant?: 'sunny' | 'coral' | 'turquoise' | 'lime' | 'purple'
  rating?: string | number
  dealSummary?: string
  savings?: string
  otaPrices?: OtaPriceItem[]
  ctaText?: string
  ctaVariant?: 'primary' | 'turquoise' | 'sunny' | 'outline' | 'ghost'
  hasAlertBtn?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  subtitle: undefined,
  emoji: '🌴',
  artGradient: 'linear-gradient(135deg, #00B4A2 0%, #059669 100%)',
  badgeText: undefined,
  badgeVariant: 'sunny',
  rating: undefined,
  dealSummary: '✈️ Tiket PP + 🏨 Hotel',
  savings: undefined,
  otaPrices: () => [],
  ctaText: 'Lihat Deal ➔',
  ctaVariant: 'turquoise',
  hasAlertBtn: true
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
        <div v-if="dealSummary || savings" class="flex justify-between items-center text-xs text-navy-slate">
          <span>{{ dealSummary }}</span>
          <span v-if="savings" class="text-lime-dark font-extrabold">{{ savings }}</span>
        </div>

        <slot name="ota-list">
          <div v-if="otaPrices && otaPrices.length > 0" class="my-3.5 p-2.5 bg-sand rounded-sm border-[1.5px] border-dashed border-border flex flex-col gap-1.5">
            <div
              v-for="(item, idx) in otaPrices"
              :key="idx"
              class="flex justify-between items-center"
              :class="item.isLowest ? 'text-xs font-bold' : 'text-xs text-navy-slate font-medium'"
            >
              <OtaBadge :ota="item.ota" :label="item.label" />
              <span
                class="font-mono tracking-tight"
                :class="item.isLowest ? 'text-lime-dark font-extrabold text-sm' : 'text-navy-slate'"
              >
                {{ item.price }}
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
