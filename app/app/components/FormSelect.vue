<script setup lang="ts">
export interface SelectOption {
  value: string | number
  label: string
  sublabel?: string
  icon?: string
}

interface Props {
  modelValue?: string | number
  options: (SelectOption | string)[]
  label?: string
  placeholder?: string
  searchable?: boolean
  searchPlaceholder?: string
  emptyText?: string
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
  emptyText: 'Kota atau hotel tidak ditemukan. Coba kata kunci lain.',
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
    opt.label.toLowerCase().includes(q)
    || (opt.sublabel?.toLowerCase().includes(q) ?? false)
    || String(opt.value).toLowerCase().includes(q)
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
  <div class="flex flex-col gap-1.5 mb-4 w-full">
    <label v-if="label" class="text-[0.82rem] font-extrabold text-navy uppercase tracking-wider flex items-center justify-between select-none">
      <span class="flex items-center gap-1.5">
        {{ label }}
        <span v-if="required" class="text-coral font-bold">*</span>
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
        class="w-full flex items-center justify-between px-4 py-3 bg-white border-2 border-border-bold rounded-md font-bold text-[0.94rem] text-navy transition-all duration-200 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed hover:bg-[#FFFDF8]"
        :class="isOpen ? 'shadow-pop -translate-x-px -translate-y-px bg-white' : 'shadow-pop-sm'"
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
        <span
          class="text-xs ml-2 text-navy font-extrabold transition-transform duration-200 ease-bounce inline-flex items-center justify-center"
          :class="isOpen ? 'rotate-180' : ''"
        >
          ▼
        </span>
      </button>

      <div
        v-show="isOpen"
        class="absolute top-[calc(100%+8px)] left-0 right-0 bg-white border-[2.5px] border-border-bold rounded-md shadow-pop-menu p-2 z-[100] flex flex-col gap-1 max-h-72 overflow-y-auto animate-dropdown"
        role="listbox"
      >
        <!-- Live Search Input Box -->
        <div v-if="searchable" class="p-1 pb-2 mb-1.5 border-b-2 border-dashed border-border sticky top-0 bg-white z-[2]" @click.stop>
          <input
            ref="searchInputRef"
            v-model="searchQuery"
            type="text"
            class="w-full px-3 py-2 bg-sand border-2 border-border-bold rounded-sm text-[0.86rem] font-bold text-navy placeholder:text-navy-muted placeholder:font-normal focus:bg-white focus:shadow-pop-sm focus:border-border-bold focus:outline-none transition-all"
            :placeholder="searchPlaceholder"
            autocomplete="off"
          >
        </div>

        <!-- Options List -->
        <div
          v-for="opt in filteredOptions"
          :key="String(opt.value)"
          class="flex items-center justify-between px-3.5 py-2.5 rounded-sm font-bold text-[0.9rem] cursor-pointer transition-all duration-200 border-[1.5px]"
          :class="opt.value === modelValue
            ? 'bg-turquoise-tint text-turquoise-dark border-turquoise font-extrabold'
            : 'text-navy border-transparent hover:bg-sky-tint hover:border-sky-dark hover:translate-x-0.5'"
          role="option"
          :aria-selected="opt.value === modelValue"
          @click="selectOption(opt)"
        >
          <span class="min-w-0 flex-1">
            <slot name="option" :option="opt">
              <span class="block truncate">{{ opt.label }}</span>
              <span v-if="opt.sublabel" class="block truncate text-[0.74rem] font-medium text-navy-slate mt-0.5">
                {{ opt.sublabel }}
              </span>
            </slot>
          </span>
          <span v-if="opt.value === modelValue" class="text-sm font-extrabold text-turquoise-dark ml-2">✔</span>
        </div>

        <!-- Empty Search State -->
        <div v-if="searchable && filteredOptions.length === 0" class="py-4 px-3 text-center text-[0.85rem] text-navy-muted font-bold">
          {{ emptyText }}
        </div>
      </div>
    </div>

    <span v-if="hint" class="text-[0.76rem] font-medium text-navy-slate mt-0.5">
      {{ hint }}
    </span>
  </div>
</template>
