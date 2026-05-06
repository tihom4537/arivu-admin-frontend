<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ChartDataset, ChartOptions } from 'chart.js'
import LineChart from '@/components/charts/LineChart.vue'
import TimeRangeDropdown from '@/components/arivu/TimeRangeDropdown.vue'

type Toggle = 'total-duration' | 'session-count' | 'avg-duration'
type Period  = 'this-week' | 'last-week' | '1-month' | '3-months' | '1-year' | 'custom'

const props = defineProps<{ modelValue: string }>()
const emit  = defineEmits<{ 'update:modelValue': [string] }>()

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

const activeToggle = ref<Toggle>('total-duration')
const dateFrom     = ref('')
const dateTo       = ref('')

const period = computed<Period>(() => LABEL_TO_PERIOD[props.modelValue] ?? 'this-week')

const selectedPeriodLabel = computed({
  get: () => props.modelValue,
  set: (label: string) => emit('update:modelValue', label),
})

const DATE_BOUND_MIN = '2026-03-25'
const DATE_BOUND_MAX = new Date().toISOString().slice(0, 10)

// ── Toggle options ─────────────────────────────────────────────────────────

const toggleOptions: { key: Toggle; label: string }[] = [
  { key: 'total-duration', label: 'Total Duration'      },
  { key: 'session-count',  label: 'No. of Sessions'     },
  { key: 'avg-duration',   label: 'Avg. Session Duration' },
]

// ── Mock data ──────────────────────────────────────────────────────────────

type DataBlock = { labels: string[]; values: number[] }

const WEEK_LABELS        = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
const MONTH_LABELS       = ['Apr 1–7','Apr 8–14','Apr 15–21','Apr 22–28']
const THREE_MONTH_LABELS = ['Jan W1','Jan W2','Jan W3','Jan W4','Feb W1','Feb W2','Feb W3','Feb W4','Mar W1','Mar W2','Mar W3','Mar W4']
const YEAR_LABELS        = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const CUSTOM_LABELS      = ['W1','W2','W3','W4','W5','W6']

// Total duration – stored in decimal hours
const DURATION: Record<Period, DataBlock> = {
  'this-week':  { labels: WEEK_LABELS,        values: [6.5, 7.2, 6.1, 7.8, 7.0, 4.5, 5.2] },
  'last-week':  { labels: WEEK_LABELS,        values: [5.9, 6.8, 7.0, 6.5, 7.4, 4.1, 4.6] },
  '1-month':    { labels: MONTH_LABELS,       values: [42.0, 44.5, 47.2, 46.8] },
  '3-months':   { labels: THREE_MONTH_LABELS, values: [42.0, 44.5, 47.2, 46.8, 49.0, 51.2, 48.8, 52.0, 51.5, 53.0, 55.0, 53.5] },
  '1-year':     { labels: YEAR_LABELS,        values: [168, 182, 204, 196, 207, 216, 210, 222, 215, 225, 232, 240] },
  'custom':     { labels: CUSTOM_LABELS,      values: [42.0, 45.0, 44.5, 46.5, 48.0, 47.5] },
}

// Session count – integers
const COUNT: Record<Period, DataBlock> = {
  'this-week':  { labels: WEEK_LABELS,        values: [42, 48, 40, 55, 50, 28, 35] },
  'last-week':  { labels: WEEK_LABELS,        values: [38, 45, 47, 42, 52, 24, 30] },
  '1-month':    { labels: MONTH_LABELS,       values: [278, 295, 318, 310] },
  '3-months':   { labels: THREE_MONTH_LABELS, values: [265, 278, 295, 285, 302, 318, 307, 325, 312, 330, 345, 335] },
  '1-year':     { labels: YEAR_LABELS,        values: [1020, 1140, 1260, 1210, 1290, 1350, 1310, 1380, 1340, 1420, 1470, 1520] },
  'custom':     { labels: CUSTOM_LABELS,      values: [278, 295, 288, 307, 318, 312] },
}

// Avg session duration – in minutes
const AVG: Record<Period, DataBlock> = {
  'this-week':  { labels: WEEK_LABELS,        values: [28, 32, 30, 26, 34, 29, 31] },
  'last-week':  { labels: WEEK_LABELS,        values: [26, 30, 32, 28, 33, 27, 29] },
  '1-month':    { labels: MONTH_LABELS,       values: [29, 30, 32, 31] },
  '3-months':   { labels: THREE_MONTH_LABELS, values: [27, 28, 29, 29, 30, 31, 30, 32, 31, 32, 33, 32] },
  '1-year':     { labels: YEAR_LABELS,        values: [25, 26, 28, 29, 30, 31, 30, 32, 31, 32, 33, 34] },
  'custom':     { labels: CUSTOM_LABELS,      values: [29, 30, 31, 31, 32, 32] },
}

// ── Active dataset ─────────────────────────────────────────────────────────

const activeData = computed<DataBlock>(() => {
  if (activeToggle.value === 'total-duration') return DURATION[period.value]
  if (activeToggle.value === 'session-count')  return COUNT[period.value]
  return AVG[period.value]
})

const LINE_COLOR = '#075e54'

const lineDatasets = computed<ChartDataset<'line', number[]>[]>(() => [{
  label: toggleOptions.find(t => t.key === activeToggle.value)?.label ?? '',
  data: activeData.value.values,
  borderColor: LINE_COLOR,
  backgroundColor: 'rgba(7,94,84,0.08)',
  borderWidth: 3,
  pointBackgroundColor: LINE_COLOR,
  pointRadius: 4,
  pointHoverRadius: 6,
  tension: 0.3,
}])

// ── Y-axis tick formatter ──────────────────────────────────────────────────

const chartOptions = computed(() => ({
  scales: {
    y: {
      min: 0,
      grid: { color: 'rgba(229,231,235,0.6)' },
      border: { display: false },
      ticks: {
        color: '#212121',
        font: { size: 11, family: 'Noto Sans, sans-serif' },
        callback(tickValue: number | string): string | number {
          const v = Number(tickValue)
          if (activeToggle.value === 'total-duration') return `${v}h`
          if (activeToggle.value === 'avg-duration')   return `${v}m`
          return v
        },
      },
    },
  },
}) as Partial<ChartOptions<'line'>>)

// ── Labels & footer ────────────────────────────────────────────────────────

const yAxisLabel = computed(() => {
  if (activeToggle.value === 'total-duration') return 'Total Duration (hrs)'
  if (activeToggle.value === 'session-count')  return 'No. of Sessions'
  return 'Avg. Session Duration (min)'
})

</script>

<template>
  <div class="cot-card">

    <!-- ── Header ─────────────────────────────────────────────────────── -->
    <div class="cot-header-wrap">
      <div class="cot-header">
        <span class="cot-title">Chat Sessions Over Time</span>
        <div class="cot-toggle">
          <button
            v-for="opt in toggleOptions"
            :key="opt.key"
            class="cot-toggle__btn"
            :class="{ 'cot-toggle__btn--active': activeToggle === opt.key }"
            @click="activeToggle = opt.key"
          >{{ opt.label }}</button>
        </div>
        <div class="cot-controls">
          <TimeRangeDropdown v-model="selectedPeriodLabel" :options="PERIOD_OPTIONS" :show-custom="false" :frozen-options="frozenOptions" />
          <div v-if="period === 'custom'" class="cot-date-row">
            <input type="date" v-model="dateFrom" class="cot-date-input" :min="DATE_BOUND_MIN" :max="dateTo || DATE_BOUND_MAX" />
            <span class="cot-date-dash">—</span>
            <input type="date" v-model="dateTo"   class="cot-date-input" :min="dateFrom || DATE_BOUND_MIN" :max="DATE_BOUND_MAX" />
          </div>
        </div>
      </div>
    </div>

    <!-- ── Chart ──────────────────────────────────────────────────────── -->
    <div class="cot-canvas">
      <div class="cot-chart-row">
        <div class="cot-y-axis">
          <div class="cot-y-arrowhead"></div>
          <div class="cot-y-line"></div>
          <span class="cot-y-text">{{ yAxisLabel }}</span>
        </div>
        <div class="cot-chart-col">
          <LineChart
            :labels="activeData.labels"
            :datasets="lineDatasets"
            :height="240"
            :options="chartOptions"
          />
        </div>
      </div>
      <div class="cot-x-axis">
        <span class="cot-x-text">Time</span>
        <div class="cot-x-line"></div>
        <div class="cot-x-arrowhead"></div>
      </div>
    </div>

  </div>
</template>

<style scoped>
.cot-card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

/* ── Header ──────────────────────────────────────────────────────────── */
.cot-header-wrap {
  border-bottom: 1px solid #e5e7eb;
}
.cot-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 80px;
  padding: 12px 16px;
}
.cot-title {
  color: #212121;
  font-size: 17px;
  font-weight: 700;
  white-space: nowrap;
}

/* ── Toggle ──────────────────────────────────────────────────────────── */
.cot-toggle {
  display: flex;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}
.cot-toggle__btn {
  padding: 5px 14px;
  font-size: 14px;
  font-family: inherit;
  font-weight: 500;
  border: none;
  border-right: 1px solid #e5e7eb;
  background: white;
  color: #757575;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
  white-space: nowrap;
}
.cot-toggle__btn:last-child { border-right: none; }
.cot-toggle__btn--active {
  background: #075e54;
  color: white;
}
.cot-toggle__btn:not(.cot-toggle__btn--active):hover { background: #f0faf8; }

/* ── Controls ────────────────────────────────────────────────────────── */
.cot-controls {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.cot-date-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* ── Period dropdown ─────────────────────────────────────────────────── */
.cot-period-wrap {
  position: relative;
  display: flex;
  align-items: center;
  border: 1px solid #c6c6c6;
  border-radius: 8px;
  padding: 0 8px 0 10px;
  flex-shrink: 0;
}
.cot-period-select {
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
.cot-period-caret {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  color: #212121;
  pointer-events: none;
}

/* ── Date inputs ─────────────────────────────────────────────────────── */
.cot-date-input {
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
.cot-date-input:focus { border-color: #075e54; }
.cot-date-dash { color: #9ca3af; font-size: 14px; }

/* ── Chart canvas ────────────────────────────────────────────────────── */
.cot-canvas { padding: 12px 16px 0; display: flex; flex-direction: column; gap: 0; }
.cot-chart-row { display: flex; align-items: stretch; gap: 4px; }
.cot-y-axis { display: flex; flex-direction: column; align-items: center; width: 24px; flex-shrink: 0; }
.cot-y-arrowhead { width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-bottom: 8px solid #212121; flex-shrink: 0; }
.cot-y-line { flex: 1; width: 1.5px; background: #212121; }
.cot-y-text { font-size: 12px; font-weight: 500; color: #212121; writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; flex-shrink: 0; padding-bottom: 4px; }
.cot-chart-col { flex: 1; min-width: 0; }
.cot-x-axis { display: flex; align-items: center; gap: 6px; padding-left: 28px; padding-top: 4px; padding-bottom: 8px; }
.cot-x-text { font-size: 12px; font-weight: 500; color: #212121; flex-shrink: 0; }
.cot-x-line { flex: 1; height: 1.5px; background: #212121; }
.cot-x-arrowhead { width: 0; height: 0; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-left: 8px solid #212121; flex-shrink: 0; }

</style>
