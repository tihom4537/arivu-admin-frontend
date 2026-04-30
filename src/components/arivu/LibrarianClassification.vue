<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ChartDataset } from 'chart.js'
import BarChart from '@/components/charts/BarChart.vue'

const props = defineProps<{
  context: string
}>()

type ClassFilter = 'all' | 'silent' | 'active' | 'power'
type Period = 'this-week' | 'last-week' | '1-month' | '3-months' | '1-year' | 'custom'

const classFilter = ref<ClassFilter>('all')
const period      = ref<Period>('this-week')
const dateFrom    = ref('')
const dateTo      = ref('')

const isLongRange = computed(() => {
  if (period.value === '3-months' || period.value === '1-year') return true
  if (period.value === 'custom' && dateFrom.value && dateTo.value) {
    const diff = (new Date(dateTo.value).getTime() - new Date(dateFrom.value).getTime()) / 86400000
    return diff > 30
  }
  return false
})

// ── Mock data (90 librarians: 12 Power + 53 Active + 25 Silent) ──────────
// Weekly/daily values show how many librarians in each category were active that day/period.
// Monthly/long-range snapshots show the classification distribution at that point in time.

type DataBlock = { labels: string[]; silent: number[]; active: number[]; power: number[] }

const SHORT: Record<string, DataBlock> = {
  'this-week': {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    silent: [ 4,   3,   5,   3,   4,   2,   1],
    active: [43,  45,  44,  46,  44,  27,  25],
    power:  [11,  12,  12,  11,  10,   7,   6],
  },
  'last-week': {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    silent: [ 5,   4,   4,   3,   5,   2,   2],
    active: [40,  42,  43,  44,  41,  25,  23],
    power:  [10,  11,  11,  10,   9,   6,   5],
  },
  '1-month': {
    labels: ['Apr 1–7', 'Apr 8–14', 'Apr 15–21', 'Apr 22–28'],
    silent: [27, 26, 26, 25],
    active: [52, 52, 52, 53],
    power:  [11, 12, 12, 12],
  },
  'custom': {
    labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
    silent: [27, 26, 26, 25],
    active: [52, 52, 52, 53],
    power:  [11, 12, 12, 12],
  },
}

const LONG: Record<string, DataBlock> = {
  '3-months': {
    labels: ['Jan W1','Jan W2','Jan W3','Jan W4','Feb W1','Feb W2','Feb W3','Feb W4','Mar W1','Mar W2','Mar W3','Mar W4'],
    silent: [34, 33, 32, 31, 30, 29, 28, 27, 26, 25, 25, 25],
    active: [48, 49, 49, 50, 51, 51, 52, 53, 53, 54, 53, 53],
    power:  [ 8,  8,  9,  9,  9, 10, 10, 10, 11, 11, 12, 12],
  },
  '1-year': {
    labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
    silent: [42, 38, 34, 30, 27, 25, 23, 21, 19, 18, 17, 16],
    active: [41, 44, 47, 50, 52, 52, 53, 54, 55, 55, 56, 57],
    power:  [ 7,  8,  9, 10, 11, 13, 14, 15, 16, 17, 17, 17],
  },
}

const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function buildMonthlyMock(from: Date, to: Date): DataBlock {
  const labels: string[] = []
  const cur = new Date(from.getFullYear(), from.getMonth(), 1)
  while (cur <= to) {
    labels.push(`${MONTH_NAMES[cur.getMonth()]} '${String(cur.getFullYear()).slice(2)}`)
    cur.setMonth(cur.getMonth() + 1)
  }
  const n = labels.length
  return {
    labels,
    silent: Array.from({ length: n }, (_, i) => Math.max(10, 42 - Math.floor(i * 26 / n))),
    power:  Array.from({ length: n }, (_, i) =>  7 + Math.floor(i * 10 / n)),
    get active() {
      return Array.from({ length: n }, (_, i) => 90 - this.silent[i] - this.power[i])
    },
  }
}

const customLongData = computed((): DataBlock => {
  if (!dateFrom.value || !dateTo.value) return {
    labels: ['W1','W2','W3','W4','W5','W6'],
    silent: [27, 26, 26, 25, 25, 25],
    active: [52, 52, 53, 53, 53, 53],
    power:  [11, 12, 11, 12, 12, 12],
  }
  const from     = new Date(dateFrom.value)
  const to       = new Date(dateTo.value)
  const diffDays = (to.getTime() - from.getTime()) / 86400000
  if (diffDays <= 90) return {
    labels: ['W1','W2','W3','W4','W5','W6'],
    silent: [27, 26, 26, 25, 25, 25],
    active: [52, 52, 53, 53, 53, 53],
    power:  [11, 12, 11, 12, 12, 12],
  }
  return buildMonthlyMock(from, to)
})

const shortData   = computed(() => SHORT[period.value] ?? SHORT['this-week'])
const longData    = computed(() => period.value === 'custom' ? customLongData.value : (LONG[period.value] ?? customLongData.value))
const activeData  = computed(() => isLongRange.value ? longData.value : shortData.value)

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
  scales: {
    y: { max: classFilter.value === 'all' ? 90 : undefined },
  },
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

        <div class="lc-dropdown-col">
          <div class="lc-period-wrap">
            <select v-model="period" class="lc-period-select">
              <option value="this-week">This week</option>
              <option value="last-week">Last week</option>
              <option value="1-month">1 month</option>
              <option value="3-months">3 months</option>
              <option value="1-year">1 year</option>
              <option value="custom">Custom</option>
            </select>
            <svg class="lc-period-wrap__caret" fill="currentColor" viewBox="0 0 24 24">
              <path d="M7 10l5 5 5-5z"/>
            </svg>
          </div>
          <div v-if="period === 'custom'" class="lc-date-row">
            <input type="date" v-model="dateFrom" class="lc-date-input" :max="dateTo || undefined" />
            <span class="lc-date-dash">—</span>
            <input type="date" v-model="dateTo" class="lc-date-input" :min="dateFrom || undefined" />
          </div>
        </div>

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

.lc-title    { color: #212121; font-size: 14px; font-weight: 700; white-space: nowrap; }
.lc-subtitle { color: #757575; font-size: 14px; }

.lc-header__controls {
  display: flex;
  align-items: flex-start;
  gap: 60px;
}
.lc-dropdown-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.lc-date-row {
  display: flex;
  align-items: center;
  gap: 8px;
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
.lc-filter-btn:hover { opacity: 0.85; }

/* ── Period select ────────────────────────────────────────────────────── */
.lc-period-wrap {
  position: relative;
  display: flex;
  align-items: center;
  border: 1px solid #c6c6c6;
  border-radius: 8px;
  padding: 0 8px 0 10px;
  flex-shrink: 0;
}
.lc-period-select {
  appearance: none;
  border: none;
  background: transparent;
  outline: none;
  font-size: 14px;
  color: #212121;
  font-family: inherit;
  cursor: pointer;
  padding: 5px 20px 5px 0;
}
.lc-period-wrap__caret {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  color: #212121;
  pointer-events: none;
}

/* ── Custom date inputs ───────────────────────────────────────────────── */
.lc-date-input {
  border: 1px solid #c6c6c6;
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 14px;
  color: #212121;
  font-family: inherit;
  outline: none;
  cursor: pointer;
  flex-shrink: 0;
}
.lc-date-input:focus { border-color: #075e54; }
.lc-date-dash { color: #9ca3af; font-size: 14px; }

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
