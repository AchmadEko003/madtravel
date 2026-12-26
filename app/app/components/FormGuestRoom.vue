<script setup lang="ts">
export interface GuestRoomValue {
  adults: number
  children: number
  rooms: number
}

interface Props {
  modelValue?: GuestRoomValue
  label?: string
  disabled?: boolean
  required?: boolean
  minRooms?: number
  maxRooms?: number
  minAdults?: number
  maxAdults?: number
  maxChildren?: number
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: () => ({ adults: 2, children: 0, rooms: 1 }),
  label: undefined,
  disabled: false,
  required: false,
  minRooms: 1,
  maxRooms: 8,
  minAdults: 1,
  maxAdults: 16,
  maxChildren: 8
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: GuestRoomValue): void
  (e: 'change', value: GuestRoomValue): void
}>()

const isOpen = ref(false)
const menuRef = ref<HTMLElement | null>(null)

const current = computed<GuestRoomValue>(() => ({
  adults: props.modelValue?.adults ?? 2,
  children: props.modelValue?.children ?? 0,
  rooms: props.modelValue?.rooms ?? 1
}))

const effectiveMinAdults = computed(() => Math.max(props.minAdults, current.value.rooms))

const displaySummary = computed(() => {
  const guestText = current.value.children > 0
    ? `${current.value.adults} Dewasa, ${current.value.children} Anak`
    : `${current.value.adults} Dewasa`
  return `${guestText} • ${current.value.rooms} Kamar`
})

const totalGuests = computed(() => current.value.adults + current.value.children)

function commit(next: GuestRoomValue) {
  emit('update:modelValue', next)
  emit('change', next)
}

function updateRooms(delta: number) {
  const rooms = Math.min(props.maxRooms, Math.max(props.minRooms, current.value.rooms + delta))
  const adults = Math.max(current.value.adults, rooms)
  commit({ ...current.value, rooms, adults })
}

function updateAdults(delta: number) {
  const adults = Math.min(props.maxAdults, Math.max(effectiveMinAdults.value, current.value.adults + delta))
  commit({ ...current.value, adults })
}

function updateChildren(delta: number) {
  const children = Math.min(props.maxChildren, Math.max(0, current.value.children + delta))
  commit({ ...current.value, children })
}

function applyPreset(preset: GuestRoomValue) {
  commit({
    adults: Math.min(props.maxAdults, Math.max(props.minAdults, preset.adults)),
    children: Math.min(props.maxChildren, Math.max(0, preset.children)),
    rooms: Math.min(props.maxRooms, Math.max(props.minRooms, preset.rooms))
  })
}

function handleOutsideClick(event: MouseEvent) {
  if (menuRef.value && !menuRef.value.contains(event.target as Node)) {
    isOpen.value = false
  }
}

function handleKeyDown(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    isOpen.value = false
  }
}

onMounted(() => {
  if (import.meta.client) {
    document.addEventListener('click', handleOutsideClick)
    document.addEventListener('keydown', handleKeyDown)
  }
})

onUnmounted(() => {
  if (import.meta.client) {
    document.removeEventListener('click', handleOutsideClick)
    document.removeEventListener('keydown', handleKeyDown)
  }
})
</script>

<template>
  <div class="flex flex-col gap-1.5 mb-4 w-full">
    <label v-if="label" class="text-[0.82rem] font-extrabold text-navy uppercase tracking-wider flex items-center justify-between select-none">
      <span class="flex items-center gap-1.5">
        {{ label }}
        <span v-if="required" class="text-coral font-bold">*</span>
      </span>
      <slot name="label-right" />
    </label>

    <div ref="menuRef" class="relative w-full select-none">
      <button
        type="button"
        class="w-full flex items-center justify-between px-4 py-3 bg-white border-2 border-border-bold rounded-md font-bold text-[0.94rem] text-navy transition-all duration-200 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed hover:bg-[#FFFDF8]"
        :class="isOpen ? 'shadow-pop -translate-x-px -translate-y-px bg-white' : 'shadow-pop-sm'"
        :disabled="disabled"
        aria-haspopup="menu"
        :aria-expanded="isOpen"
        @click="isOpen = !isOpen"
      >
        <span class="truncate">{{ displaySummary }}</span>
        <span
          class="text-xs ml-2 text-navy font-extrabold transition-transform duration-200 ease-bounce inline-flex items-center justify-center"
          :class="isOpen ? 'rotate-180' : ''"
        >
          ▼
        </span>
      </button>

      <div
        v-show="isOpen"
        class="absolute top-[calc(100%+8px)] right-0 left-0 sm:left-auto sm:min-w-[310px] bg-white border-[2.5px] border-border-bold rounded-xl shadow-pop-menu p-4 z-[120] flex flex-col gap-3 animate-dropdown"
        role="menu"
        @click.stop
      >
        <!-- Quick Presets -->
        <div class="flex gap-1.5 flex-wrap pb-2.5 border-b-2 border-dashed border-border">
          <span class="text-[0.72rem] font-extrabold text-navy-slate w-full mb-0.5">⚡ PILIHAN CEPAT:</span>
          <button
            type="button"
            class="px-2.5 py-1 rounded-full bg-sand border-[1.5px] border-border-bold text-[0.72rem] font-extrabold cursor-pointer hover:bg-sky hover:text-white hover:scale-105 transition-all duration-200"
            @click="applyPreset({ adults: 1, children: 0, rooms: 1 })"
          >
            Solo
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded-full bg-sand border-[1.5px] border-border-bold text-[0.72rem] font-extrabold cursor-pointer hover:bg-sky hover:text-white hover:scale-105 transition-all duration-200"
            @click="applyPreset({ adults: 2, children: 0, rooms: 1 })"
          >
            Pasangan
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded-full bg-sand border-[1.5px] border-border-bold text-[0.72rem] font-extrabold cursor-pointer hover:bg-sky hover:text-white hover:scale-105 transition-all duration-200"
            @click="applyPreset({ adults: 2, children: 2, rooms: 1 })"
          >
            Keluarga
          </button>
          <button
            type="button"
            class="px-2.5 py-1 rounded-full bg-sand border-[1.5px] border-border-bold text-[0.72rem] font-extrabold cursor-pointer hover:bg-sky hover:text-white hover:scale-105 transition-all duration-200"
            @click="applyPreset({ adults: 4, children: 0, rooms: 2 })"
          >
            Grup
          </button>
        </div>

        <!-- Stepper Rows -->
        <div class="flex flex-col gap-3">
          <!-- Kamar -->
          <div class="flex items-center justify-between gap-3">
            <div>
              <div class="font-extrabold text-[0.9rem] text-navy">🛏️ Kamar</div>
              <div class="text-[0.72rem] text-navy-slate font-medium">Jumlah kamar</div>
            </div>
            <div class="flex items-center gap-2.5">
              <button
                type="button"
                class="w-8 h-8 rounded-sm bg-sand border-2 border-border-bold shadow-pop-sm font-extrabold text-sm text-navy flex items-center justify-center cursor-pointer transition-all hover:bg-sky hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-sand disabled:hover:text-navy"
                :disabled="current.rooms <= minRooms"
                aria-label="Kurangi kamar"
                @click="updateRooms(-1)"
              >
                −
              </button>
              <span class="font-mono font-extrabold text-sm text-navy w-6 text-center">{{ current.rooms }}</span>
              <button
                type="button"
                class="w-8 h-8 rounded-sm bg-sand border-2 border-border-bold shadow-pop-sm font-extrabold text-sm text-navy flex items-center justify-center cursor-pointer transition-all hover:bg-sky hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-sand disabled:hover:text-navy"
                :disabled="current.rooms >= maxRooms"
                aria-label="Tambah kamar"
                @click="updateRooms(1)"
              >
                +
              </button>
            </div>
          </div>

          <!-- Dewasa -->
          <div class="flex items-center justify-between gap-3 pt-2.5 border-t border-dashed border-border">
            <div>
              <div class="font-extrabold text-[0.9rem] text-navy">🧑 Dewasa</div>
              <div class="text-[0.72rem] text-navy-slate font-medium">Usia 12 tahun ke atas</div>
            </div>
            <div class="flex items-center gap-2.5">
              <button
                type="button"
                class="w-8 h-8 rounded-sm bg-sand border-2 border-border-bold shadow-pop-sm font-extrabold text-sm text-navy flex items-center justify-center cursor-pointer transition-all hover:bg-sky hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-sand disabled:hover:text-navy"
                :disabled="current.adults <= effectiveMinAdults"
                aria-label="Kurangi dewasa"
                @click="updateAdults(-1)"
              >
                −
              </button>
              <span class="font-mono font-extrabold text-sm text-navy w-6 text-center">{{ current.adults }}</span>
              <button
                type="button"
                class="w-8 h-8 rounded-sm bg-sand border-2 border-border-bold shadow-pop-sm font-extrabold text-sm text-navy flex items-center justify-center cursor-pointer transition-all hover:bg-sky hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-sand disabled:hover:text-navy"
                :disabled="current.adults >= maxAdults"
                aria-label="Tambah dewasa"
                @click="updateAdults(1)"
              >
                +
              </button>
            </div>
          </div>

          <!-- Anak-anak -->
          <div class="flex items-center justify-between gap-3 pt-2.5 border-t border-dashed border-border">
            <div>
              <div class="font-extrabold text-[0.9rem] text-navy">🧒 Anak-anak</div>
              <div class="text-[0.72rem] text-navy-slate font-medium">Usia 0 – 11 tahun</div>
            </div>
            <div class="flex items-center gap-2.5">
              <button
                type="button"
                class="w-8 h-8 rounded-sm bg-sand border-2 border-border-bold shadow-pop-sm font-extrabold text-sm text-navy flex items-center justify-center cursor-pointer transition-all hover:bg-sky hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-sand disabled:hover:text-navy"
                :disabled="current.children <= 0"
                aria-label="Kurangi anak-anak"
                @click="updateChildren(-1)"
              >
                −
              </button>
              <span class="font-mono font-extrabold text-sm text-navy w-6 text-center">{{ current.children }}</span>
              <button
                type="button"
                class="w-8 h-8 rounded-sm bg-sand border-2 border-border-bold shadow-pop-sm font-extrabold text-sm text-navy flex items-center justify-center cursor-pointer transition-all hover:bg-sky hover:text-white disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-sand disabled:hover:text-navy"
                :disabled="current.children >= maxChildren"
                aria-label="Tambah anak-anak"
                @click="updateChildren(1)"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-between pt-2.5 border-t-2 border-dashed border-border text-[0.78rem]">
          <span class="text-navy-slate font-bold">
            {{ totalGuests }} Tamu • {{ current.rooms }} Kamar
          </span>
          <button
            type="button"
            class="bg-turquoise text-white border-2 border-border-bold shadow-pop-sm rounded-full px-4 py-1.5 text-xs font-extrabold cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-pop"
            @click="isOpen = false"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
