<script setup lang="ts">
export interface SearchTabItem {
  id: string
  label: string
  to?: string
}

interface Props {
  modelValue?: string
  tabs?: SearchTabItem[]
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: 'flight',
  tabs: () => [
    { id: 'flight', label: '✈️ Tiket Pesawat' },
    { id: 'hotel', label: '🏨 Hotel & Villa' },
    { id: 'ai', label: '🤖 AI Smart Trip' }
  ]
})

const emit = defineEmits<{
  (e: 'update:modelValue', id: string): void
  (e: 'change', id: string): void
}>()

function selectTab(id: string) {
  emit('update:modelValue', id)
  emit('change', id)
}
</script>

<template>
  <div class="flex items-center justify-between flex-wrap gap-3 mb-5 pb-4 border-b-2 border-dashed border-border w-full select-none">
    <div class="flex items-center gap-2.5 flex-wrap">
      <template v-for="tab in tabs" :key="tab.id">
        <NuxtLink
          v-if="tab.to"
          :to="tab.to"
          class="inline-flex items-center gap-2 px-[18px] py-2.5 rounded-full font-bold text-[0.92rem] transition-all duration-200 cursor-pointer"
          :class="modelValue === tab.id
            ? 'bg-turquoise text-white border-2 border-border-bold shadow-pop-sm'
            : 'text-navy-slate bg-sand border-2 border-border hover:border-border-bold hover:text-navy'"
        >
          {{ tab.label }}
        </NuxtLink>

        <button
          v-else
          type="button"
          class="inline-flex items-center gap-2 px-[18px] py-2.5 rounded-full font-bold text-[0.92rem] transition-all duration-200 cursor-pointer"
          :class="modelValue === tab.id
            ? 'bg-turquoise text-white border-2 border-border-bold shadow-pop-sm'
            : 'text-navy-slate bg-sand border-2 border-border hover:border-border-bold hover:text-navy'"
          @click="selectTab(tab.id)"
        >
          {{ tab.label }}
        </button>
      </template>
    </div>

    <div v-if="$slots.extra" class="flex items-center gap-3 flex-wrap">
      <slot name="extra" />
    </div>
  </div>
</template>
