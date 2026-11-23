<script setup lang="ts">
interface Props {
  modelValue: number
  min?: number
  max?: number
  step?: number
  label?: string
  accentColor?: 'coral' | 'turquoise' | 'sunny' | 'lime'
  formatValue?: (val: number) => string
}

const props = withDefaults(defineProps<Props>(), {
  min: 0,
  max: 10000000,
  step: 100000,
  label: 'Bujet Maksimal',
  accentColor: 'coral',
  formatValue: (val: number) => `Rp ${val.toLocaleString('id-ID')}`
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: number): void
  (e: 'change', value: number): void
}>()

const accentClass = computed(() => {
  if (props.accentColor === 'turquoise') return 'accent-turquoise text-turquoise-dark'
  if (props.accentColor === 'sunny') return 'accent-sunny text-amber-600'
  if (props.accentColor === 'lime') return 'accent-lime text-lime-dark'
  return 'accent-coral text-coral'
})

function handleInput(e: Event) {
  const target = e.target as HTMLInputElement
  const num = Number(target.value)
  emit('update:modelValue', num)
}

function handleChange(e: Event) {
  const target = e.target as HTMLInputElement
  const num = Number(target.value)
  emit('change', num)
}
</script>

<template>
  <div class="bg-white border-2 border-border-bold rounded-md shadow-pop-sm p-4">
    <div class="flex justify-between items-center text-xs font-extrabold">
      <span class="text-navy uppercase tracking-wider">{{ label }}</span>
      <span class="font-mono text-sm" :class="accentClass.split(' ')[1]">
        {{ formatValue(modelValue) }}
      </span>
    </div>

    <input
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="modelValue"
      :class="['w-full mt-2 cursor-pointer', accentClass.split(' ')[0]]"
      @input="handleInput"
      @change="handleChange"
    >
  </div>
</template>
