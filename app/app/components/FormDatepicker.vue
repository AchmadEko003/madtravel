<script setup lang="ts">
export interface DateRange {
  start: string
  end: string
}

interface Props {
  modelValue?: string | DateRange
  mode?: 'single' | 'range'
  label?: string
  placeholder?: string
  disabled?: boolean
  required?: boolean
  initialYear?: number
  initialMonth?: number // 0 - 11
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: undefined,
  mode: 'single',
  label: undefined,
  placeholder: 'Pilih tanggal...',
  disabled: false,
  required: false,
  initialYear: 2026,
  initialMonth: 11
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | DateRange): void
  (e: 'change', value: string | DateRange): void
}>()

const isOpen = ref(false)
const pickerRef = ref<HTMLElement | null>(null)

const monthNames = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
]
const monthShort = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
]
const weekdays = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min']

const currentYear = ref(props.initialYear)
const currentMonth = ref(props.initialMonth)

// Dates state
const selectedStartDate = ref<string>('')
const selectedEndDate = ref<string>('')
const hoverDate = ref<string>('')

// Initialize from modelValue
watch(
  () => props.modelValue,
  (val) => {
    if (!val) return
    if (props.mode === 'single' && typeof val === 'string') {
      selectedStartDate.value = val
      const d = new Date(val)
      if (!isNaN(d.getTime())) {
        currentYear.value = d.getFullYear()
        currentMonth.value = d.getMonth()
      }
    } else if (props.mode === 'range' && typeof val === 'object') {
      selectedStartDate.value = val.start || ''
      selectedEndDate.value = val.end || ''
      if (val.start) {
        const d = new Date(val.start)
        if (!isNaN(d.getTime())) {
          currentYear.value = d.getFullYear()
          currentMonth.value = d.getMonth()
        }
      }
    }
  },
  { immediate: true }
)

// Default fallbacks if empty
if (!selectedStartDate.value) {
  selectedStartDate.value = '2026-12-18'
  if (props.mode === 'range') {
    selectedEndDate.value = '2026-12-23'
  }
}

function formatDateShort(dateStr: string) {
  if (!dateStr) return ''
  const parts = dateStr.split('-')
  if (parts.length < 3) return dateStr
  const day = parseInt(parts[2] || '1', 10)
  const monthIdx = parseInt(parts[1] || '1', 10) - 1
  const year = parts[0]
  return `${day} ${monthShort[monthIdx]} ${year}`
}

const displayLabel = computed(() => {
  if (props.mode === 'single') {
    return selectedStartDate.value ? `📅 ${formatDateShort(selectedStartDate.value)}` : props.placeholder
  } else {
    if (selectedStartDate.value && selectedEndDate.value) {
      return `📅 ${formatDateShort(selectedStartDate.value)} – ${formatDateShort(selectedEndDate.value)}`
    }
    return props.placeholder
  }
})

const nightsCount = computed(() => {
  if (props.mode !== 'range' || !selectedStartDate.value || !selectedEndDate.value) return 0
  const d1 = new Date(selectedStartDate.value)
  const d2 = new Date(selectedEndDate.value)
  const diffTime = Math.abs(d2.getTime() - d1.getTime())
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
})

const currentMonthTitle = computed(() => {
  return `${monthNames[currentMonth.value]} ${currentYear.value}`
})

// Calendar Days calculation
interface CalendarDay {
  day: number | null
  dateStr: string
  isToday: boolean
}

function formatLocalYmd(d: Date): string {
  const yyyy = d.getFullYear()
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const dd = String(d.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function parseLocalYmd(dateStr: string): Date | null {
  const parts = dateStr.split('-')
  if (parts.length !== 3) return null
  const y = Number(parts[0])
  const m = Number(parts[1]) - 1
  const d = Number(parts[2])
  if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) return null
  const date = new Date(y, m, d)
  return Number.isNaN(date.getTime()) ? null : date
}

const calendarDays = computed<CalendarDay[]>(() => {
  const year = currentYear.value
  const month = currentMonth.value

  const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7 // Monday = 0
  const totalDays = new Date(year, month + 1, 0).getDate()

  const days: CalendarDay[] = []

  for (let i = 0; i < firstDayIndex; i++) {
    days.push({ day: null, dateStr: '', isToday: false })
  }

  const todayStr = formatLocalYmd(new Date())

  for (let d = 1; d <= totalDays; d++) {
    const mm = String(month + 1).padStart(2, '0')
    const dd = String(d).padStart(2, '0')
    const dateStr = `${year}-${mm}-${dd}`
    days.push({
      day: d,
      dateStr,
      isToday: dateStr === todayStr
    })
  }

  return days
})

function prevMonth() {
  if (currentMonth.value === 0) {
    currentMonth.value = 11
    currentYear.value--
  } else {
    currentMonth.value--
  }
}

function nextMonth() {
  if (currentMonth.value === 11) {
    currentMonth.value = 0
    currentYear.value++
  } else {
    currentMonth.value++
  }
}

function getDayClass(cell: CalendarDay) {
  if (!cell.day) return 'cursor-default'

  const base = 'h-9 rounded-[8px] border-[1.5px] border-transparent inline-flex items-center justify-center font-bold text-[0.85rem] text-navy cursor-pointer transition-all duration-200 relative'

  const curTime = new Date(cell.dateStr).getTime()
  const startTime = selectedStartDate.value ? new Date(selectedStartDate.value).getTime() : null
  const endTime = selectedEndDate.value ? new Date(selectedEndDate.value).getTime() : null
  const hTime = hoverDate.value ? new Date(hoverDate.value).getTime() : null

  let activeState = 'hover:bg-sky-tint hover:border-sky-dark hover:scale-110'

  if (props.mode === 'single') {
    if (startTime && curTime === startTime) {
      activeState = '!bg-coral !text-white !border-2 !border-border-bold shadow-pop-sm font-extrabold !scale-105 z-[2]'
    }
  } else {
    if (startTime && curTime === startTime) {
      activeState = '!bg-coral !text-white !border-2 !border-border-bold shadow-pop-sm font-extrabold !scale-105 z-[2] rounded-r-none'
    }
    if (endTime && curTime === endTime) {
      activeState = '!bg-coral !text-white !border-2 !border-border-bold shadow-pop-sm font-extrabold !scale-105 z-[2] rounded-l-none'
    }
    if (startTime && endTime && curTime > startTime && curTime < endTime) {
      activeState = '!bg-coral-tint !text-coral !rounded-none font-extrabold'
    } else if (startTime && !endTime && hTime && curTime > Math.min(startTime, hTime) && curTime < Math.max(startTime, hTime)) {
      activeState = '!bg-coral-tint !text-coral !rounded-none font-extrabold'
    }
  }

  return [base, activeState, cell.isToday ? 'border-border-bold' : ''].filter(Boolean).join(' ')
}

function handleDateClick(cell: CalendarDay) {
  if (!cell.day) return

  if (props.mode === 'single') {
    selectedStartDate.value = cell.dateStr
    emit('update:modelValue', cell.dateStr)
    emit('change', cell.dateStr)
    isOpen.value = false
  } else {
    // Range mode
    if (!selectedStartDate.value || (selectedStartDate.value && selectedEndDate.value)) {
      selectedStartDate.value = cell.dateStr
      selectedEndDate.value = ''
    } else {
      // Second click: finalize range
      const t1 = new Date(selectedStartDate.value).getTime()
      const t2 = new Date(cell.dateStr).getTime()

      if (t2 < t1) {
        selectedEndDate.value = selectedStartDate.value
        selectedStartDate.value = cell.dateStr
      } else {
        selectedEndDate.value = cell.dateStr
      }

      const res = { start: selectedStartDate.value, end: selectedEndDate.value }
      emit('update:modelValue', res)
      emit('change', res)
      isOpen.value = false
    }
  }
}

function selectPreset(daysAhead: number) {
  const start = (selectedStartDate.value ? parseLocalYmd(selectedStartDate.value) : null)
    || new Date(currentYear.value, currentMonth.value, 18)
  const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + daysAhead)

  selectedStartDate.value = formatLocalYmd(start)
  selectedEndDate.value = formatLocalYmd(end)

  const res = { start: selectedStartDate.value, end: selectedEndDate.value }
  emit('update:modelValue', res)
  emit('change', res)
  isOpen.value = false
}

function handleOutsideClick(event: MouseEvent) {
  if (pickerRef.value && !pickerRef.value.contains(event.target as Node)) {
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
      ref="pickerRef"
      class="relative w-full select-none"
    >
      <button
        type="button"
        class="w-full flex items-center justify-between px-4 py-3 bg-white border-2 border-border-bold rounded-md font-bold text-[0.94rem] text-navy transition-all duration-200 cursor-pointer disabled:opacity-65 disabled:cursor-not-allowed hover:bg-[#FFFDF8]"
        :class="isOpen ? 'shadow-pop -translate-x-px -translate-y-px bg-white' : 'shadow-pop-sm'"
        :disabled="disabled"
        @click="isOpen = !isOpen"
      >
        <span class="truncate">{{ displayLabel }}</span>
        <span v-if="mode === 'range' && nightsCount > 0" class="bg-coral-tint text-coral border border-coral-light text-xs font-bold px-2 py-0.5 rounded-full ml-2">
          {{ nightsCount }} Malam
        </span>
        <span v-else class="text-xs text-navy-muted font-bold ml-2">Ubah ▾</span>
      </button>

      <div
        v-show="isOpen"
        class="absolute top-[calc(100%+8px)] left-0 bg-white border-[2.5px] border-border-bold rounded-xl shadow-pop-menu p-[18px] w-[320px] max-w-[calc(100vw-2rem)] z-[120] flex flex-col gap-3 animate-dropdown"
        @click.stop
      >
        <!-- Presets for Range Mode -->
        <div v-if="mode === 'range'" class="flex gap-1.5 flex-wrap pb-2 border-b-2 border-dashed border-border">
          <span class="text-[0.72rem] font-extrabold text-navy-slate w-full mb-0.5">⚡ PILIHAN CEPAT:</span>
          <button type="button" class="px-2 py-1 rounded-full bg-sand border-[1.5px] border-border-bold text-[0.72rem] font-extrabold cursor-pointer hover:bg-sky hover:text-white hover:scale-105 transition-all duration-200" @click="selectPreset(2)">Akhir Pekan (3H2M)</button>
          <button type="button" class="px-2 py-1 rounded-full bg-sand border-[1.5px] border-border-bold text-[0.72rem] font-extrabold cursor-pointer hover:bg-sky hover:text-white hover:scale-105 transition-all duration-200" @click="selectPreset(5)">5 Hari</button>
          <button type="button" class="px-2 py-1 rounded-full bg-sand border-[1.5px] border-border-bold text-[0.72rem] font-extrabold cursor-pointer hover:bg-sky hover:text-white hover:scale-105 transition-all duration-200" @click="selectPreset(7)">1 Minggu</button>
        </div>

        <!-- Month Navigation -->
        <div class="flex items-center justify-between pb-2 border-b-2 border-dashed border-border">
          <button type="button" class="w-8 h-8 rounded-sm bg-sand border-2 border-border-bold shadow-pop-sm flex items-center justify-center font-extrabold text-xs cursor-pointer hover:bg-sky hover:text-white hover:scale-105 transition-all duration-200" title="Bulan Sebelumnya" @click="prevMonth">❮</button>
          <div class="font-bold font-display text-navy text-base">{{ currentMonthTitle }}</div>
          <button type="button" class="w-8 h-8 rounded-sm bg-sand border-2 border-border-bold shadow-pop-sm flex items-center justify-center font-extrabold text-xs cursor-pointer hover:bg-sky hover:text-white hover:scale-105 transition-all duration-200" title="Bulan Berikutnya" @click="nextMonth">❯</button>
        </div>

        <!-- Weekdays -->
        <div class="grid grid-cols-7 gap-1 text-center text-[0.72rem] font-extrabold text-navy-muted uppercase">
          <span v-for="wd in weekdays" :key="wd">{{ wd }}</span>
        </div>

        <!-- Days Grid -->
        <div class="grid grid-cols-7 gap-1">
          <div
            v-for="(cell, idx) in calendarDays"
            :key="idx"
            :class="getDayClass(cell)"
            @click="handleDateClick(cell)"
            @mouseenter="hoverDate = cell.dateStr"
            @mouseleave="hoverDate = ''"
          >
            {{ cell.day || '' }}
          </div>
        </div>

        <!-- Footer -->
        <div class="flex items-center justify-between pt-2 border-t-2 border-dashed border-border text-[0.78rem]">
          <span class="text-navy-slate font-medium">
            {{ mode === 'range' ? 'Klik 2x pilih rentang' : 'Pilih tanggal' }}
          </span>
          <span class="text-coral font-extrabold">✨ Promo Aktif</span>
        </div>
      </div>
    </div>
  </div>
</template>
