<script setup lang="ts">
interface Props {
  tint?: 'ocean' | 'coral' | 'lime' | 'sunny' | 'purple' | 'sand' | 'none'
  badgeText?: string
  badgeVariant?: 'sunny' | 'coral' | 'turquoise' | 'lime' | 'purple'
  title?: string
  description?: string
}

const props = withDefaults(defineProps<Props>(), {
  tint: 'ocean',
  badgeText: undefined,
  badgeVariant: 'sunny',
  title: undefined,
  description: undefined
})

const tintClass = computed(() => {
  const tintMap: Record<string, string> = {
    ocean: 'bg-turquoise-tint',
    coral: 'bg-coral-tint',
    lime: 'bg-lime-tint',
    sunny: 'bg-sunny-tint',
    purple: 'bg-purple-tint',
    sand: 'bg-sand-alt',
    none: 'bg-white'
  }
  return tintMap[props.tint] || tintMap.ocean
})
</script>

<template>
  <div
    class="border-2 border-border-bold rounded-xl shadow-pop p-7 relative overflow-hidden flex flex-col justify-between transition-all duration-200"
    :class="tintClass"
  >
    <div>
      <div v-if="$slots.badge || badgeText" class="mb-3">
        <slot name="badge">
          <AppBadge :variant="badgeVariant" pop>
            {{ badgeText }}
          </AppBadge>
        </slot>
      </div>

      <slot name="header">
        <h3 v-if="title" class="text-xl font-bold font-display text-navy leading-snug">
          {{ title }}
        </h3>
        <p v-if="description" class="text-navy-slate text-sm mt-1.5 leading-relaxed">
          {{ description }}
        </p>
      </slot>

      <slot />
    </div>

    <div v-if="$slots.action || $slots.footer" class="mt-5">
      <slot name="action" />
      <slot name="footer" />
    </div>
  </div>
</template>
