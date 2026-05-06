<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'

const props = withDefaults(defineProps<{
  modelValue: string
  options: string[]
  showCustom?: boolean
  frozenOptions?: string[]
}>(), {
  showCustom: true,
  frozenOptions: () => [],
})

const emit = defineEmits<{
  'update:modelValue': [value: string]
}>()

const root         = ref<HTMLElement | null>(null)
const showDropdown = ref(false)
const showCustomCal = ref(false)

const calYear        = ref(new Date().getFullYear())
const calMonth       = ref(new Date().getMonth())
const hoveredWeekKey = ref<number | null>(null)
const customWeekKey  = ref<number | null>(null)

const CAL_MONTH_NAMES  = ['January','February','March','April','May','June','July','August','September','October','November','December']
const CAL_SHORT_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const WPC_BOUND_MIN = new Date(2026, 2, 25) // March 25, 2026

const isAtMinMonth = computed(() => calYear.value === 2026 && calMonth.value === 2)
const isAtMaxMonth = computed(() => {
  const now = new Date()
  return calYear.value === now.getFullYear() && calMonth.value === now.getMonth()
})

function isWeekDisabled(week: Array<{ date: Date; inMonth: boolean }>): boolean {
  const sunday = week[6].date
  const monday = week[0].date
  const today = new Date(); today.setHours(23, 59, 59, 999)
  return sunday < WPC_BOUND_MIN || monday > today
}

function formatWeekLabel(monday: Date): string {
  const sunday = new Date(monday)
  sunday.setDate(sunday.getDate() + 6)
  if (monday.getMonth() === sunday.getMonth()) {
    return `${CAL_SHORT_MONTHS[monday.getMonth()]} ${monday.getDate()}–${sunday.getDate()}`
  }
  return `${CAL_SHORT_MONTHS[monday.getMonth()]} ${monday.getDate()}–${CAL_SHORT_MONTHS[sunday.getMonth()]} ${sunday.getDate()}`
}

const calendarGrid = computed(() => {
  const firstDay = new Date(calYear.value, calMonth.value, 1)
  const dow      = firstDay.getDay()
  const offset   = dow === 0 ? -6 : 1 - dow
  const start    = new Date(calYear.value, calMonth.value, 1 + offset)
  const weeks: Array<Array<{ date: Date; inMonth: boolean }>> = []
  const cur = new Date(start)
  for (let w = 0; w < 6; w++) {
    const week: Array<{ date: Date; inMonth: boolean }> = []
    for (let d = 0; d < 7; d++) {
      week.push({ date: new Date(cur), inMonth: cur.getMonth() === calMonth.value })
      cur.setDate(cur.getDate() + 1)
    }
    if (w === 5 && week.every(c => !c.inMonth)) break
    weeks.push(week)
  }
  return weeks
})

function prevCalMonth() {
  if (isAtMinMonth.value) return
  if (calMonth.value === 0) { calMonth.value = 11; calYear.value-- }
  else calMonth.value--
}
function nextCalMonth() {
  if (isAtMaxMonth.value) return
  if (calMonth.value === 11) { calMonth.value = 0; calYear.value++ }
  else calMonth.value++
}

function toggle() {
  const isOpen = showDropdown.value || showCustomCal.value
  showCustomCal.value = false
  showDropdown.value  = !isOpen
}

function selectOption(opt: string) {
  emit('update:modelValue', opt)
  customWeekKey.value = null
  showDropdown.value  = false
}

function selectCustomWeek(monday: Date) {
  customWeekKey.value = monday.getTime()
  emit('update:modelValue', formatWeekLabel(monday))
  showCustomCal.value = false
  showDropdown.value  = false
}

function onDocClick(e: MouseEvent) {
  if (!root.value?.contains(e.target as Node)) {
    showDropdown.value  = false
    showCustomCal.value = false
  }
}
onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick))
</script>

<template>
  <div class="wpc-chip" ref="root" @click.stop="toggle">
    <span class="wpc-chip__label">{{ modelValue }}</span>
    <span class="material-icons wpc-chip__icon">expand_more</span>

    <!-- Week list dropdown -->
    <div v-if="showDropdown && !showCustomCal" class="wpc-dropdown" @click.stop>
      <div
        v-for="opt in options"
        :key="opt"
        class="wpc-dropdown__item"
        :class="{
          'wpc-dropdown__item--active': opt === modelValue,
          'wpc-dropdown__item--frozen': props.frozenOptions.includes(opt),
        }"
        @click.stop="!props.frozenOptions.includes(opt) && selectOption(opt)"
      >{{ opt }}</div>
      <div v-if="props.showCustom" class="wpc-dropdown__item wpc-dropdown__item--custom"
           @click.stop="showCustomCal = true; showDropdown = false">
        Custom
      </div>
    </div>

    <!-- Custom week calendar -->
    <div v-if="showCustomCal" class="wpc-cal-panel" @click.stop>
      <div class="wpc-cal__back" @click.stop="showCustomCal = false; showDropdown = true">
        <span class="material-icons" style="font-size:16px;line-height:1;">arrow_back_ios</span>
        <span>Back</span>
      </div>
      <div class="wpc-cal__nav">
        <button class="wpc-cal__nav-btn" @click.stop="prevCalMonth" :disabled="isAtMinMonth">
          <span class="material-icons" style="font-size:18px;line-height:1;">chevron_left</span>
        </button>
        <span class="wpc-cal__nav-title">{{ CAL_MONTH_NAMES[calMonth] }} {{ calYear }}</span>
        <button class="wpc-cal__nav-btn" @click.stop="nextCalMonth" :disabled="isAtMaxMonth">
          <span class="material-icons" style="font-size:18px;line-height:1;">chevron_right</span>
        </button>
      </div>
      <div class="wpc-cal__dow">
        <span v-for="(d, di) in ['M','T','W','T','F','S','S']" :key="di" class="wpc-cal__dow-cell">{{ d }}</span>
      </div>
      <div class="wpc-cal__weeks">
        <div
          v-for="week in calendarGrid"
          :key="week[0].date.getTime()"
          class="wpc-cal__row"
          :class="{
            'wpc-cal__row--hover':    !isWeekDisabled(week) && hoveredWeekKey === week[0].date.getTime(),
            'wpc-cal__row--selected': customWeekKey  === week[0].date.getTime(),
            'wpc-cal__row--disabled': isWeekDisabled(week),
          }"
          @mouseenter.stop="!isWeekDisabled(week) && (hoveredWeekKey = week[0].date.getTime())"
          @mouseleave.stop="hoveredWeekKey = null"
          @click.stop="!isWeekDisabled(week) && selectCustomWeek(week[0].date)"
        >
          <span
            v-for="(cell, ci) in week"
            :key="ci"
            class="wpc-cal__cell"
            :class="{ 'wpc-cal__cell--out': !cell.inMonth }"
          >{{ cell.date.getDate() }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.wpc-chip {
  position: relative;
  display: flex; align-items: center; gap: 4px;
  border: 1px solid #c6c6c6; border-radius: 8px; padding: 6px 8px 6px 12px;
  cursor: pointer; flex-shrink: 0; background: white;
}
.wpc-chip:hover { background: #f9fafb; }
.wpc-chip__label { color: #212121; font-size: 14px; white-space: nowrap; }
.wpc-chip__icon  { font-size: 18px; line-height: 1; color: #212121; }

.wpc-dropdown {
  position: absolute; top: calc(100% + 4px); right: 0; z-index: 50;
  background: white; border: 1px solid #e5e7eb; border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1); min-width: 170px; overflow: hidden;
}
.wpc-dropdown__item {
  padding: 8px 14px; font-size: 14px; color: #212121; cursor: pointer; white-space: nowrap;
}
.wpc-dropdown__item:hover { background: #f9fafb; }
.wpc-dropdown__item--active { color: #075e54; font-weight: 600; background: #f0faf8; }
.wpc-dropdown__item--custom { border-top: 1px solid #e5e7eb; color: #075e54; font-weight: 600; }
.wpc-dropdown__item--custom:hover { background: #f0faf8; }
.wpc-dropdown__item--frozen { opacity: 0.4; cursor: not-allowed; }
.wpc-dropdown__item--frozen:hover { background: transparent; }

.wpc-cal-panel {
  position: absolute; top: calc(100% + 4px); right: 0; z-index: 50;
  background: white; border: 1px solid #e5e7eb; border-radius: 10px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1); padding: 12px; width: 260px;
}
.wpc-cal__back {
  display: flex; align-items: center; gap: 4px;
  color: #075e54; font-size: 13px; font-weight: 500; cursor: pointer; margin-bottom: 10px;
}
.wpc-cal__back:hover { text-decoration: underline; }
.wpc-cal__nav {
  display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;
}
.wpc-cal__nav-btn {
  border: none; background: transparent; cursor: pointer;
  color: #212121; padding: 2px; border-radius: 4px; display: flex; align-items: center;
}
.wpc-cal__nav-btn:hover { background: #f3f4f6; }
.wpc-cal__nav-btn:disabled { opacity: 0.3; cursor: not-allowed; }
.wpc-cal__nav-btn:disabled:hover { background: transparent; }
.wpc-cal__nav-title { font-size: 14px; font-weight: 600; color: #212121; }
.wpc-cal__dow {
  display: grid; grid-template-columns: repeat(7, 1fr); margin-bottom: 4px;
}
.wpc-cal__dow-cell {
  text-align: center; font-size: 12px; color: #757575; font-weight: 500; padding: 2px 0;
}
.wpc-cal__weeks { display: flex; flex-direction: column; gap: 2px; }
.wpc-cal__row {
  display: grid; grid-template-columns: repeat(7, 1fr);
  border-radius: 6px; cursor: pointer; transition: background 0.1s;
}
.wpc-cal__row--hover    { background: #e8f5f2; }
.wpc-cal__row--selected { background: #075e54; }
.wpc-cal__row--selected .wpc-cal__cell { color: white; }
.wpc-cal__cell {
  text-align: center; font-size: 13px; color: #212121; padding: 6px 2px; line-height: 1;
}
.wpc-cal__cell--out { color: #adb5bd; }
.wpc-cal__row:not(.wpc-cal__row--disabled):hover .wpc-cal__cell--out { color: #4b5563; }
.wpc-cal__row--selected .wpc-cal__cell--out { color: rgba(255,255,255,0.6); }
.wpc-cal__row--disabled { opacity: 0.25; cursor: not-allowed; }
.wpc-cal__row--disabled:hover { background: transparent !important; }
</style>
