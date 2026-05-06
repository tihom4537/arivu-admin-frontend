<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ChartDataset } from 'chart.js'
import BarChart from '@/components/charts/BarChart.vue'
import TimeRangeDropdown from '@/components/arivu/TimeRangeDropdown.vue'

type Period = 'this-week' | 'last-week' | '1-month' | '3-months' | '1-year' | 'custom'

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

const dateFrom = ref('')
const dateTo   = ref('')

const period = computed<Period>(() => LABEL_TO_PERIOD[props.modelValue] ?? 'this-week')

const selectedPeriodLabel = computed({
  get: () => props.modelValue,
  set: (label: string) => emit('update:modelValue', label),
})

const DATE_BOUND_MIN = '2026-03-25'
const DATE_BOUND_MAX = new Date().toISOString().slice(0, 10)

// ── Features ───────────────────────────────────────────────────────────────

const FEATURES = [
  'Activity Circular',
  'Submit Activity',
  'Activity Ideas',
  'Training Resources',
  'Share Your Story',
  'My Progress',
  'Digital Support',
]

// ── Mock data – total sessions per feature per period ─────────────────────

type DataBlock = { values: number[] }

const DATA: Record<Period, DataBlock> = {
  'this-week': { values: [62,  31,  47,  28,  54,  21,  39] },
  'last-week': { values: [85,  42,  63,  38,  71,  29,  54] },
  '1-month':   { values: [368, 181, 274, 163, 308, 126, 233] },
  '3-months':  { values: [1104, 544, 820, 490, 924, 378, 700] },
  '1-year':    { values: [4420, 2176, 3280, 1960, 3696, 1508, 2808] },
  'custom':    { values: [420,  206,  312,  188,  352,  144,  266] },
}

const BAR_COLOR       = '#075e54'
const BAR_HOVER_COLOR = '#054d45'

const barDatasets = computed<ChartDataset<'bar', number[]>[]>(() => [{
  label: 'Sessions',
  data: DATA[period.value].values,
  backgroundColor: BAR_COLOR,
  hoverBackgroundColor: BAR_HOVER_COLOR,
  borderRadius: 4,
}])

// ── Period label / footer ──────────────────────────────────────────────────

</script>

<template>
  <div class="fwu-card">

    <!-- ── Header ─────────────────────────────────────────────────────── -->
    <div class="fwu-header">
      <div class="fwu-header__meta">
        <span class="fwu-title">Feature-wise Usage</span>
        <span class="fwu-sub">Total chat sessions per feature — all librarians</span>
      </div>

      <div class="fwu-header__controls">
        <TimeRangeDropdown v-model="selectedPeriodLabel" :options="PERIOD_OPTIONS" :show-custom="false" :frozen-options="frozenOptions" />
        <div v-if="period === 'custom'" class="fwu-date-row">
          <input type="date" v-model="dateFrom" class="fwu-date-input" :min="DATE_BOUND_MIN" :max="dateTo || DATE_BOUND_MAX" />
          <span class="fwu-date-dash">—</span>
          <input type="date" v-model="dateTo"   class="fwu-date-input" :min="dateFrom || DATE_BOUND_MIN" :max="DATE_BOUND_MAX" />
        </div>
      </div>
    </div>

    <!-- ── Chart ──────────────────────────────────────────────────────── -->
    <div class="fwu-canvas">
      <div class="fwu-chart-row">
        <div class="fwu-y-axis">
          <div class="fwu-y-arrowhead"></div>
          <div class="fwu-y-line"></div>
          <span class="fwu-y-text">No. of Sessions</span>
        </div>
        <div class="fwu-chart-col">
          <BarChart
            :labels="FEATURES"
            :datasets="barDatasets"
            :height="240"
          />
        </div>
      </div>
      <div class="fwu-x-axis">
        <span class="fwu-x-text">Features</span>
        <div class="fwu-x-line"></div>
        <div class="fwu-x-arrowhead"></div>
      </div>
    </div>

  </div>
</template>

<style scoped>
.fwu-card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

/* ── Header ──────────────────────────────────────────────────────────── */
.fwu-header {
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 80px;
  padding: 12px 16px;
}
.fwu-header__meta { display: flex; flex-direction: column; gap: 3px; }
.fwu-title { color: #212121; font-size: 17px; font-weight: 700; white-space: nowrap; }
.fwu-sub   { color: #757575; font-size: 14px; }

/* ── Controls ────────────────────────────────────────────────────────── */
.fwu-header__controls {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.fwu-date-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* ── Period dropdown ─────────────────────────────────────────────────── */
.fwu-period-wrap {
  position: relative;
  display: flex;
  align-items: center;
  border: 1px solid #c6c6c6;
  border-radius: 8px;
  padding: 0 8px 0 10px;
  flex-shrink: 0;
}
.fwu-period-select {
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
.fwu-period-caret {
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
.fwu-date-input {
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
.fwu-date-input:focus { border-color: #075e54; }
.fwu-date-dash { color: #9ca3af; font-size: 14px; }

/* ── Chart canvas ────────────────────────────────────────────────────── */
.fwu-canvas { padding: 12px 16px 0; display: flex; flex-direction: column; gap: 0; }
.fwu-chart-row { display: flex; align-items: stretch; gap: 4px; }
.fwu-y-axis { display: flex; flex-direction: column; align-items: center; width: 24px; flex-shrink: 0; }
.fwu-y-arrowhead { width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-bottom: 8px solid #212121; flex-shrink: 0; }
.fwu-y-line { flex: 1; width: 1.5px; background: #212121; }
.fwu-y-text { font-size: 12px; font-weight: 500; color: #212121; writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; flex-shrink: 0; padding-bottom: 4px; }
.fwu-chart-col { flex: 1; min-width: 0; }
.fwu-x-axis { display: flex; align-items: center; gap: 6px; padding-left: 28px; padding-top: 4px; padding-bottom: 8px; }
.fwu-x-text { font-size: 12px; font-weight: 500; color: #212121; flex-shrink: 0; }
.fwu-x-line { flex: 1; height: 1.5px; background: #212121; }
.fwu-x-arrowhead { width: 0; height: 0; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-left: 8px solid #212121; flex-shrink: 0; }

</style>
