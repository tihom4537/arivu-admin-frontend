<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ChartDataset } from 'chart.js'
import LineChart from '@/components/charts/LineChart.vue'
import TimeRangeDropdown from '@/components/arivu/TimeRangeDropdown.vue'
import TrendIndicator from '@/components/arivu/TrendIndicator.vue'

const props = defineProps<{ trendPct: number; trendUp?: boolean }>()

type Period = '1-month' | '2-months' | '3-months' | '1-year' | 'custom'

const PERIOD_LABELS: Record<Period, string> = {
  '1-month':  '1 month',
  '2-months': '2 months',
  '3-months': '3 months',
  '1-year':   '1 year',
  'custom':   'Custom',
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
  if (daysAgo(60)  < BOUND_MIN) frozen.push(PERIOD_LABELS['2-months'])
  if (daysAgo(90)  < BOUND_MIN) frozen.push(PERIOD_LABELS['3-months'])
  if (daysAgo(365) < BOUND_MIN) frozen.push(PERIOD_LABELS['1-year'])
  return frozen
})

const period   = ref<Period>('1-month')
const dateFrom = ref('')
const dateTo   = ref('')

const selectedPeriodLabel = computed({
  get: () => PERIOD_LABELS[period.value],
  set: (label: string) => { period.value = LABEL_TO_PERIOD[label] ?? '1-month' },
})

const DATE_BOUND_MIN = '2026-03-25'
const DATE_BOUND_MAX = new Date().toISOString().slice(0, 10)

const isLongRange = computed(() => {
  if (period.value === '1-year') return true
  if (period.value === 'custom' && dateFrom.value && dateTo.value) {
    const diff = (new Date(dateTo.value).getTime() - new Date(dateFrom.value).getTime()) / 86400000
    return diff > 90
  }
  return false
})

// ── Mock totals by period ─────────────────────────────────────────────────

interface PBlock { labels: string[]; total: number[] }

const SHORT: Record<string, PBlock> = {
  '1-month':  { labels: ['Apr 1–7','Apr 8–14','Apr 15–21','Apr 22–28'],  total: [108, 124, 136, 150] },
  '2-months': { labels: ['Mar 1–7','Mar 8–14','Mar 15–21','Mar 22–28','Apr 1–7','Apr 8–14','Apr 15–21','Apr 22–28'], total: [88, 99, 110, 122, 108, 124, 136, 150] },
  '3-months': { labels: ['Jan W1','Jan W2','Jan W3','Jan W4','Feb W1','Feb W2','Feb W3','Feb W4','Mar W1','Mar W2','Mar W3','Mar W4'], total: [84, 93, 104, 115, 123, 129, 134, 139, 142, 145, 148, 152] },
  'custom':   { labels: ['Week 1','Week 2','Week 3','Week 4'], total: [99, 115, 127, 141] },
}

const LONG: Record<string, PBlock> = {
  '1-year': { labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], total: [408, 468, 524, 583, 616, 644, 664, 685, 697, 708, 718, 731] },
  'custom':  { labels: ['W1','W2','W3','W4','W5','W6'], total: [121, 130, 138, 148, 156, 164] },
}

const activeData = computed(() => isLongRange.value
  ? (LONG[period.value] ?? LONG['1-year'])
  : (SHORT[period.value] ?? SHORT['1-month'])
)

const lineLabels   = computed(() => activeData.value.labels)
const lineDatasets = computed<ChartDataset<'line', number[]>[]>(() => [{
  label: 'Total Activities',
  data: activeData.value.total,
  borderColor: '#075e54',
  backgroundColor: 'rgba(7,94,84,0.08)',
  borderWidth: 3,
  pointBackgroundColor: '#075e54',
  pointRadius: 4,
  pointHoverRadius: 6,
  tension: 0.3,
}])

</script>

<template>
  <div class="saot-card">

    <!-- ── Header ──────────────────────────────────────────────────────── -->
    <div class="saot-header">
      <div class="saot-header__row">
        <div class="saot-header__meta">
          <span class="saot-title">Submitted Activities over Time</span>
          <div class="saot-trend">
            <TrendIndicator
              :percentage="trendPct"
              :direction="(trendUp ?? trendPct >= 0) ? 'up' : 'down'"
              label="since the last 30 days"
            />
          </div>
        </div>

        <div class="saot-header__controls">
          <div class="saot-dropdown-col">
            <TimeRangeDropdown v-model="selectedPeriodLabel" :options="PERIOD_OPTIONS" :show-custom="false" :frozen-options="frozenOptions" />
            <div v-if="period === 'custom'" class="saot-date-row">
              <input type="date" v-model="dateFrom" class="saot-date-input" :min="DATE_BOUND_MIN" :max="dateTo || DATE_BOUND_MAX" />
              <span class="saot-date-dash">—</span>
              <input type="date" v-model="dateTo"   class="saot-date-input" :min="dateFrom || DATE_BOUND_MIN" :max="DATE_BOUND_MAX" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- ── Chart ────────────────────────────────────────────────────────── -->
    <div class="saot-canvas">
      <div class="saot-chart-row">
        <div class="saot-y-axis">
          <div class="saot-y-arrowhead"></div>
          <div class="saot-y-line"></div>
          <span class="saot-y-text">No. of activities</span>
        </div>
        <div class="saot-chart-col">
          <LineChart :labels="lineLabels" :datasets="lineDatasets" :height="240" />
        </div>
      </div>
      <div class="saot-x-axis">
        <span class="saot-x-text">Time period</span>
        <div class="saot-x-line"></div>
        <div class="saot-x-arrowhead"></div>
      </div>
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
  gap: 80px;
}

.saot-header__meta { display: flex; flex-direction: column; gap: 3px; flex-shrink: 0; }

.saot-title { color: #212121; font-size: 17px; font-weight: 700; }

.saot-trend { display: flex; align-items: center; font-size: 14px; flex-wrap: wrap; }

.saot-header__controls {
  display: flex;
  align-items: flex-start;
  gap: 60px;
}
.saot-dropdown-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.saot-date-row {
  display: flex;
  align-items: center;
  gap: 8px;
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

/* ── Custom date inputs ────────────────────────────────────────────────── */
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
.saot-canvas { padding: 12px 16px 14px; display: flex; flex-direction: column; gap: 0; }
.saot-chart-row { display: flex; align-items: stretch; gap: 4px; }
.saot-y-axis { display: flex; flex-direction: column; align-items: center; width: 24px; flex-shrink: 0; }
.saot-y-arrowhead { width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-bottom: 8px solid #212121; flex-shrink: 0; }
.saot-y-line { flex: 1; width: 1.5px; background: #212121; }
.saot-y-text { font-size: 12px; font-weight: 500; color: #212121; writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; flex-shrink: 0; padding-bottom: 4px; }
.saot-chart-col { flex: 1; min-width: 0; }
.saot-x-axis { display: flex; align-items: center; gap: 6px; padding-left: 28px; padding-top: 4px; padding-bottom: 8px; }
.saot-x-text { font-size: 12px; font-weight: 500; color: #212121; flex-shrink: 0; }
.saot-x-line { flex: 1; height: 1.5px; background: #212121; }
.saot-x-arrowhead { width: 0; height: 0; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-left: 8px solid #212121; flex-shrink: 0; }
</style>
