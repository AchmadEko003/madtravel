<script setup lang="ts">
interface Props {
  variant?: 'sunny' | 'coral' | 'turquoise' | 'lime' | 'purple'
  pop?: boolean
  type?: 'badge' | 'highlight' | 'promo' | 'nav' | 'brand'
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'sunny',
  pop: false,
  type: 'badge'
})

const badgeClasses = computed(() => {
  if (props.type === 'highlight') {
    return 'bg-sunny text-navy px-3.5 py-0.5 rounded-full border-2 border-border-bold shadow-pop-sm inline-block -rotate-1 font-bold text-xs select-none'
  }
  if (props.type === 'promo') {
    return 'bg-coral text-white px-2.5 py-0.5 rounded-full font-extrabold text-[0.7rem] uppercase tracking-wider inline-block select-none'
  }
  if (props.type === 'nav') {
    return 'bg-sunny text-navy text-[0.65rem] font-extrabold px-1.5 py-0.5 rounded border border-border-bold ml-1.5 inline-block select-none'
  }
  if (props.type === 'brand') {
    return 'bg-turquoise text-white text-[0.65rem] font-extrabold px-2 py-0.5 rounded-full tracking-wider uppercase ml-2 inline-block select-none'
  }

  const base = 'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide whitespace-nowrap select-none transition-all'

  const variantStyles: Record<string, string> = {
    sunny: 'bg-sunny text-navy',
    coral: 'bg-coral-tint text-coral border-[1.5px] border-coral-light',
    turquoise: 'bg-turquoise-tint text-turquoise-dark border-[1.5px] border-turquoise-light',
    lime: 'bg-lime-tint text-lime-dark border-[1.5px] border-emerald-200',
    purple: 'bg-purple-tint text-purple-play border-[1.5px] border-purple-200'
  }

  const popStyle = props.pop ? 'border-2 border-border-bold shadow-pop-sm' : ''

  return [base, variantStyles[props.variant] || variantStyles.sunny, popStyle].filter(Boolean).join(' ')
})
</script>

<template>
  <span :class="badgeClasses">
    <slot />
  </span>
</template>
