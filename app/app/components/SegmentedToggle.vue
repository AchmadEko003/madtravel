<script setup lang="ts">
export interface ToggleOption {
  value: string | number
  label: string
  badge?: string
  badgeVariant?: 'coral' | 'sky' | 'turquoise' | 'lime' | 'purple'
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
  <div class="inline-flex items-center gap-2.5 bg-white border-2 border-border-bold rounded-full p-1.5 shadow-pop-sm select-none">
    <button
      v-for="opt in normalizedOptions"
      :key="String(opt.value)"
      type="button"
      class="px-[18px] py-2 rounded-full font-extrabold text-[0.88rem] transition-all duration-200 ease-bounce cursor-pointer flex items-center gap-1.5"
      :class="modelValue === opt.value
        ? 'bg-sky text-white border-2 border-border-bold shadow-none'
        : 'text-navy-slate hover:text-navy border-2 border-transparent'"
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
