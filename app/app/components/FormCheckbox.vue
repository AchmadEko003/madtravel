<script setup lang="ts">
interface Props {
  modelValue?: boolean
  variant?: 'turquoise' | 'coral' | 'lime' | 'sunny'
  label?: string
  disabled?: boolean
  name?: string
  value?: string | number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  variant: 'turquoise',
  label: undefined,
  disabled: false,
  name: undefined,
  value: undefined
})

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'change', event: Event): void
}>()

const accentClass = computed(() => {
  if (props.variant === 'coral') return 'accent-coral'
  if (props.variant === 'lime') return 'accent-lime'
  if (props.variant === 'sunny') return 'accent-sunny'
  return 'accent-turquoise'
})

function handleChange(e: Event) {
  const target = e.target as HTMLInputElement
  emit('update:modelValue', target.checked)
  emit('change', e)
}
</script>

<template>
  <label class="flex items-center gap-2 font-bold text-sm text-navy cursor-pointer select-none">
    <input
      type="checkbox"
      :name="name"
      :value="value"
      :checked="modelValue"
      :class="['w-4.5 h-4.5 rounded cursor-pointer border-2 border-border-bold', accentClass]"
      :disabled="disabled"
      @change="handleChange"
    >
    <span v-if="label || $slots.default">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>
