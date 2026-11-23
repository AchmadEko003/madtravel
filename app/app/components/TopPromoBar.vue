<script setup lang="ts">
interface Props {
  pillText?: string
  message?: string
}

withDefaults(defineProps<Props>(), {
  pillText: '🔥 ALERT HARGA',
  message: 'Bandingkan tiket pesawat & hotel dari 120+ OTA dalam satu layar!'
})
</script>

<template>
  <div class="bg-navy text-white py-2 px-4 text-xs font-semibold border-b border-border-bold/20 select-none">
    <div class="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-center sm:text-left">
      <div class="flex items-center gap-2 flex-wrap justify-center sm:justify-start">
        <AppBadge type="promo">
          {{ pillText }}
        </AppBadge>
        <span class="text-slate-200">
          <slot>{{ message }}</slot>
        </span>
      </div>

      <div class="flex items-center gap-3 flex-shrink-0">
        <slot name="utils" />
      </div>
    </div>
  </div>
</template>
