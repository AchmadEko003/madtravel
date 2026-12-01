<script setup lang="ts">
interface Props {
  variant?: 'primary' | 'turquoise' | 'sky' | 'outline' | 'ghost'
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
  const base = 'inline-flex items-center justify-center gap-2 font-bold select-none whitespace-nowrap transition-all duration-200 ease-bounce cursor-pointer'
  const radiusClass = props.variant === 'ghost' ? 'rounded-md' : 'rounded-full'

  const variantStyles: Record<string, string> = {
    primary: 'bg-coral hover:bg-coral-hover text-white border-2 border-border-bold shadow-pop hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop-hover active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-active',
    turquoise: 'bg-turquoise hover:bg-turquoise-dark text-white border-2 border-border-bold shadow-pop hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop-hover active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-active',
    sky: 'bg-sky hover:bg-sky-hover text-white border-2 border-border-bold shadow-pop hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop-hover active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-active',
    outline: 'bg-white hover:bg-sand-alt text-navy border-2 border-border-bold shadow-pop-sm hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-pop active:translate-x-0.5 active:translate-y-0.5 active:shadow-pop-active',
    ghost: 'bg-transparent hover:bg-navy/5 text-navy-slate hover:text-navy px-3.5 py-2 border-none shadow-none active:translate-y-0.5'
  }

  const sizeStyles: Record<string, string> = {
    sm: 'px-4 py-2 text-[0.85rem]',
    md: 'px-[22px] py-3 text-[0.95rem]',
    lg: 'px-[30px] py-[15px] text-[1.05rem]'
  }

  return [
    base,
    radiusClass,
    variantStyles[props.variant] || variantStyles.primary,
    props.variant !== 'ghost' ? (sizeStyles[props.size] || sizeStyles.md) : '',
    props.block ? 'w-full' : '',
    props.disabled ? 'opacity-60 cursor-not-allowed pointer-events-none shadow-none transform-none' : ''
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
