<script setup lang="ts">
interface Props {
  modelValue?: string
  label?: string
  placeholder?: string
  subtext?: string
  disabled?: boolean
  readonly?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  label: undefined,
  placeholder: '',
  subtext: undefined,
  disabled: false,
  readonly: false
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void
  (e: 'input', event: Event): void
  (e: 'click', event: MouseEvent): void
}>()

function handleInput(e: Event) {
  const target = e.target as HTMLInputElement
  emit('update:modelValue', target.value)
  emit('input', e)
}
</script>

<template>
  <div
    class="bg-white border-2 border-border-bold rounded-md shadow-pop-sm hover:shadow-pop p-3 transition-all cursor-pointer select-none"
    @click="emit('click', $event)"
  >
    <div v-if="label || $slots.label" class="text-[0.75rem] font-extrabold text-navy-muted uppercase tracking-wider">
      <slot name="label">{{ label }}</slot>
    </div>

    <input
      type="text"
      class="w-full border-none outline-none font-extrabold text-base text-navy bg-transparent p-0 mt-0.5 placeholder:text-navy-muted focus:ring-0"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      @input="handleInput"
    >

    <div v-if="subtext || $slots.subtext" class="text-xs text-navy-slate font-medium truncate mt-0.5">
      <slot name="subtext">{{ subtext }}</slot>
    </div>
  </div>
</template>
