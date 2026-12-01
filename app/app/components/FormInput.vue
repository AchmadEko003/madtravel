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

const slots = useSlots()
const inputId = computed(() => props.id || (props.label ? `input-${Math.random().toString(36).substring(2, 9)}` : undefined))
const computedInvalid = computed(() => props.isInvalid || !!props.errorMessage)

const inputClasses = computed(() => {
  const base = 'w-full px-4 py-3 bg-white border-2 border-border-bold text-[0.94rem] font-semibold text-navy placeholder:text-navy-muted placeholder:font-normal shadow-pop-sm transition-all duration-200 hover:bg-[#FFFDF8] focus:bg-white focus:border-border-bold focus:shadow-pop focus:-translate-x-px focus:-translate-y-px focus:outline-none disabled:bg-sand-alt disabled:opacity-65 disabled:cursor-not-allowed disabled:shadow-none disabled:transform-none'

  const stateClass = computedInvalid.value
    ? '!border-coral !shadow-[2px_2px_0px_#FF5A36] !bg-coral-tint'
    : props.isValid
      ? '!border-lime !shadow-[2px_2px_0px_#10B981] !bg-lime-tint'
      : ''

  const hasPrefix = Boolean(props.prefix || slots.prefix)
  const hasAppend = Boolean(slots.append)

  const groupClass = hasPrefix && hasAppend
    ? 'rounded-none'
    : hasPrefix
      ? 'rounded-none rounded-r-md'
      : hasAppend
        ? 'rounded-none rounded-l-md'
        : 'rounded-md'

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
  <div class="flex flex-col gap-1.5 mb-4 w-full">
    <label v-if="label" :for="inputId" class="text-[0.82rem] font-extrabold text-navy uppercase tracking-wider flex items-center justify-between select-none">
      <span class="flex items-center gap-1.5">
        {{ label }}
        <span v-if="required" class="text-coral font-bold">*</span>
      </span>
      <slot name="label-right" />
    </label>

    <!-- With prefix addon or suffix action -->
    <div
      v-if="$slots.prefix || prefix || $slots.suffix || $slots.append"
      class="flex items-stretch w-full group focus-within:shadow-none"
    >
      <span
        v-if="$slots.prefix || prefix"
        class="inline-flex items-center justify-center px-3.5 py-2.5 bg-sky text-white border-2 border-r-0 border-border-bold rounded-l-md font-extrabold text-[0.88rem] flex-shrink-0 select-none shadow-[0px_2px_0px_#0F2942] group-focus-within:shadow-pop transition-all"
      >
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

      <span
        v-if="$slots.suffix"
        class="inline-flex items-center justify-center px-3.5 py-2.5 bg-sky text-white border-2 border-l-0 border-border-bold rounded-r-md font-extrabold text-[0.88rem] flex-shrink-0 select-none shadow-pop-sm group-focus-within:shadow-pop transition-all"
      >
        <slot name="suffix" />
      </span>

      <div v-if="$slots.append" class="flex-shrink-0 flex items-stretch">
        <slot name="append" />
      </div>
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

    <span v-if="computedInvalid && errorMessage" class="text-[0.76rem] font-bold text-coral mt-0.5">
      ⚠️ {{ errorMessage }}
    </span>

    <span
      v-else-if="hint"
      class="text-[0.76rem] mt-0.5"
      :class="isValid ? 'text-lime-dark font-bold' : 'text-navy-slate font-medium'"
    >
      {{ hint }}
    </span>
  </div>
</template>
