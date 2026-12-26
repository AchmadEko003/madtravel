<script setup lang="ts">
interface Props {
  pillText?: string
  message?: string
}

withDefaults(defineProps<Props>(), {
  pillText: '✨ DIRECT BOOKING',
  message: 'Pesan hotel & villa pilihan dengan harga jujur dan konfirmasi instan!'
})
</script>

<template>
  <div class="bg-navy text-white py-2 px-4 text-[0.82rem] font-semibold border-b-2 border-border-bold select-none">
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
