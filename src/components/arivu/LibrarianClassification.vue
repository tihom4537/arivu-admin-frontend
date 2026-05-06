<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ChartDataset } from 'chart.js'
import BarChart from '@/components/charts/BarChart.vue'
import TimeRangeDropdown from '@/components/arivu/TimeRangeDropdown.vue'

const props = defineProps<{
  context: string
  selectedWeek?: string
  weekOptions?: string[]
}>()

const emit = defineEmits<{
  'update:selectedWeek': [value: string]
}>()

type ClassFilter = 'all' | 'silent' | 'active' | 'power'

const classFilter = ref<ClassFilter>('all')

// ── Local week state (used when parent does not provide v-model) ──────────
const CAL_SHORT_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function buildLocalWeekOptions(): string[] {
  const today = new Date()
  const dow = today.getDay()
  const lastSunday = new Date(today)
  lastSunday.setDate(today.getDate() - (dow === 0 ? 7 : dow))
  const lastMonday = new Date(lastSunday)
  lastMonday.setDate(lastSunday.getDate() - 6)
  const formatLabel = (monday: Date) => {
    const sunday = new Date(monday)
    sunday.setDate(sunday.getDate() + 6)
    if (monday.getMonth() === sunday.getMonth())
      return `${CAL_SHORT_MONTHS[monday.getMonth()]} ${monday.getDate()}–${sunday.getDate()}`
    return `${CAL_SHORT_MONTHS[monday.getMonth()]} ${monday.getDate()}–${CAL_SHORT_MONTHS[sunday.getMonth()]} ${sunday.getDate()}`
  }
  return Array.from({ length: 4 }, (_, i) => {
    const m = new Date(lastMonday)
    m.setDate(lastMonday.getDate() - (3 - i) * 7)
    return formatLabel(m)
  })
}

const localWeekOptions = buildLocalWeekOptions()
const localSelectedWeek = ref(localWeekOptions[localWeekOptions.length - 1])

const effectiveWeekOptions = computed(() => props.weekOptions ?? localWeekOptions)
const effectiveSelectedWeek = computed(() => props.selectedWeek ?? localSelectedWeek.value)

function onWeekChange(val: string) {
  if (props.selectedWeek !== undefined) {
    emit('update:selectedWeek', val)
  } else {
    localSelectedWeek.value = val
  }
}

// ── Mock data (90 librarians: 12 Power + 53 Active + 25 Silent) ──────────
type DataBlock = { labels: string[]; silent: number[]; active: number[]; power: number[] }

const WEEK_DATA: DataBlock[] = [
  { // oldest week
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    silent: [ 6,   5,   6,   4,   5,   3,   2],
    active: [38,  40,  41,  42,  39,  24,  22],
    power:  [ 9,  10,  10,   9,   8,   5,   4],
  },
  {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    silent: [ 6,   5,   5,   4,   5,   2,   2],
    active: [39,  41,  42,  43,  40,  25,  23],
    power:  [ 9,  10,  10,  10,   9,   6,   5],
  },
  {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    silent: [ 5,   4,   4,   3,   5,   2,   2],
    active: [40,  42,  43,  44,  41,  25,  23],
    power:  [10,  11,  11,  10,   9,   6,   5],
  },
  { // most recent (last completed) week
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    silent: [ 4,   3,   5,   3,   4,   2,   1],
    active: [43,  45,  44,  46,  44,  27,  25],
    power:  [11,  12,  12,  11,  10,   7,   6],
  },
]

const activeData = computed(() => {
  const idx = effectiveWeekOptions.value.indexOf(effectiveSelectedWeek.value)
  return WEEK_DATA[Math.max(0, Math.min(idx, WEEK_DATA.length - 1))]
})

// ── Chart datasets ────────────────────────────────────────────────────────

const barLabels = computed(() => activeData.value.labels)

const barDatasets = computed<ChartDataset<'bar', number[]>[]>(() => {
  const d = activeData.value
  const all: ChartDataset<'bar', number[]>[] = [
    { label: 'Silent', data: d.silent, backgroundColor: 'rgba(183,19,26,0.75)',  borderRadius: 3 },
    { label: 'Active', data: d.active, backgroundColor: 'rgba(245,158,11,0.85)', borderRadius: 3 },
    { label: 'Power',  data: d.power,  backgroundColor: 'rgba(7,94,84,0.85)',    borderRadius: 3 },
  ]
  if (classFilter.value === 'all') return all
  const map: Record<ClassFilter, number> = { all: -1, silent: 0, active: 1, power: 2 }
  return [all[map[classFilter.value]]]
})

const chartOptions = computed(() => ({
  scales: { y: { max: classFilter.value === 'all' ? 90 : undefined } },
}))

// ── Derived UI state ──────────────────────────────────────────────────────



const filters: { key: ClassFilter; label: string; color: string; bg: string; activeBg: string; activeColor: string }[] = [
  { key: 'all',    label: 'All',    color: '#757575', bg: '#f3f4f6', activeBg: '#075e54', activeColor: 'white' },
  { key: 'silent', label: 'Silent', color: '#b7131a', bg: '#fef2f2', activeBg: '#b7131a', activeColor: 'white' },
  { key: 'active', label: 'Active', color: '#d97706', bg: '#fffbeb', activeBg: '#f59e0b', activeColor: 'white' },
  { key: 'power',  label: 'Power',  color: '#075e54', bg: '#e8f5f2', activeBg: '#075e54', activeColor: 'white' },
]
</script>

<template>
  <div class="lc-card">

    <!-- ── Header ─────────────────────────────────────────────────────── -->
    <div class="lc-header">
      <div class="lc-header__meta">
        <span class="lc-title">Librarian Classification</span>
        <span class="lc-subtitle">Number of librarians in each category · 90 total in pilot</span>
      </div>

      <div class="lc-header__controls">
        <div class="lc-filters">
          <button
            v-for="f in filters"
            :key="f.key"
            class="lc-filter-btn"
            :style="classFilter === f.key
              ? { background: f.activeBg, color: f.activeColor, borderColor: f.activeBg }
              : { background: f.bg, color: f.color, borderColor: 'transparent' }"
            @click="classFilter = f.key"
          >{{ f.label }}</button>
        </div>

        <TimeRangeDropdown
          :model-value="effectiveSelectedWeek"
          @update:model-value="onWeekChange"
          :options="effectiveWeekOptions"
        />

      </div>
    </div>

    <!-- ── Chart ──────────────────────────────────────────────────────── -->
    <div class="lc-canvas">
      <div class="lc-chart-row">
        <div class="lc-y-axis">
          <div class="lc-y-arrowhead"></div>
          <div class="lc-y-line"></div>
          <span class="lc-y-text">No. of librarians</span>
        </div>
        <div class="lc-chart-col">
          <BarChart
            :labels="barLabels"
            :datasets="barDatasets"
            :height="240"
            :options="chartOptions"
          />
        </div>
      </div>
      <div class="lc-x-axis">
        <span class="lc-x-text">Time period</span>
        <div class="lc-x-line"></div>
        <div class="lc-x-arrowhead"></div>
      </div>
    </div>

    <!-- ── Footer ─────────────────────────────────────────────────────── -->
    <div class="lc-footer">
      <div class="lc-legend">
        <div class="lc-legend-item">
          <span class="lc-legend-dot" style="background:rgba(183,19,26,0.75)"></span>
          <span class="lc-legend-label">Silent (≤2 msgs/wk)</span>
        </div>
        <div class="lc-legend-item">
          <span class="lc-legend-dot" style="background:rgba(245,158,11,0.85)"></span>
          <span class="lc-legend-label">Active (3–9 msgs/wk)</span>
        </div>
        <div class="lc-legend-item">
          <span class="lc-legend-dot" style="background:rgba(7,94,84,0.85)"></span>
          <span class="lc-legend-label">Power (10+ msgs/wk)</span>
        </div>
      </div>
    </div>

  </div>
</template>

<style scoped>
.lc-card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

/* ── Header ─────────────────────────────────────────────────────────── */
.lc-header {
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 80px;
  padding: 12px 16px;
}

.lc-header__meta { display: flex; flex-direction: column; gap: 3px; }

.lc-title    { color: #212121; font-size: 17px; font-weight: 700; white-space: nowrap; }
.lc-subtitle { color: #757575; font-size: 14px; }

.lc-header__controls {
  display: flex;
  align-items: flex-start;
  gap: 60px;
}
.lc-time-range {
  display: flex;
  align-items: center;
  gap: 8px;
}
.lc-time-range__label {
  font-size: 14px;
  font-weight: 600;
  color: #212121;
  white-space: nowrap;
}

/* ── Filter buttons ──────────────────────────────────────────────────── */
.lc-filters { display: flex; gap: 6px; }

.lc-filter-btn {
  border: 1px solid transparent;
  border-radius: 20px;
  padding: 4px 12px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.15s;
  white-space: nowrap;
}
.lc-filter-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 3px 8px rgba(0, 0, 0, 0.18);
}
.lc-filter-btn:active {
  transform: translateY(0);
  box-shadow: none;
}


/* ── Chart canvas ────────────────────────────────────────────────────── */
.lc-canvas { padding: 12px 16px 0; display: flex; flex-direction: column; gap: 0; }
.lc-chart-row { display: flex; align-items: stretch; gap: 4px; }
.lc-y-axis { display: flex; flex-direction: column; align-items: center; width: 24px; flex-shrink: 0; }
.lc-y-arrowhead { width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-bottom: 8px solid #212121; flex-shrink: 0; }
.lc-y-line { flex: 1; width: 1.5px; background: #212121; }
.lc-y-text { font-size: 12px; font-weight: 500; color: #212121; writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; flex-shrink: 0; padding-bottom: 4px; }
.lc-chart-col { flex: 1; min-width: 0; }
.lc-x-axis { display: flex; align-items: center; gap: 6px; padding-left: 28px; padding-top: 4px; padding-bottom: 8px; }
.lc-x-text { font-size: 12px; font-weight: 500; color: #212121; flex-shrink: 0; }
.lc-x-line { flex: 1; height: 1.5px; background: #212121; }
.lc-x-arrowhead { width: 0; height: 0; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-left: 8px solid #212121; flex-shrink: 0; }

/* ── Footer ──────────────────────────────────────────────────────────── */
.lc-footer {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 16px 12px;
  border-top: 1px solid #e5e7eb;
}
.lc-legend { display: flex; align-items: center; gap: 14px; flex-wrap: wrap; }
.lc-legend-item { display: flex; align-items: center; gap: 5px; }
.lc-legend-dot {
  width: 10px; height: 10px;
  border-radius: 2px;
  flex-shrink: 0;
}
.lc-legend-label { color: #757575; font-size: 12px; }

</style>
