<script setup lang="ts">
interface Props {
  modelValue?: boolean
  title?: string
  subtitle?: string
  badgeText?: string
  badgeVariant?: 'sky' | 'coral' | 'turquoise' | 'lime' | 'purple'
  maxWidth?: string
  closeOnBackdrop?: boolean
  closeOnEscape?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  title: undefined,
  subtitle: undefined,
  badgeText: undefined,
  badgeVariant: 'sky',
  maxWidth: '540px',
  closeOnBackdrop: true,
  closeOnEscape: true
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'close'): void
}>()

function close() {
  emit('update:modelValue', false)
  emit('close')
}

function handleBackdropClick(event: MouseEvent) {
  if (props.closeOnBackdrop && event.target === event.currentTarget) {
    close()
  }
}

function handleKeyDown(event: KeyboardEvent) {
  if (props.closeOnEscape && event.key === 'Escape' && props.modelValue) {
    close()
  }
}

watch(
  () => props.modelValue,
  (val) => {
    if (import.meta.client) {
      if (val) {
        document.body.style.overflow = 'hidden'
      } else {
        document.body.style.overflow = ''
      }
    }
  }
)

onMounted(() => {
  if (import.meta.client) {
    document.addEventListener('keydown', handleKeyDown)
  }
})

onUnmounted(() => {
  if (import.meta.client) {
    document.body.style.overflow = ''
    document.removeEventListener('keydown', handleKeyDown)
  }
})
</script>

<template>
  <Teleport to="body">
    <div
      v-if="modelValue"
      class="fixed inset-0 bg-navy/60 backdrop-blur-sm z-[1000] flex items-center justify-center p-5 transition-all duration-200"
      role="dialog"
      aria-modal="true"
      @click="handleBackdropClick"
    >
      <div
        class="bg-white border-[3px] border-border-bold rounded-xl shadow-[10px_10px_0px_#0F2942] p-7 w-full max-h-[90vh] overflow-y-auto"
        :style="{ maxWidth }"
      >
        <!-- Modal Header -->
        <div class="flex justify-between items-start mb-4">
          <div>
            <div v-if="$slots.badge || badgeText" class="mb-1.5">
              <slot name="badge">
                <AppBadge :variant="badgeVariant" pop>
                  {{ badgeText }}
                </AppBadge>
              </slot>
            </div>

            <slot name="header">
              <h3 v-if="title" class="text-xl font-bold font-display text-navy">
                {{ title }}
              </h3>
              <p v-if="subtitle" class="text-xs text-navy-slate mt-0.5">
                {{ subtitle }}
              </p>
            </slot>
          </div>

          <button
            type="button"
            class="w-8 h-8 rounded-full border-2 border-border-bold shadow-pop-sm hover:shadow-pop flex items-center justify-center font-bold text-xs text-navy hover:bg-sand-alt transition-all cursor-pointer"
            aria-label="Tutup Dialog"
            @click="close"
          >
            ✕
          </button>
        </div>

        <!-- Modal Body -->
        <div class="mb-6">
          <slot />
        </div>

        <!-- Modal Footer Actions -->
        <div v-if="$slots.footer" class="flex items-center justify-end gap-3 pt-3 border-t border-dashed border-border">
          <slot name="footer" :close="close" />
        </div>
      </div>
    </div>
  </Teleport>
</template>
