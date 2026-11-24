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
  const base = 'w-full px-4 py-3 bg-white border-2 border-border-bold rounded-md text-[0.94rem] font-semibold text-navy placeholder:text-navy-muted placeholder:font-normal shadow-pop-sm min-h-[110px] resize-y leading-relaxed transition-all duration-200 hover:bg-[#FFFDF8] focus:bg-white focus:border-border-bold focus:shadow-pop focus:-translate-x-px focus:-translate-y-px focus:outline-none disabled:bg-sand-alt disabled:opacity-65 disabled:cursor-not-allowed disabled:shadow-none disabled:transform-none'

  const stateClass = computedInvalid.value
    ? '!border-coral !shadow-[2px_2px_0px_#FF5A36] !bg-coral-tint'
    : props.isValid
      ? '!border-lime !shadow-[2px_2px_0px_#10B981] !bg-lime-tint'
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
  <div class="flex flex-col gap-1.5 mb-4 w-full">
    <label v-if="label" :for="textareaId" class="text-[0.82rem] font-extrabold text-navy uppercase tracking-wider flex items-center justify-between select-none">
      <span class="flex items-center gap-1.5">
        {{ label }}
        <span v-if="required" class="text-coral font-bold">*</span>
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

    <span v-if="computedInvalid && errorMessage" class="text-[0.76rem] font-bold text-coral mt-0.5">
      ⚠️ {{ errorMessage }}
    </span>
    <span v-else-if="hint" class="text-[0.76rem] font-medium text-navy-slate mt-0.5">
      {{ hint }}
    </span>
  </div>
</template>
