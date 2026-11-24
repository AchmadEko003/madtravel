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
    class="bg-sand border-2 border-border rounded-md px-3.5 py-2.5 transition-all duration-200 relative cursor-pointer select-none focus-within:border-border-bold focus-within:bg-white focus-within:shadow-pop-sm"
    @click="emit('click', $event)"
  >
    <div v-if="label || $slots.label" class="flex items-center gap-1.5 text-[0.72rem] font-extrabold uppercase tracking-wider text-navy-muted mb-0.5">
      <slot name="label">{{ label }}</slot>
    </div>

    <input
      type="text"
      class="w-full border-none outline-none font-bold text-[0.98rem] text-navy bg-transparent p-0 placeholder:text-navy-muted focus:ring-0 focus:outline-none"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :readonly="readonly"
      @input="handleInput"
    >

    <div v-if="subtext || $slots.subtext" class="text-[0.74rem] text-navy-slate font-medium truncate mt-0.5">
      <slot name="subtext">{{ subtext }}</slot>
    </div>
  </div>
</template>
