<script setup lang="ts">
export interface SelectOption {
  value: string | number
  label: string
  icon?: string
}

interface Props {
  modelValue?: string | number
  options: (SelectOption | string)[]
  label?: string
  placeholder?: string
  searchable?: boolean
  searchPlaceholder?: string
  required?: boolean
  disabled?: boolean
  name?: string
  hint?: string
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: '',
  label: undefined,
  placeholder: 'Pilih opsi...',
  searchable: false,
  searchPlaceholder: '🔍 Ketik untuk mencari...',
  required: false,
  disabled: false,
  name: undefined,
  hint: undefined
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | number): void
  (e: 'change', value: string | number): void
}>()

const isOpen = ref(false)
const searchQuery = ref('')
const dropdownRef = ref<HTMLElement | null>(null)
const searchInputRef = ref<HTMLInputElement | null>(null)

const normalizedOptions = computed<SelectOption[]>(() => {
  return props.options.map(opt => {
    if (typeof opt === 'string' || typeof opt === 'number') {
      return { value: opt, label: String(opt) }
    }
    return opt
  })
})

const filteredOptions = computed(() => {
  if (!props.searchable || !searchQuery.value.trim()) {
    return normalizedOptions.value
  }
  const q = searchQuery.value.toLowerCase().trim()
  return normalizedOptions.value.filter(opt =>
    opt.label.toLowerCase().includes(q) || String(opt.value).toLowerCase().includes(q)
  )
})

const selectedOption = computed(() => {
  return normalizedOptions.value.find(opt => opt.value === props.modelValue)
})

const displayLabel = computed(() => {
  return selectedOption.value ? selectedOption.value.label : props.placeholder
})

function toggleDropdown() {
  if (props.disabled) return
  isOpen.value = !isOpen.value
  if (isOpen.value && props.searchable) {
    searchQuery.value = ''
    nextTick(() => {
      searchInputRef.value?.focus()
    })
  }
}

function selectOption(option: SelectOption) {
  emit('update:modelValue', option.value)
  emit('change', option.value)
  isOpen.value = false
}

function handleOutsideClick(event: MouseEvent) {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target as Node)) {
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
  <div class="flex flex-col mb-4">
    <label v-if="label" class="font-bold text-xs text-navy uppercase tracking-wider mb-2 flex items-center justify-between select-none">
      <span>
        {{ label }}
        <span v-if="required" class="text-coral ml-1">*</span>
      </span>
      <slot name="label-right" />
    </label>

    <div
      ref="dropdownRef"
      class="relative w-full select-none"
    >
      <input
        v-if="name"
        type="hidden"
        :name="name"
        :value="modelValue"
      >

      <button
        type="button"
        class="w-full flex items-center justify-between px-4 py-3 bg-white border-2 border-border-bold rounded-md shadow-pop-sm hover:shadow-pop font-bold text-[0.94rem] text-navy transition-all duration-200 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
        :class="{ 'shadow-pop': isOpen }"
        :disabled="disabled"
        aria-haspopup="listbox"
        :aria-expanded="isOpen"
        @click="toggleDropdown"
      >
        <span class="truncate">
          <slot name="label" :selected="selectedOption">
            {{ displayLabel }}
          </slot>
        </span>
        <span class="text-xs ml-2 text-navy-slate font-extrabold">{{ isOpen ? '▲' : '▼' }}</span>
      </button>

      <div
        v-show="isOpen"
        class="absolute top-[calc(100%+8px)] left-0 w-full bg-white border-2.5 border-border-bold rounded-xl shadow-pop p-2 z-50 flex flex-col gap-1 max-h-64 overflow-y-auto"
        role="listbox"
      >
        <!-- Live Search Input Box -->
        <div v-if="searchable" class="p-1 mb-1 border-b border-border" @click.stop>
          <input
            ref="searchInputRef"
            v-model="searchQuery"
            type="text"
            class="w-full px-3 py-2 bg-sand border-2 border-border rounded-md text-xs font-medium text-navy placeholder:text-navy-muted focus:outline-none focus:border-border-bold"
            :placeholder="searchPlaceholder"
            autocomplete="off"
          >
        </div>

        <!-- Options List -->
        <div
          v-for="opt in filteredOptions"
          :key="String(opt.value)"
          class="flex items-center justify-between px-3.5 py-2.5 rounded-md font-bold text-sm cursor-pointer transition-all"
          :class="opt.value === modelValue ? 'bg-sunny text-navy shadow-pop-sm border border-border-bold' : 'text-navy hover:bg-sand-alt'"
          role="option"
          :aria-selected="opt.value === modelValue"
          @click="selectOption(opt)"
        >
          <span class="truncate">
            <slot name="option" :option="opt">
              {{ opt.label }}
            </slot>
          </span>
          <span v-if="opt.value === modelValue" class="text-xs font-black text-navy ml-2">✔</span>
        </div>

        <!-- Empty Search State -->
        <div v-if="searchable && filteredOptions.length === 0" class="p-4 text-center text-xs text-navy-muted font-medium">
          Opsi tidak ditemukan. Coba kata kunci lain.
        </div>
      </div>
    </div>

    <span v-if="hint" class="block text-xs font-medium text-navy-slate mt-1.5">
      {{ hint }}
    </span>
  </div>
</template>
