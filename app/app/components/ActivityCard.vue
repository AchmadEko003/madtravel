<template>
  <div class="flex gap-4 items-start relative pl-2 pb-6 group">
    <!-- Time Badge Column -->
    <div class="shrink-0 pt-0.5">
      <span class="font-mono font-black text-xs px-2.5 py-1 rounded-md bg-sand border-2 border-border-bold text-navy shadow-pop-sm inline-block">
        {{ time }}
      </span>
    </div>

    <!-- Main Activity Card -->
    <div class="flex-1 bg-card border-2 border-border-bold rounded-2xl p-4 shadow-pop group-hover:-translate-y-0.5 transition-all">
      <div class="flex justify-between items-start flex-wrap gap-2 mb-2">
        <h4 class="font-display font-extrabold text-navy text-base">
          {{ title }}
        </h4>
        <AppBadge v-if="tag" variant="lime" size="sm">
          {{ tag }}
        </AppBadge>
      </div>

      <p class="text-xs sm:text-sm text-text-slate leading-relaxed mb-3.5">
        {{ description }}
      </p>

      <div class="flex justify-between items-center flex-wrap gap-2 pt-3 border-t border-dashed border-border-color">
        <div>
          <span class="text-xs text-text-muted font-medium">Harga Metasearch Termurah: </span>
          <span class="font-mono font-black text-sm text-coral">
            {{ formattedPrice }}
          </span>
        </div>
        <AppButton 
          variant="turquoise" 
          size="sm"
          @click="$emit('action')"
        >
          {{ actionText }}
        </AppButton>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

export interface ActivityCardProps {
  time: string
  title: string
  tag?: string
  description: string
  price?: number | string
  actionText?: string
}

const props = withDefaults(defineProps<ActivityCardProps>(), {
  actionText: 'Lihat Detail ➔'
})

defineEmits<{
  (e: 'action'): void
}>()

const formattedPrice = computed(() => {
  if (typeof props.price === 'number') {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0
    }).format(props.price)
  }
  return props.price || 'Gratis'
})
</script>
