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

const modifierClass = computed(() => {
  if (props.color === 'lime') return 'check-lime'
  if (props.color === 'coral') return 'check-coral'
  if (props.color === 'sunny') return 'check-sunny'
  return ''
})

function handleChange(e: Event) {
  const target = e.target as HTMLInputElement
  emit('update:modelValue', target.checked)
  emit('change', e)
}
</script>

<template>
  <label
    class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border-2 border-border-bold shadow-pop-sm font-bold text-[0.8rem] text-navy cursor-pointer select-none transition-all duration-200 ease-bounce hover:-translate-y-0.5 hover:shadow-pop hover:bg-sand-alt"
    :class="[
      modelValue ? 'bg-turquoise-tint border-border-bold' : 'bg-white',
      disabled ? 'opacity-60 cursor-not-allowed pointer-events-none' : ''
    ]"
  >
    <input
      type="checkbox"
      :checked="modelValue"
      :class="['!w-[17px] !h-[17px] !rounded-[5px] !shadow-[1.5px_1.5px_0px_#0F2942]', modifierClass]"
      :disabled="disabled"
      @change="handleChange"
    >
    <span>
      <slot>{{ label }}</slot>
    </span>
  </label>
</template>
