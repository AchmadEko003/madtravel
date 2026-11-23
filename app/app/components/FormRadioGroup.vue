<script setup lang="ts">
export interface RadioOption {
  value: string | number
  label: string
}

interface Props {
  modelValue?: string | number
  options: (RadioOption | string)[]
  name?: string
  label?: string
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  name: undefined,
  label: undefined,
  disabled: false
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'change', value: string | number): void
}>()

const groupName = computed(() => props.name || `radio-group-${Math.random().toString(36).substring(2, 9)}`)

const normalizedOptions = computed<RadioOption[]>(() => {
  return props.options.map(opt => {
    if (typeof opt === 'string' || typeof opt === 'number') {
      return { value: opt, label: String(opt) }
    }
    return opt
  })
})

function handleChange(val: string | number) {
  emit('update:modelValue', val)
  emit('change', val)
}
</script>

<template>
  <div class="flex flex-col mb-4">
    <label v-if="label" class="font-bold text-xs text-navy uppercase tracking-wider mb-2 flex items-center justify-between select-none">
      <span>{{ label }}</span>
      <slot name="label-right" />
    </label>

    <div class="flex gap-4 flex-wrap items-center mt-1">
      <label
        v-for="opt in normalizedOptions"
        :key="String(opt.value)"
        class="flex items-center gap-2 font-bold text-sm text-navy cursor-pointer select-none"
      >
        <input
          type="radio"
          :name="groupName"
          :value="opt.value"
          :checked="modelValue === opt.value"
          :disabled="disabled"
          class="w-4.5 h-4.5 accent-coral cursor-pointer"
          @change="handleChange(opt.value)"
        >
        <span>
          <slot name="option" :option="opt">
            {{ opt.label }}
          </slot>
        </span>
      </label>
    </div>
  </div>
</template>
