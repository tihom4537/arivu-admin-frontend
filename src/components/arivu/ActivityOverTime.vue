<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ChartDataset } from 'chart.js'
import LineChart from '@/components/charts/LineChart.vue'
import TrendIndicator from '@/components/arivu/TrendIndicator.vue'
import TimeRangeDropdown from '@/components/arivu/TimeRangeDropdown.vue'

const props = defineProps<{
  context: string
  trendPct: number
  trendUp?: boolean
}>()

type Period = 'this-week' | 'last-week' | '1-month' | '3-months' | '1-year' | 'custom'

const PERIOD_LABELS: Record<Period, string> = {
  'this-week': 'This week',
  'last-week': 'Last week',
  '1-month':   '1 month',
  '3-months':  '3 months',
  '1-year':    '1 year',
  'custom':    'Custom',
}
const LABEL_TO_PERIOD = Object.fromEntries(
  Object.entries(PERIOD_LABELS).map(([k, v]) => [v, k as Period])
) as Record<string, Period>
const PERIOD_OPTIONS = Object.values(PERIOD_LABELS)

const BOUND_MIN = new Date(2026, 2, 25)
const frozenOptions = computed(() => {
  const today = new Date()
  const frozen: string[] = []
  const daysAgo = (d: number) => { const dt = new Date(today); dt.setDate(today.getDate() - d); return dt }
  if (daysAgo(90)  < BOUND_MIN) frozen.push(PERIOD_LABELS['3-months'])
  if (daysAgo(365) < BOUND_MIN) frozen.push(PERIOD_LABELS['1-year'])
  return frozen
})

const period   = ref<Period>('this-week')
const dateFrom = ref('')
const dateTo   = ref('')

const selectedPeriodLabel = computed({
  get: () => PERIOD_LABELS[period.value],
  set: (label: string) => { period.value = LABEL_TO_PERIOD[label] ?? 'this-week' },
})

const DATE_BOUND_MIN = '2026-03-25'
const DATE_BOUND_MAX = new Date().toISOString().slice(0, 10)

const isLongRange = computed(() => {
  if (period.value === '3-months' || period.value === '1-year') return true
  if (period.value === 'custom' && dateFrom.value && dateTo.value) {
    const diff = (new Date(dateTo.value).getTime() - new Date(dateFrom.value).getTime()) / 86400000
    return diff > 30
  }
  return false
})

// ── Mock data ────────────────────────────────────────────────────────────

type DataBlock = { labels: string[]; msgs: number[] }

const SHORT: Record<string, DataBlock> = {
  'this-week': {
    labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    msgs:   [3800, 4200, 3700, 4500, 4100, 2600, 2900],
  },
  'last-week': {
    labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    msgs:   [3500, 3900, 4100, 3800, 4300, 2400, 2700],
  },
  '1-month': {
    labels: ['Apr 1–7','Apr 8–14','Apr 15–21','Apr 22–28'],
    msgs:   [28000,    29400,     31500,       30800     ],
  },
  'custom': {
    labels: ['Week 1','Week 2','Week 3','Week 4'],
    msgs:   [28000, 30000, 29500, 31000],
  },
}

const LONG: Record<string, DataBlock> = {
  '3-months': {
    labels: ['Jan W1','Jan W2','Jan W3','Jan W4','Feb W1','Feb W2','Feb W3','Feb W4','Mar W1','Mar W2','Mar W3','Mar W4'],
    msgs:   [28000,   29400,   31500,   30800,   32000,   33200,   31800,   34000,   33500,   35000,   36000,   34800  ],
  },
  '1-year': {
    labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
    msgs:   [110000,122000,135000,131000,138000,144000,140000,148000,143000,150000,155000,160000],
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
    msgs: Array.from({ length: n }, (_, i) => 28000 + i * 1500),
  }
}

const customLongData = computed((): DataBlock => {
  if (!dateFrom.value || !dateTo.value) return { labels: ['W1','W2','W3','W4','W5','W6'], msgs: [28000,30000,29500,31000,32500,31800] }
  const from = new Date(dateFrom.value)
  const to   = new Date(dateTo.value)
  const diffDays = (to.getTime() - from.getTime()) / 86400000
  if (diffDays <= 90) return { labels: ['W1','W2','W3','W4','W5','W6'], msgs: [28000,30000,29500,31000,32500,31800] }
  return buildMonthlyMock(from, to)
})

const shortData = computed(() => SHORT[period.value] ?? SHORT['this-week'])
const longData  = computed(() => period.value === 'custom' ? customLongData.value : (LONG[period.value] ?? customLongData.value))

const MSG_CLR = '#075e54'

// ── Chart data ────────────────────────────────────────────────────────────

const activeData = computed(() => isLongRange.value ? longData.value : shortData.value)

const lineLabels = computed(() => activeData.value.labels)

const lineDatasets = computed<ChartDataset<'line', number[]>[]>(() => [{
  label: 'Messages',
  data: activeData.value.msgs,
  borderColor: MSG_CLR,
  backgroundColor: 'rgba(7,94,84,0.08)',
  borderWidth: 3,
  pointBackgroundColor: MSG_CLR,
  pointRadius: 4,
  pointHoverRadius: 6,
  tension: 0.3,
}])

// ── Derived UI state ──────────────────────────────────────────────────────



</script>

<template>
  <div class="aot-card">

    <!-- ── Header ─────────────────────────────────────────────────────── -->
    <div class="aot-header">
      <div class="aot-header__meta">
        <span class="aot-title">Activity Over Time</span>
        <div class="aot-trend">
          <TrendIndicator
            :percentage="trendPct"
            :direction="(trendUp ?? trendPct >= 0) ? 'up' : 'down'"
            label="vs last 1 month (30 days)"
          />
          <span class="aot-trend__sep">|</span>
          <span class="aot-trend__context">{{ context }}</span>
        </div>
      </div>

      <div class="aot-header__controls">
        <TimeRangeDropdown v-model="selectedPeriodLabel" :options="PERIOD_OPTIONS" :show-custom="false" :frozen-options="frozenOptions" />
        <div v-if="period === 'custom'" class="aot-date-row">
          <input type="date" v-model="dateFrom" class="aot-date-input" :min="DATE_BOUND_MIN" :max="dateTo || DATE_BOUND_MAX" />
          <span class="aot-date-dash">—</span>
          <input type="date" v-model="dateTo" class="aot-date-input" :min="dateFrom || DATE_BOUND_MIN" :max="DATE_BOUND_MAX" />
        </div>
      </div>
    </div>

    <!-- ── Chart ──────────────────────────────────────────────────────── -->
    <div class="aot-canvas">
      <div class="aot-chart-row">
        <div class="aot-y-axis">
          <div class="aot-y-arrowhead"></div>
          <div class="aot-y-line"></div>
          <span class="aot-y-text">No. of messages</span>
        </div>
        <div class="aot-chart-col">
          <LineChart
            :labels="lineLabels"
            :datasets="lineDatasets"
            :height="240"
          />
        </div>
      </div>
      <div class="aot-x-axis">
        <span class="aot-x-text">Time</span>
        <div class="aot-x-line"></div>
        <div class="aot-x-arrowhead"></div>
      </div>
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
  gap: 80px;
  padding: 12px 16px;
}

.aot-header__meta { display: flex; flex-direction: column; gap: 3px; }

.aot-title { color: #212121; font-size: 17px; font-weight: 700; white-space: nowrap; }

.aot-trend { display: flex; align-items: center; gap: 6px; font-size: 14px; flex-wrap: wrap; }
.aot-trend__sep     { color: #9ca3af; font-size: 14px; }
.aot-trend__context { color: #757575; font-size: 14px; }

.aot-header__controls {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.aot-date-row {
  display: flex;
  align-items: center;
  gap: 8px;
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
.aot-canvas { padding: 12px 16px 0; display: flex; flex-direction: column; gap: 0; }
.aot-chart-row { display: flex; align-items: stretch; gap: 4px; }
.aot-y-axis { display: flex; flex-direction: column; align-items: center; width: 24px; flex-shrink: 0; }
.aot-y-arrowhead { width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-bottom: 8px solid #212121; flex-shrink: 0; }
.aot-y-line { flex: 1; width: 1.5px; background: #212121; }
.aot-y-text { font-size: 12px; font-weight: 500; color: #212121; writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; flex-shrink: 0; padding-bottom: 4px; }
.aot-chart-col { flex: 1; min-width: 0; }
.aot-x-axis { display: flex; align-items: center; gap: 6px; padding-left: 28px; padding-top: 4px; padding-bottom: 8px; }
.aot-x-text { font-size: 12px; font-weight: 500; color: #212121; flex-shrink: 0; }
.aot-x-line { flex: 1; height: 1.5px; background: #212121; }
.aot-x-arrowhead { width: 0; height: 0; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-left: 8px solid #212121; flex-shrink: 0; }

</style>
