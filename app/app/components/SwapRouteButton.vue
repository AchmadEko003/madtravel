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
    class="w-11 h-11 rounded-full bg-white border-2 border-border-bold shadow-pop-sm hover:shadow-pop hover:bg-sand-alt flex items-center justify-center font-extrabold text-lg text-navy transition-all duration-200 cursor-pointer active:translate-x-[2px] active:translate-y-[2px] disabled:opacity-60 disabled:cursor-not-allowed"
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
