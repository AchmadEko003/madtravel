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

const modifierClass = computed(() => {
  if (props.variant === 'coral') return 'check-coral'
  if (props.variant === 'lime') return 'check-lime'
  if (props.variant === 'sunny') return 'check-sunny'
  return ''
})

function handleChange(e: Event) {
  const target = e.target as HTMLInputElement
  emit('update:modelValue', target.checked)
  emit('change', e)
}
</script>

<template>
  <label class="inline-flex items-center gap-2 font-bold text-sm text-navy cursor-pointer select-none">
    <input
      type="checkbox"
      :name="name"
      :value="value"
      :checked="modelValue"
      :class="modifierClass"
      :disabled="disabled"
      @change="handleChange"
    >
    <span v-if="label || $slots.default">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>
