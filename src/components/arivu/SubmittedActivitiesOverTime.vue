<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ChartDataset } from 'chart.js'
import BarChart from '@/components/charts/BarChart.vue'
import LineChart from '@/components/charts/LineChart.vue'

const props = defineProps<{ trendPct: number; trendUp?: boolean }>()

type Category = 'all' | 'age-group' | 'participants' | 'activity-type'
type Period   = '1-month' | '2-months' | '3-months' | '1-year' | 'custom'

const category = ref<Category>('all')
const period   = ref<Period>('1-month')
const dateFrom = ref('')
const dateTo   = ref('')

const isLongRange = computed(() => {
  if (period.value === '1-year') return true
  if (period.value === 'custom' && dateFrom.value && dateTo.value) {
    const diff = (new Date(dateTo.value).getTime() - new Date(dateFrom.value).getTime()) / 86400000
    return diff > 90
  }
  return false
})

// ── Colour palettes ───────────────────────────────────────────────────────

const AGE_PALETTE = [
  { label: 'Children (6–12)',      bar: 'rgba(52,183,241,0.82)',  line: '#34B7F1' },
  { label: 'Teens (13–17)',        bar: 'rgba(37,211,102,0.82)', line: '#25D366' },
  { label: 'Young Adults (18–25)', bar: 'rgba(7,94,84,0.85)',    line: '#075e54' },
  { label: 'Adults',               bar: 'rgba(245,158,11,0.82)', line: '#f59e0b' },
  { label: 'Women',                bar: 'rgba(225,29,72,0.78)',  line: '#e11d48' },
  { label: 'Senior Citizens',      bar: 'rgba(156,163,175,0.82)',line: '#9ca3af' },
]

const PART_PALETTE = [
  { label: 'Less than 10', bar: 'rgba(52,183,241,0.82)',  line: '#34B7F1' },
  { label: '10–20',        bar: 'rgba(7,94,84,0.85)',     line: '#075e54' },
  { label: '20–30',        bar: 'rgba(37,211,102,0.82)', line: '#25D366' },
  { label: 'More than 30', bar: 'rgba(245,158,11,0.82)', line: '#f59e0b' },
]

const ACT_PALETTE = [
  { label: 'Reading & Writing',        bar: 'rgba(7,94,84,0.85)',    line: '#075e54' },
  { label: 'Maths & Science',          bar: 'rgba(52,183,241,0.82)', line: '#34B7F1' },
  { label: 'Community Building',       bar: 'rgba(37,211,102,0.82)',line: '#25D366' },
  { label: 'Awareness Sessions',       bar: 'rgba(245,158,11,0.82)',line: '#f59e0b' },
  { label: 'Special Day Celebrations', bar: 'rgba(225,29,72,0.78)', line: '#e11d48' },
]

// ── Mock data ─────────────────────────────────────────────────────────────
// age:   [children, teens, youngAdults, adults, women, seniors]
// parts: [lt10, 10-20, 20-30, gt30]
// acts:  [reading, maths, community, awareness, special]

interface PBlock {
  labels: string[]
  age:   [number[], number[], number[], number[], number[], number[]]
  parts: [number[], number[], number[], number[]]
  acts:  [number[], number[], number[], number[], number[]]
}

const SHORT: Record<string, PBlock> = {
  '1-month': {
    labels: ['Apr 1–7','Apr 8–14','Apr 15–21','Apr 22–28'],
    age:   [
      [28, 32, 35, 38],
      [20, 23, 25, 27],
      [22, 26, 28, 32],
      [14, 16, 18, 20],
      [16, 18, 20, 22],
      [ 8,  9, 10, 11],
    ],
    parts: [
      [42, 48, 52, 57],
      [33, 38, 42, 47],
      [20, 23, 26, 28],
      [13, 15, 16, 18],
    ],
    acts: [
      [32, 37, 41, 45],
      [26, 30, 33, 37],
      [21, 24, 27, 30],
      [18, 20, 23, 24],
      [11, 13, 12, 14],
    ],
  },
  '2-months': {
    labels: ['Mar 1–7','Mar 8–14','Mar 15–21','Mar 22–28','Apr 1–7','Apr 8–14','Apr 15–21','Apr 22–28'],
    age: [
      [22, 24, 26, 28, 28, 32, 35, 38],
      [15, 16, 18, 20, 20, 23, 25, 27],
      [17, 19, 21, 23, 22, 26, 28, 32],
      [11, 12, 13, 15, 14, 16, 18, 20],
      [13, 14, 15, 17, 16, 18, 20, 22],
      [ 6,  7,  8,  9,  8,  9, 10, 11],
    ],
    parts: [
      [35, 38, 42, 45, 42, 48, 52, 57],
      [27, 30, 33, 36, 33, 38, 42, 47],
      [16, 18, 21, 23, 20, 23, 26, 28],
      [10, 12, 13, 15, 13, 15, 16, 18],
    ],
    acts: [
      [27, 30, 33, 36, 32, 37, 41, 45],
      [21, 24, 27, 30, 26, 30, 33, 37],
      [16, 18, 21, 23, 21, 24, 27, 30],
      [14, 16, 19, 21, 18, 20, 23, 24],
      [ 9, 11, 11, 13, 11, 13, 12, 14],
    ],
  },
  '3-months': {
    labels: ['Jan W1','Jan W2','Jan W3','Jan W4','Feb W1','Feb W2','Feb W3','Feb W4','Mar W1','Mar W2','Mar W3','Mar W4'],
    age: [
      [24,26,28,30,32,33,34,36,36,37,38,39],
      [16,18,19,21,22,23,24,25,26,26,27,28],
      [18,20,22,24,26,27,28,30,30,31,32,33],
      [11,12,14,15,16,17,18,18,19,20,20,21],
      [13,14,15,17,18,19,19,20,21,21,22,23],
      [ 6, 7, 8, 8, 9, 9,10,10,10,11,11,12],
    ],
    parts: [
      [34,38,42,45,48,50,52,54,55,57,58,60],
      [27,30,33,36,38,40,42,44,45,46,48,50],
      [16,18,20,22,23,24,25,26,27,28,28,29],
      [11,12,13,14,14,15,15,16,16,17,17,18],
    ],
    acts: [
      [26,29,32,35,37,39,40,42,43,44,45,47],
      [21,23,25,27,29,30,31,32,33,34,35,36],
      [17,19,21,23,24,25,26,27,28,28,29,30],
      [15,16,18,19,20,21,22,22,23,24,24,25],
      [ 9,11,10,11,13,14,14,16,16,17,18,19],
    ],
  },
  'custom': {
    labels: ['Week 1','Week 2','Week 3','Week 4'],
    age:   [
      [26, 30, 33, 36],
      [18, 21, 24, 26],
      [20, 24, 27, 30],
      [13, 15, 17, 19],
      [15, 17, 18, 21],
      [ 7,  8,  9, 10],
    ],
    parts: [
      [38, 44, 48, 53],
      [30, 35, 39, 44],
      [18, 21, 24, 26],
      [13, 15, 17, 19],
    ],
    acts: [
      [29, 34, 37, 42],
      [23, 27, 31, 34],
      [19, 22, 25, 28],
      [17, 18, 21, 23],
      [11, 14, 14, 15],
    ],
  },
}

const LONG: Record<string, PBlock> = {
  '1-year': {
    labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
    age:   [
      [108,124,136,150,158,165,170,175,178,180,183,186],
      [ 75, 87, 96,107,113,118,122,126,128,130,132,134],
      [ 82, 96,108,122,129,135,139,144,146,148,150,153],
      [ 52, 60, 67, 75, 79, 83, 86, 88, 90, 92, 93, 95],
      [ 62, 71, 80, 88, 93, 97,100,103,105,107,108,110],
      [ 29, 33, 37, 41, 44, 46, 47, 49, 50, 51, 52, 53],
    ],
    parts: [
      [154,176,196,218,230,241,248,256,260,264,268,272],
      [120,138,155,172,181,190,196,202,205,209,212,215],
      [ 70, 81, 91,101,106,112,115,118,120,122,124,126],
      [ 64, 73, 82, 92, 99,101,105,109,112,113,114,118],
    ],
    acts: [
      [115,132,147,164,173,181,187,192,196,200,203,206],
      [ 92,106,118,132,139,146,150,155,157,160,163,165],
      [ 76, 87, 98,109,115,121,124,128,130,132,134,137],
      [ 66, 76, 85, 95,100,105,108,112,113,115,117,119],
      [ 59, 67, 76, 83, 89, 91, 95, 98,101,101,101,104],
    ],
  },
  'custom': {
    labels: ['W1','W2','W3','W4','W5','W6'],
    age:   [
      [32,34,35,37,38,39],
      [22,23,25,26,27,28],
      [25,27,28,30,31,33],
      [16,17,18,19,20,21],
      [18,19,20,21,22,23],
      [ 8, 9, 9,10,11,12],
    ],
    parts: [
      [44,47,49,52,54,57],
      [35,37,40,43,45,48],
      [21,22,24,25,27,28],
      [21,23,22,23,23,23],
    ],
    acts: [
      [38,41,43,46,48,50],
      [30,32,34,36,38,39],
      [23,25,27,29,30,31],
      [20,21,23,25,26,27],
      [10,14,18,17,17,19],
    ],
  },
}

function sumArrays(arrs: number[][]): number[] {
  if (!arrs.length) return []
  const len = arrs[0].length
  return Array.from({ length: len }, (_, i) => arrs.reduce((s, a) => s + (a[i] ?? 0), 0))
}

const shortData = computed(() => SHORT[period.value] ?? SHORT['1-month'])
const longData  = computed(() => LONG[period.value]  ?? LONG['1-year'])

// ── Chart datasets ────────────────────────────────────────────────────────

const isStacked = computed(() => category.value !== 'all' && !isLongRange.value)

const barLabels = computed(() => shortData.value.labels)

const barDatasets = computed<ChartDataset<'bar', number[]>[]>(() => {
  const d = shortData.value
  if (category.value === 'all') {
    return [{ label: 'Activities', data: sumArrays(d.age), backgroundColor: '#075e54', borderRadius: 3 }]
  }
  if (category.value === 'age-group') {
    return AGE_PALETTE.map((p, i) => ({
      label: p.label, data: d.age[i], backgroundColor: p.bar, stack: 's', borderRadius: 0,
    }))
  }
  if (category.value === 'participants') {
    return PART_PALETTE.map((p, i) => ({
      label: p.label, data: d.parts[i], backgroundColor: p.bar, stack: 's', borderRadius: 0,
    }))
  }
  return ACT_PALETTE.map((p, i) => ({
    label: p.label, data: d.acts[i], backgroundColor: p.bar, stack: 's', borderRadius: 0,
  }))
})

const lineLabels = computed(() => longData.value.labels)

const lineDatasets = computed<ChartDataset<'line', number[]>[]>(() => {
  const d = longData.value
  const makeLineDs = (palette: typeof AGE_PALETTE, rows: number[][]) =>
    palette.map((p, i) => ({
      label: p.label,
      data: rows[i],
      borderColor: p.line,
      backgroundColor: p.line,
      pointBackgroundColor: p.line,
      borderWidth: 2,
      pointRadius: 3,
      pointHoverRadius: 5,
      tension: 0.3,
    }))

  if (category.value === 'all') {
    const total = sumArrays(d.age)
    return [{
      label: 'Total Activities',
      data: total,
      borderColor: '#075e54',
      backgroundColor: 'rgba(7,94,84,0.08)',
      borderWidth: 3,
      pointBackgroundColor: '#075e54',
      pointRadius: 4,
      pointHoverRadius: 6,
      tension: 0.3,
    }]
  }
  if (category.value === 'age-group')   return makeLineDs(AGE_PALETTE,  d.age)
  if (category.value === 'participants') return makeLineDs(PART_PALETTE, d.parts)
  return makeLineDs(ACT_PALETTE, d.acts)
})

// ── Legend ────────────────────────────────────────────────────────────────

const legendItems = computed(() => {
  if (category.value === 'all')          return []
  if (category.value === 'age-group')    return AGE_PALETTE.map(p => ({ label: p.label, color: p.line }))
  if (category.value === 'participants') return PART_PALETTE.map(p => ({ label: p.label, color: p.line }))
  return ACT_PALETTE.map(p => ({ label: p.label, color: p.line }))
})

// ── Derived labels ────────────────────────────────────────────────────────

const trendSign = computed(() => (props.trendUp ?? props.trendPct >= 0) ? '↑' : '↓')
const trendText = computed(() => `${trendSign.value} ${props.trendPct >= 0 ? '+' : ''}${props.trendPct}%`)

const periodLabel = computed(() => ({
  '1-month':   'Last 1 month',
  '2-months':  'Last 2 months',
  '3-months':  'Last 3 months',
  '1-year':    'Last 1 year',
  'custom':    dateFrom.value && dateTo.value ? `${dateFrom.value} – ${dateTo.value}` : 'Custom range',
} as Record<Period, string>)[period.value])

const footerLabel = computed(() => {
  const gran = isLongRange.value ? 'per month' : 'per week'
  return `Activities submitted ${gran} · ${periodLabel.value}`
})
</script>

<template>
  <div class="saot-card">

    <!-- ── Header ──────────────────────────────────────────────────────── -->
    <div class="saot-header">

      <!-- Row 1: title + trend left, tabs + period right -->
      <div class="saot-header__row">
        <div class="saot-header__meta">
          <span class="saot-title">Submitted Activities over Time</span>
          <div class="saot-trend">
            <span class="saot-trend__label">Trend vs last 30 days&nbsp;</span>
            <span :class="(trendUp ?? trendPct >= 0) ? 'saot-trend__up' : 'saot-trend__down'">{{ trendText }}</span>
          </div>
        </div>

        <div class="saot-header__controls">
          <!-- Classification tabs -->
          <div class="saot-tabs">
            <button class="saot-tab" :class="{ 'saot-tab--active': category === 'all' }"           @click="category = 'all'">All</button>
            <button class="saot-tab" :class="{ 'saot-tab--active': category === 'age-group' }"     @click="category = 'age-group'">Age Group</button>
            <button class="saot-tab" :class="{ 'saot-tab--active': category === 'participants' }"  @click="category = 'participants'">No. of Participants</button>
            <button class="saot-tab" :class="{ 'saot-tab--active': category === 'activity-type' }" @click="category = 'activity-type'">Activity Type</button>
          </div>

          <!-- Period dropdown + inline date pickers when custom -->
          <div class="saot-period-wrap">
            <select v-model="period" class="saot-period-select">
              <option value="1-month">1 month</option>
              <option value="2-months">2 months</option>
              <option value="3-months">3 months</option>
              <option value="1-year">1 year</option>
              <option value="custom">Custom</option>
            </select>
            <svg class="saot-period-caret" fill="currentColor" viewBox="0 0 24 24">
              <path d="M7 10l5 5 5-5z"/>
            </svg>
          </div>
          <template v-if="period === 'custom'">
            <input type="date" v-model="dateFrom" class="saot-date-input" :max="dateTo || undefined" />
            <span class="saot-date-dash">—</span>
            <input type="date" v-model="dateTo"   class="saot-date-input" :min="dateFrom || undefined" />
          </template>
        </div>
      </div>

    </div>

    <!-- ── Chart ────────────────────────────────────────────────────────── -->
    <div class="saot-canvas">
      <BarChart
        v-if="!isLongRange"
        :labels="barLabels"
        :datasets="barDatasets"
        :stacked="isStacked"
        :height="240"
      />
      <LineChart
        v-else
        :labels="lineLabels"
        :datasets="lineDatasets"
        :height="240"
      />
    </div>

    <!-- ── Footer: legend + label ───────────────────────────────────────── -->
    <div class="saot-footer">
      <div v-if="legendItems.length" class="saot-legend">
        <div v-for="item in legendItems" :key="item.label" class="saot-legend-item">
          <span class="saot-legend-swatch" :style="{ background: item.color }"></span>
          <span class="saot-legend-label">{{ item.label }}</span>
        </div>
      </div>
      <div class="saot-footer__spacer"></div>
      <span class="saot-footer__label">{{ footerLabel }}</span>
    </div>

  </div>
</template>

<style scoped>
.saot-card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

/* ── Header ──────────────────────────────────────────────────────────── */
.saot-header {
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 16px;
}

.saot-header__row {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 12px;
}

.saot-header__meta { display: flex; flex-direction: column; gap: 3px; flex-shrink: 0; }

.saot-title { color: #212121; font-size: 14px; font-weight: 700; }

.saot-trend { display: flex; align-items: center; font-size: 14px; flex-wrap: wrap; }
.saot-trend__label { color: #757575; }
.saot-trend__up    { color: #16a34a; font-weight: 700; }
.saot-trend__down  { color: #b7131a; font-weight: 700; }

.saot-header__controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-left: auto;
}

/* ── Tabs ─────────────────────────────────────────────────────────────── */
.saot-tabs {
  display: flex;
  background: #f3f4f6;
  border-radius: 20px;
  padding: 2px;
}
.saot-tab {
  border: none;
  background: transparent;
  border-radius: 18px;
  padding: 4px 12px;
  font-size: 13px;
  color: #757575;
  font-weight: 400;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.15s;
  white-space: nowrap;
}
.saot-tab--active {
  background: white;
  box-shadow: 0 1px 2px 0 rgba(0,0,0,0.08);
  color: #075e54;
  font-weight: 700;
}

/* ── Period dropdown ──────────────────────────────────────────────────── */
.saot-period-wrap {
  position: relative;
  display: flex;
  align-items: center;
  border: 1px solid #c6c6c6;
  border-radius: 8px;
  padding: 0 8px 0 10px;
  flex-shrink: 0;
}
.saot-period-select {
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
.saot-period-caret {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  color: #212121;
  pointer-events: none;
}

/* ── Custom date inputs (inline with controls) ────────────────────────── */
.saot-date-input {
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
.saot-date-input:focus { border-color: #075e54; }
.saot-date-dash { color: #9ca3af; font-size: 14px; }

/* ── Chart ────────────────────────────────────────────────────────────── */
.saot-canvas { padding: 12px 16px 0; }

/* ── Footer ───────────────────────────────────────────────────────────── */
.saot-footer {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 10px 16px;
  padding: 10px 16px 14px;
  border-top: 1px solid #e5e7eb;
}
.saot-footer__spacer { flex: 1; min-width: 0; }

.saot-legend { display: flex; flex-wrap: wrap; gap: 6px 16px; }
.saot-legend-item  { display: flex; align-items: center; gap: 5px; }
.saot-legend-swatch {
  width: 10px; height: 10px;
  border-radius: 2px;
  flex-shrink: 0;
}
.saot-legend-label { color: #757575; font-size: 12px; white-space: nowrap; }

.saot-footer__label { color: #757575; font-size: 10px; white-space: nowrap; flex-shrink: 0; align-self: flex-end; }
</style>
