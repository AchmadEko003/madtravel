<script setup lang="ts">
interface Props {
  variant?: 'default' | 'pop'
  as?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  as: 'div'
})

const cardClass = computed(() => {
  const base = 'bg-white rounded-lg p-6 transition-all duration-200'
  return props.variant === 'pop'
    ? `${base} border-2 border-border-bold shadow-pop hover:-translate-y-1 hover:shadow-pop-hover`
    : `${base} border-2 border-border shadow-soft`
})
</script>

<template>
  <component :is="as" :class="cardClass">
    <div v-if="$slots.header" class="mb-3">
      <slot name="header" />
    </div>

    <slot />

    <div v-if="$slots.footer" class="mt-4">
      <slot name="footer" />
    </div>
  </component>
</template>
