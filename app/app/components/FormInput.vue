<script setup lang="ts">
interface Props {
  modelValue?: string | number
  label?: string
  id?: string
  name?: string
  type?: string
  placeholder?: string
  required?: boolean
  disabled?: boolean
  hint?: string
  errorMessage?: string
  isValid?: boolean
  isInvalid?: boolean
  prefix?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  label: undefined,
  id: undefined,
  name: undefined,
  type: 'text',
  placeholder: '',
  required: false,
  disabled: false,
  hint: undefined,
  errorMessage: undefined,
  isValid: false,
  isInvalid: false,
  prefix: undefined
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'input', event: Event): void
  (e: 'change', event: Event): void
}>()

const inputId = computed(() => props.id || (props.label ? `input-${Math.random().toString(36).substring(2, 9)}` : undefined))
const computedInvalid = computed(() => props.isInvalid || !!props.errorMessage)

const inputClasses = computed(() => {
  const base = 'w-full px-4 py-3 bg-white border-2 border-border rounded-md text-[0.94rem] font-medium text-navy placeholder:text-navy-muted shadow-pop-sm transition-all focus:outline-none focus:border-border-bold focus:shadow-pop disabled:bg-sand-alt disabled:text-navy-muted disabled:cursor-not-allowed'

  const stateClass = computedInvalid.value
    ? '!border-coral !shadow-pop-coral focus:!border-coral'
    : props.isValid
      ? '!border-lime focus:!border-lime'
      : ''

  const groupClass = (props.prefix || '$slots.prefix') && '$slots.append'
    ? 'rounded-none'
    : props.prefix || '$slots.prefix'
      ? 'rounded-l-none'
      : '$slots.append'
        ? 'rounded-r-none'
        : ''

  return [base, stateClass, groupClass].filter(Boolean).join(' ')
})

function handleInput(e: Event) {
  const target = e.target as HTMLInputElement
  emit('update:modelValue', target.value)
  emit('input', e)
}

function handleChange(e: Event) {
  emit('change', e)
}
</script>

<template>
  <div class="flex flex-col mb-4">
    <label v-if="label" :for="inputId" class="font-bold text-xs text-navy uppercase tracking-wider mb-2 flex items-center justify-between select-none">
      <span>
        {{ label }}
        <span v-if="required" class="text-coral ml-1">*</span>
      </span>
      <slot name="label-right" />
    </label>

    <!-- With prefix addon or suffix action -->
    <div v-if="$slots.prefix || prefix || $slots.suffix || $slots.append" class="flex items-stretch w-full">
      <span v-if="$slots.prefix || prefix" class="inline-flex items-center px-4 bg-sand border-2 border-r-0 border-border rounded-l-md font-bold text-navy-slate select-none text-sm">
        <slot name="prefix">{{ prefix }}</slot>
      </span>

      <input
        :id="inputId"
        :name="name"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :required="required"
        :disabled="disabled"
        :class="inputClasses"
        @input="handleInput"
        @change="handleChange"
      >

      <span v-if="$slots.suffix" class="inline-flex items-center px-4 bg-sand border-2 border-l-0 border-border rounded-r-md font-bold text-navy-slate select-none text-sm">
        <slot name="suffix" />
      </span>
      <slot name="append" />
    </div>

    <!-- Standard Input -->
    <input
      v-else
      :id="inputId"
      :name="name"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :required="required"
      :disabled="disabled"
      :class="inputClasses"
      @input="handleInput"
      @change="handleChange"
    >

    <span v-if="computedInvalid && errorMessage" class="block text-xs font-bold text-coral mt-1.5">
      ⚠️ {{ errorMessage }}
    </span>

    <span
      v-else-if="hint"
      class="block text-xs mt-1.5"
      :class="isValid ? 'text-lime-dark font-bold' : 'text-navy-slate font-medium'"
    >
      {{ hint }}
    </span>
  </div>
</template>
