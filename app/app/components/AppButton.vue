<script setup lang="ts">
interface Props {
  variant?: 'primary' | 'turquoise' | 'sunny' | 'outline' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  type?: 'button' | 'submit' | 'reset'
  to?: string
  block?: boolean
  disabled?: boolean
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'primary',
  size: 'md',
  type: 'button',
  to: undefined,
  block: false,
  disabled: false,
  title: undefined
})

const emit = defineEmits<{
  (e: 'click', event: MouseEvent): void
}>()

const buttonClasses = computed(() => {
  const base = 'inline-flex items-center justify-center gap-2 rounded-full font-bold select-none whitespace-nowrap transition-all duration-200 cursor-pointer active:translate-x-[2px] active:translate-y-[2px]'

  const variantStyles: Record<string, string> = {
    primary: 'bg-coral hover:bg-coral-hover text-white border-2 border-border-bold shadow-pop hover:shadow-pop-sm',
    turquoise: 'bg-turquoise hover:bg-turquoise-dark text-white border-2 border-border-bold shadow-pop hover:shadow-pop-sm',
    sunny: 'bg-sunny hover:bg-sunny-dark text-navy border-2 border-border-bold shadow-pop hover:shadow-pop-sm',
    outline: 'bg-white hover:bg-sand-alt text-navy border-2 border-border-bold shadow-pop-sm hover:shadow-pop',
    ghost: 'bg-transparent hover:bg-sand-alt text-navy-slate hover:text-navy border-2 border-transparent'
  }

  const sizeStyles: Record<string, string> = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-5.5 py-3 text-[0.95rem]',
    lg: 'px-7.5 py-3.5 text-base'
  }

  return [
    base,
    variantStyles[props.variant] || variantStyles.primary,
    sizeStyles[props.size] || sizeStyles.md,
    props.block ? 'w-full' : '',
    props.disabled ? 'opacity-60 cursor-not-allowed pointer-events-none' : ''
  ].filter(Boolean).join(' ')
})

function handleClick(event: MouseEvent) {
  if (!props.disabled) {
    emit('click', event)
  }
}
</script>

<template>
  <NuxtLink
    v-if="to"
    :to="to"
    :class="buttonClasses"
    :title="title"
    :aria-disabled="disabled"
    @click="handleClick"
  >
    <slot name="icon-left" />
    <slot />
    <slot name="icon-right" />
  </NuxtLink>

  <button
    v-else
    :type="type"
    :class="buttonClasses"
    :disabled="disabled"
    :title="title"
    @click="handleClick"
  >
    <slot name="icon-left" />
    <slot />
    <slot name="icon-right" />
  </button>
</template>
