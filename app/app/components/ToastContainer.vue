<script setup lang="ts">
const { toasts, removeToast } = useToast()

const iconMap: Record<string, string> = {
  turquoise: '🌴',
  coral: '🔥',
  sunny: '⚡',
  lime: '✅'
}
</script>

<template>
  <Teleport to="body">
    <div v-if="toasts.length > 0" class="fixed bottom-6 right-6 z-[9999] flex flex-col gap-2.5 pointer-events-none">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="pointer-events-auto bg-white text-navy border-2 border-border-bold shadow-pop rounded-md p-4 min-w-[300px] max-w-[400px] flex items-center gap-3"
          role="alert"
        >
          <div class="text-2xl flex-shrink-0">
            {{ iconMap[toast.type] || '✨' }}
          </div>
          <div class="flex-1">
            <div class="font-extrabold text-sm text-navy">
              {{ toast.title }}
            </div>
            <div class="text-xs text-navy-slate mt-0.5">
              {{ toast.message }}
            </div>
          </div>
          <button
            type="button"
            class="font-extrabold text-navy-muted hover:text-navy p-1 bg-transparent border-none cursor-pointer"
            aria-label="Tutup Notifikasi"
            @click="removeToast(toast.id)"
          >
            ✕
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
}
.toast-enter-from {
  opacity: 0;
  transform: translateY(20px);
}
.toast-leave-to {
  opacity: 0;
  transform: translateY(10px);
}
</style>
