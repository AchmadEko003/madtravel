<script setup lang="ts">
interface Props {
  modelValue?: boolean
  label?: string
  color?: 'default' | 'lime' | 'coral' | 'sunny'
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  label: undefined,
  color: 'default',
  disabled: false
})

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'change', event: Event): void
}>()

const accentClass = computed(() => {
  if (props.color === 'lime') return 'accent-lime'
  if (props.color === 'coral') return 'accent-coral'
  if (props.color === 'sunny') return 'accent-sunny'
  return 'accent-turquoise'
})

function handleChange(e: Event) {
  const target = e.target as HTMLInputElement
  emit('update:modelValue', target.checked)
  emit('change', e)
}
</script>

<template>
  <label
    class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border-2 border-border-bold shadow-pop-sm font-bold text-xs text-navy cursor-pointer select-none transition-all hover:bg-sand-alt"
    :class="disabled ? 'opacity-60 cursor-not-allowed' : ''"
  >
    <input
      type="checkbox"
      :checked="modelValue"
      :class="['w-4 h-4 rounded cursor-pointer', accentClass]"
      :disabled="disabled"
      @change="handleChange"
    >
    <span>
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>
