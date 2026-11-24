<script setup lang="ts">
interface Props {
  title?: string
  disabled?: boolean
}

withDefaults(defineProps<Props>(), {
  title: 'Tukar Rute Keberangkatan & Tujuan',
  disabled: false
})

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()
</script>

<template>
  <button
    type="button"
    class="w-10 h-10 rounded-full bg-sunny text-navy border-2 border-border-bold shadow-pop-sm hover:rotate-180 hover:scale-110 hover:bg-coral hover:text-white flex items-center justify-center font-bold text-base transition-all duration-200 ease-bounce flex-shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed select-none active:translate-x-0.5 active:translate-y-0.5"
    :title="title"
    :disabled="disabled"
    :aria-label="title"
    @click="emit('click', $event)"
  >
    <slot>
      <span>⇄</span>
    </slot>
  </button>
</template>
