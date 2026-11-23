<script setup lang="ts">
export type AlertVariant = 'lime' | 'sunny' | 'coral' | 'turquoise'

interface Props {
  variant?: AlertVariant
  icon?: string
  title?: string
  message?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'lime',
  icon: undefined,
  title: undefined,
  message: undefined
})

const defaultIcons: Record<AlertVariant, string> = {
  lime: '🎉',
  sunny: '⚠️',
  coral: '🚨',
  turquoise: '🌴'
}

const displayIcon = computed(() => props.icon || defaultIcons[props.variant] || 'ℹ️')

const styles = computed(() => {
  switch (props.variant) {
    case 'coral':
      return {
        container: 'bg-coral-tint border-coral',
        title: 'text-coral'
      }
    case 'sunny':
      return {
        container: 'bg-sunny-tint border-sunny-dark',
        title: 'text-navy'
      }
    case 'turquoise':
      return {
        container: 'bg-turquoise-tint border-turquoise',
        title: 'text-turquoise-dark'
      }
    case 'lime':
    default:
      return {
        container: 'bg-lime-tint border-lime',
        title: 'text-lime-dark'
      }
  }
})
</script>

<template>
  <div
    class="border-2 rounded-md p-4 flex items-center justify-between gap-3 my-3"
    :class="styles.container"
  >
    <div class="flex items-center gap-3">
      <span class="text-2xl flex-shrink-0">{{ displayIcon }}</span>
      <div>
        <div v-if="title" class="font-extrabold text-sm" :class="styles.title">
          {{ title }}
        </div>
        <div class="text-xs text-navy-slate mt-0.5">
          <slot>{{ message }}</slot>
        </div>
      </div>
    </div>

    <div v-if="$slots.action" class="flex-shrink-0">
      <slot name="action" />
    </div>
  </div>
</template>
