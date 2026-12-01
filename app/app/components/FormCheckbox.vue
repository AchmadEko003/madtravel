<script setup lang="ts">
interface Props {
  modelValue?: boolean | (string | number)[]
  variant?: 'turquoise' | 'coral' | 'lime' | 'sky'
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
  (e: 'update:modelValue', val: boolean | (string | number)[]): void
  (e: 'change', event: Event): void
}>()

const isChecked = computed(() => {
  if (Array.isArray(props.modelValue)) {
    return props.value !== undefined && props.modelValue.includes(props.value)
  }
  return Boolean(props.modelValue)
})

const modifierClass = computed(() => {
  if (props.variant === 'coral') return 'check-coral'
  if (props.variant === 'lime') return 'check-lime'
  if (props.variant === 'sky') return 'check-sky'
  return ''
})

function handleChange(e: Event) {
  const target = e.target as HTMLInputElement
  if (Array.isArray(props.modelValue) && props.value !== undefined) {
    const next = target.checked
      ? [...props.modelValue, props.value]
      : props.modelValue.filter(v => v !== props.value)
    emit('update:modelValue', next)
  } else {
    emit('update:modelValue', target.checked)
  }
  emit('change', e)
}
</script>

<template>
  <label class="inline-flex items-center gap-2 font-bold text-sm text-navy cursor-pointer select-none">
    <input
      type="checkbox"
      :name="name"
      :value="value"
      :checked="isChecked"
      :class="modifierClass"
      :disabled="disabled"
      @change="handleChange"
    >
    <span v-if="label || $slots.default">
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>
