<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ChartDataset } from 'chart.js'
import BarChart from '@/components/charts/BarChart.vue'
import LineChart from '@/components/charts/LineChart.vue'

const props = defineProps<{
  context: string
  trendPct: number
  trendUp?: boolean
}>()

type Metric = 'messages' | 'classification'
type Period = 'this-week' | 'last-week' | '1-month' | '3-months' | '1-year' | 'custom'

const metric   = ref<Metric>('messages')
const period   = ref<Period>('this-week')
const dateFrom = ref('')
const dateTo   = ref('')

const isLongRange = computed(() => {
  if (period.value === '3-months' || period.value === '1-year') return true
  if (period.value === 'custom' && dateFrom.value && dateTo.value) {
    const diff = (new Date(dateTo.value).getTime() - new Date(dateFrom.value).getTime()) / 86400000
    return diff > 30
  }
  return false
})

// ── Mock data ────────────────────────────────────────────────────────────

type DataBlock = { labels: string[]; msgs: number[]; silent: number[]; active: number[]; power: number[] }

const SHORT: Record<string, DataBlock> = {
  'this-week': {
    labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    msgs:   [3800, 4200, 3700, 4500, 4100, 2600, 2900],
    silent: [75,   68,   72,   65,   70,   40,   45  ],
    active: [290,  310,  305,  320,  298,  180,  200 ],
    power:  [48,   52,   50,   55,   47,   30,   35  ],
  },
  'last-week': {
    labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    msgs:   [3500, 3900, 4100, 3800, 4300, 2400, 2700],
    silent: [80,   74,   70,   68,   72,   44,   48  ],
    active: [275,  295,  310,  305,  290,  170,  190 ],
    power:  [45,   49,   48,   51,   44,   28,   32  ],
  },
  '1-month': {
    labels: ['Apr 1–7','Apr 8–14','Apr 15–21','Apr 22–28'],
    msgs:   [28000,    29400,     31500,       30800     ],
    silent: [52,       48,        45,          42        ],
    active: [690,      696,       702,         710       ],
    power:  [126,      129,       129,         128       ],
  },
  'custom': {
    labels: ['Week 1','Week 2','Week 3','Week 4'],
    msgs:   [28000, 30000, 29500, 31000],
    silent: [55,    52,    49,    46   ],
    active: [655,   661,   667,   673  ],
    power:  [118,   120,   121,   122  ],
  },
}

const LONG: Record<string, DataBlock> = {
  '3-months': {
    labels: ['Jan W1','Jan W2','Jan W3','Jan W4','Feb W1','Feb W2','Feb W3','Feb W4','Mar W1','Mar W2','Mar W3','Mar W4'],
    msgs:   [28000,   29400,   31500,   30800,   32000,   33200,   31800,   34000,   33500,   35000,   36000,   34800  ],
    silent: [60,      57,      54,      52,      50,      47,      44,      41,      39,      37,      35,      33     ],
    active: [630,     645,     658,     668,     675,     681,     687,     692,     697,     701,     705,     708    ],
    power:  [105,     109,     113,     116,     118,     120,     122,     123,     124,     125,     126,     127    ],
  },
  '1-year': {
    labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
    msgs:   [110000,122000,135000,131000,138000,144000,140000,148000,143000,150000,155000,160000],
    silent: [70, 65, 60, 55, 50, 46, 43, 40, 38, 36, 35, 33],
    active: [600,620,638,650,660,668,675,680,685,690,695,700],
    power:  [95, 100,108,115,120,123,125,126,127,128,129,130],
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
    msgs:   Array.from({ length: n }, (_, i) => 28000 + i * 1500),
    silent: Array.from({ length: n }, (_, i) => Math.max(20, 65 - Math.floor(i * 30 / n))),
    active: Array.from({ length: n }, (_, i) => 600 + i * 3),
    power:  Array.from({ length: n }, (_, i) => 100 + Math.floor(i * 30 / n)),
  }
}

// For custom ranges >90 days, generate monthly labels spanning the actual range.
// ≤90 days: reuse the 6-week LONG fallback block.
const customLongData = computed((): DataBlock => {
  if (!dateFrom.value || !dateTo.value) return { labels: ['W1','W2','W3','W4','W5','W6'], msgs: [28000,30000,29500,31000,32500,31800], silent: [55,52,49,46,43,41], active: [655,661,667,673,678,683], power: [118,120,121,122,123,124] }
  const from = new Date(dateFrom.value)
  const to   = new Date(dateTo.value)
  const diffDays = (to.getTime() - from.getTime()) / 86400000
  if (diffDays <= 90) return { labels: ['W1','W2','W3','W4','W5','W6'], msgs: [28000,30000,29500,31000,32500,31800], silent: [55,52,49,46,43,41], active: [655,661,667,673,678,683], power: [118,120,121,122,123,124] }
  return buildMonthlyMock(from, to)
})

const shortData = computed(() => SHORT[period.value] ?? SHORT['this-week'])
const longData  = computed(() => period.value === 'custom' ? customLongData.value : (LONG[period.value] ?? customLongData.value))

const SILENT_CLR = 'rgba(183,19,26,0.6)'
const ACTIVE_CLR = 'rgba(22,163,74,0.55)'
const POWER_CLR  = 'rgba(7,94,84,0.85)'
const MSG_CLR    = '#075e54'

// ── Chart data ────────────────────────────────────────────────────────────

const isStacked = computed(() =>
  metric.value === 'classification' && !isLongRange.value
)

const barLabels = computed(() => shortData.value.labels)

const barDatasets = computed<ChartDataset<'bar', number[]>[]>(() => {
  if (metric.value === 'messages') {
    return [{ label: 'Messages', data: shortData.value.msgs, backgroundColor: MSG_CLR, borderRadius: 3 }]
  }
  const d = shortData.value
  return [
    { label: 'Silent',      data: d.silent, backgroundColor: SILENT_CLR, stack: 's', borderRadius: 0 },
    { label: 'Active',      data: d.active, backgroundColor: ACTIVE_CLR, stack: 's', borderRadius: 0 },
    { label: 'Power Users', data: d.power,  backgroundColor: POWER_CLR,  stack: 's', borderRadius: 2 },
  ]
})

const lineLabels = computed(() => longData.value.labels)

const lineDatasets = computed<ChartDataset<'line', number[]>[]>(() => {
  const d = longData.value
  if (metric.value === 'messages') {
    return [{
      label: 'Messages',
      data: d.msgs,
      borderColor: MSG_CLR,
      backgroundColor: 'rgba(7,94,84,0.08)',
      borderWidth: 3,
      pointBackgroundColor: MSG_CLR,
      pointRadius: 4,
      pointHoverRadius: 6,
      tension: 0.3,
    }]
  }
  return [
    { label: 'Silent',      data: d.silent, borderColor: '#b7131a', backgroundColor: '#b7131a', pointBackgroundColor: '#b7131a', borderWidth: 2, pointRadius: 3, pointHoverRadius: 5, tension: 0.3 },
    { label: 'Active',      data: d.active, borderColor: '#16a34a', backgroundColor: '#16a34a', pointBackgroundColor: '#16a34a', borderWidth: 2, pointRadius: 3, pointHoverRadius: 5, tension: 0.3 },
    { label: 'Power Users', data: d.power,  borderColor: '#075e54', backgroundColor: '#075e54', pointBackgroundColor: '#075e54', borderWidth: 2, pointRadius: 3, pointHoverRadius: 5, tension: 0.3 },
  ]
})

// ── Derived UI state ──────────────────────────────────────────────────────

const showLegend = computed(() => metric.value === 'classification')

const trendSign = computed(() => (props.trendUp ?? props.trendPct >= 0) ? '↑' : '↓')
const trendText = computed(() => `${trendSign.value} ${props.trendPct >= 0 ? '+' : ''}${props.trendPct}%`)

const periodLabel = computed((): string => ({
  'this-week':  'This week',
  'last-week':  'Last week',
  '1-month':    'Last 1 month',
  '3-months':   'Last 3 months',
  '1-year':     'Last 1 year',
  'custom':     dateFrom.value && dateTo.value ? `${dateFrom.value} – ${dateTo.value}` : 'Custom range',
}[period.value]))

const footerLabel = computed(() => {
  if (metric.value === 'messages') {
    const granularity = period.value.includes('week') ? 'per day' : 'per week'
    return isLongRange.value
      ? `Message count per week · ${props.context} · ${periodLabel.value}`
      : `Total messages ${granularity} · ${props.context} · ${periodLabel.value}`
  }
  return isLongRange.value
    ? `Librarian counts by classification · ${props.context} · ${periodLabel.value} (weekly)`
    : `Librarian classification · ${props.context} · ${periodLabel.value}`
})


</script>

<template>
  <div class="aot-card">

    <!-- ── Header ─────────────────────────────────────────────────────── -->
    <div class="aot-header">
      <div class="aot-header__meta">
        <span class="aot-title">Activity Over Time</span>
        <div class="aot-trend">
          <span class="aot-trend__label">Trend % vs last 1 month (30 days)</span>
          <span :class="(trendUp ?? trendPct >= 0) ? 'aot-trend__up' : 'aot-trend__down'">{{ trendText }}</span>
          <span class="aot-trend__label">· {{ context }}</span>
        </div>
      </div>

      <div class="aot-header__controls">

        <!-- Primary metric toggle -->
        <div class="aot-toggle">
          <button
            class="aot-toggle__btn"
            :class="{ 'aot-toggle__btn--active': metric === 'messages' }"
            @click="metric = 'messages'"
          >Number of Messages</button>
          <button
            class="aot-toggle__btn"
            :class="{ 'aot-toggle__btn--active': metric === 'classification' }"
            @click="metric = 'classification'"
          >Librarian Classification</button>
        </div>

        <!-- Period dropdown -->
        <div class="aot-period-wrap">
          <select v-model="period" class="aot-period-select">
            <option value="this-week">This week</option>
            <option value="last-week">Last week</option>
            <option value="1-month">1 month</option>
            <option value="3-months">3 months</option>
            <option value="1-year">1 year</option>
            <option value="custom">Custom</option>
          </select>
          <svg class="aot-period-wrap__caret" fill="currentColor" viewBox="0 0 24 24">
            <path d="M7 10l5 5 5-5z"/>
          </svg>
        </div>

        <!-- Custom date pickers -->
        <template v-if="period === 'custom'">
          <input type="date" v-model="dateFrom" class="aot-date-input" :max="dateTo || undefined" />
          <span class="aot-date-dash">—</span>
          <input type="date" v-model="dateTo" class="aot-date-input" :min="dateFrom || undefined" />
        </template>

      </div>
    </div>

    <!-- ── Chart ──────────────────────────────────────────────────────── -->
    <div class="aot-canvas">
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

    <!-- ── Footer ─────────────────────────────────────────────────────── -->
    <div class="aot-footer">
      <div v-if="showLegend" class="aot-legend">
        <div class="aot-legend-item">
          <span class="aot-legend-dot" style="background:rgba(183,19,26,0.6)"></span>
          <span class="aot-legend-label">Silent</span>
        </div>
        <div class="aot-legend-item">
          <span class="aot-legend-dot" style="background:rgba(22,163,74,0.55)"></span>
          <span class="aot-legend-label">Active</span>
        </div>
        <div class="aot-legend-item">
          <span class="aot-legend-dot" style="background:rgba(7,94,84,0.85)"></span>
          <span class="aot-legend-label">Power Users</span>
        </div>
      </div>
      <div class="aot-spacer"></div>
      <span class="aot-footer__label">{{ footerLabel }}</span>
    </div>

  </div>
</template>

<style scoped>
.aot-card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

/* ── Header ─────────────────────────────────────────────────────────── */
.aot-header {
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 12px;
  padding: 12px 16px;
}

.aot-header__meta { display: flex; flex-direction: column; gap: 3px; }

.aot-title { color: #212121; font-size: 14px; font-weight: 700; white-space: nowrap; }

.aot-trend { display: flex; align-items: center; gap: 4px; font-size: 14px; flex-wrap: wrap; }
.aot-trend__label { color: #757575; }
.aot-trend__up    { color: #16a34a; font-weight: 700; }
.aot-trend__down  { color: #b7131a; font-weight: 700; }

.aot-header__controls {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  margin-left: auto;
}

/* ── Toggles ─────────────────────────────────────────────────────────── */
.aot-toggle {
  display: flex;
  background: #f3f4f6;
  border-radius: 20px;
  padding: 2px;
}

.aot-toggle__btn {
  border: none;
  background: transparent;
  border-radius: 18px;
  padding: 4px 10px;
  font-size: 14px;
  color: #757575;
  font-weight: 400;
  cursor: pointer;
  font-family: inherit;
  transition: all 0.15s;
  white-space: nowrap;
}
.aot-toggle__btn--active {
  background: white;
  box-shadow: 0 1px 2px 0 rgba(0,0,0,0.08);
  color: #075e54;
  font-weight: 700;
}

/* ── Period select ────────────────────────────────────────────────────── */
.aot-period-wrap {
  position: relative;
  display: flex;
  align-items: center;
  border: 1px solid #c6c6c6;
  border-radius: 8px;
  padding: 0 8px 0 10px;
  flex-shrink: 0;
}
.aot-period-select {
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
.aot-period-wrap__caret {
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
.aot-date-input {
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
.aot-date-input:focus { border-color: #075e54; }
.aot-date-dash { color: #9ca3af; font-size: 14px; }

/* ── Chart canvas ────────────────────────────────────────────────────── */
.aot-canvas {
  padding: 12px 16px 0;
}

/* ── Footer ──────────────────────────────────────────────────────────── */
.aot-footer {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 8px 16px 12px;
  border-top: 1px solid #e5e7eb;
}
.aot-spacer { flex: 1; }

.aot-legend { display: flex; align-items: center; gap: 14px; }
.aot-legend-item { display: flex; align-items: center; gap: 5px; }
.aot-legend-dot {
  width: 10px; height: 10px;
  border-radius: 2px;
  flex-shrink: 0;
}
.aot-legend-label { color: #757575; font-size: 12px; }

.aot-footer__label { color: #757575; font-size: 10px; white-space: nowrap; flex-shrink: 0; }
</style>
