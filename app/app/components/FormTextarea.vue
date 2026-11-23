<script setup lang="ts">
interface Props {
  modelValue?: string
  label?: string
  id?: string
  name?: string
  placeholder?: string
  required?: boolean
  disabled?: boolean
  rows?: number
  maxLength?: number
  hint?: string
  errorMessage?: string
  isValid?: boolean
  isInvalid?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  label: undefined,
  id: undefined,
  name: undefined,
  placeholder: '',
  required: false,
  disabled: false,
  rows: 3,
  maxLength: undefined,
  hint: undefined,
  errorMessage: undefined,
  isValid: false,
  isInvalid: false
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'input', event: Event): void
  (e: 'change', event: Event): void
}>()

const textareaId = computed(() => props.id || (props.label ? `textarea-${Math.random().toString(36).substring(2, 9)}` : undefined))
const computedInvalid = computed(() => props.isInvalid || !!props.errorMessage)

const textareaClasses = computed(() => {
  const base = 'w-full px-4 py-3 bg-white border-2 border-border rounded-md text-[0.94rem] font-medium text-navy placeholder:text-navy-muted shadow-pop-sm transition-all focus:outline-none focus:border-border-bold focus:shadow-pop disabled:bg-sand-alt disabled:text-navy-muted disabled:cursor-not-allowed resize-y'

  const stateClass = computedInvalid.value
    ? '!border-coral !shadow-pop-coral focus:!border-coral'
    : props.isValid
      ? '!border-lime focus:!border-lime'
      : ''

  return [base, stateClass].filter(Boolean).join(' ')
})

function handleInput(e: Event) {
  const target = e.target as HTMLTextAreaElement
  emit('update:modelValue', target.value)
  emit('input', e)
}

function handleChange(e: Event) {
  emit('change', e)
}
</script>

<template>
  <div class="flex flex-col mb-4">
    <label v-if="label" :for="textareaId" class="font-bold text-xs text-navy uppercase tracking-wider mb-2 flex items-center justify-between select-none">
      <span>
        {{ label }}
        <span v-if="required" class="text-coral ml-1">*</span>
      </span>
      <slot name="label-right" />
    </label>

    <textarea
      :id="textareaId"
      :name="name"
      :value="modelValue"
      :placeholder="placeholder"
      :required="required"
      :disabled="disabled"
      :rows="rows"
      :maxlength="maxLength"
      :class="textareaClasses"
      @input="handleInput"
      @change="handleChange"
    />

    <span v-if="computedInvalid && errorMessage" class="block text-xs font-bold text-coral mt-1.5">
      ⚠️ {{ errorMessage }}
    </span>
    <span v-else-if="hint" class="block text-xs font-medium text-navy-slate mt-1.5">
      {{ hint }}
    </span>
  </div>
</template>
