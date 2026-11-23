<script setup lang="ts">
export interface ToggleOption {
  value: string | number
  label: string
  badge?: string
  badgeVariant?: 'coral' | 'sunny' | 'turquoise' | 'lime' | 'purple'
}

interface Props {
  modelValue: string | number
  options: (ToggleOption | string)[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'change', value: string | number): void
}>()

const normalizedOptions = computed<ToggleOption[]>(() => {
  return props.options.map(opt => {
    if (typeof opt === 'string' || typeof opt === 'number') {
      return { value: opt, label: String(opt) }
    }
    return opt
  })
})

function selectOption(val: string | number) {
  emit('update:modelValue', val)
  emit('change', val)
}
</script>

<template>
  <div class="inline-flex p-1 bg-sand border-2 border-border-bold rounded-full shadow-pop-sm">
    <button
      v-for="opt in normalizedOptions"
      :key="String(opt.value)"
      type="button"
      class="px-4 py-1.5 rounded-full font-bold text-xs transition-all duration-200 cursor-pointer select-none flex items-center gap-1.5"
      :class="modelValue === opt.value ? 'bg-sunny text-navy shadow-pop-sm border border-border-bold' : 'text-navy-slate hover:text-navy border border-transparent'"
      @click="selectOption(opt.value)"
    >
      <span>{{ opt.label }}</span>
      <AppBadge
        v-if="opt.badge"
        :variant="opt.badgeVariant || 'coral'"
        style="font-size: 0.65rem; padding: 1px 6px;"
      >
        {{ opt.badge }}
      </AppBadge>
    </button>
  </div>
</template>
