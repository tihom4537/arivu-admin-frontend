<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ChartDataset } from 'chart.js'
import BarChart from '@/components/charts/BarChart.vue'
import MoreDetailsLink from '@/components/arivu/MoreDetailsLink.vue'
import TimeRangeDropdown from '@/components/arivu/TimeRangeDropdown.vue'

type Period = 'this-week' | 'last-week' | '1-month' | '3-months' | 'custom'

const PERIOD_LABELS: Record<Period, string> = {
  'this-week': 'This week',
  'last-week': 'Last week',
  '1-month':   'This month',
  '3-months':  'Last 3 months',
  'custom':    'Custom',
}
const LABEL_TO_PERIOD = Object.fromEntries(
  Object.entries(PERIOD_LABELS).map(([k, v]) => [v, k as Period])
) as Record<string, Period>
const PERIOD_OPTIONS = Object.values(PERIOD_LABELS)

const BOUND_MIN = new Date(2026, 2, 25)
const frozenOptions = computed(() => {
  const today = new Date()
  const daysAgo = (d: number) => { const dt = new Date(today); dt.setDate(today.getDate() - d); return dt }
  return daysAgo(90) < BOUND_MIN ? [PERIOD_LABELS['3-months']] : []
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

// ── Labels & colours ──────────────────────────────────────────────────────
// X-axis: number of activities submitted (0 … 10+)
// Colour tier: 0–1 red | 2–5 amber | 6+ green

const X_LABELS = ['0','1','2','3','4','5','6','7','8','9','10+']

const BAR_BG: string[] = [
  'rgba(183,19,26,0.72)',   // 0  — Need Attention
  'rgba(183,19,26,0.72)',   // 1  — Need Attention
  'rgba(245,158,11,0.78)',  // 2  — Completing Tasks
  'rgba(245,158,11,0.78)',  // 3
  'rgba(245,158,11,0.78)',  // 4
  'rgba(245,158,11,0.78)',  // 5
  'rgba(22,163,74,0.72)',   // 6  — Well Performing
  'rgba(22,163,74,0.72)',   // 7
  'rgba(22,163,74,0.72)',   // 8
  'rgba(22,163,74,0.72)',   // 9
  'rgba(22,163,74,0.72)',   // 10+
]

// ── Mock data (librarian count per activity-count bucket) ─────────────────
const PERIOD_DATA: Record<Period, number[]> = {
  'this-week': [20, 25, 18, 12,  8,  4,  2,  1,  0,  0,  0],
  'last-week': [22, 23, 16, 13,  7,  5,  3,  1,  0,  0,  0],
  '1-month':   [ 8, 15, 12, 10,  8,  6,  9,  8,  6,  4,  4],
  '3-months':  [ 5,  8, 10, 11,  9,  8, 10,  9,  8,  7,  5],
  'custom':    [ 9, 14, 13, 11,  8,  7,  8,  8,  6,  4,  2],
}

const counts = computed(() => PERIOD_DATA[period.value] ?? PERIOD_DATA['1-month'])

const totalLibrarians    = computed(() => counts.value.reduce((a, b) => a + b, 0))
const needAttentionCount = computed(() => (counts.value[0] ?? 0) + (counts.value[1] ?? 0))
const needAttentionPct   = computed(() =>
  totalLibrarians.value > 0
    ? Math.round((needAttentionCount.value / totalLibrarians.value) * 100)
    : 0
)

// ── Chart dataset ─────────────────────────────────────────────────────────
const dataset = computed<ChartDataset<'bar', number[]>>(() => ({
  label: 'Librarians',
  data: counts.value,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  backgroundColor: BAR_BG as any,
  borderRadius: 3,
}))

// ── Period label ──────────────────────────────────────────────────────────
const periodLabel = computed(() => ({
  'this-week': 'This week',
  'last-week': 'Last week',
  '1-month':   'This month',
  '3-months':  'Last 3 months',
  'custom':    dateFrom.value && dateTo.value ? `${dateFrom.value} – ${dateTo.value}` : 'Custom range',
} as Record<Period, string>)[period.value])
</script>

<template>
  <div class="asc-card">

    <!-- ── Header ──────────────────────────────────────────────────────── -->
    <div class="asc-header">
      <div class="asc-header__row">
        <div class="asc-header__meta">
          <span class="asc-title">Activity Submission Consistency</span>
          <span class="asc-subtitle">No. of librarians by activities submitted · {{ periodLabel }}</span>
        </div>
        <div class="asc-dropdown-col">
          <TimeRangeDropdown v-model="selectedPeriodLabel" :options="PERIOD_OPTIONS" :show-custom="false" :frozen-options="frozenOptions" />
          <div v-if="period === 'custom'" class="asc-date-row">
            <input type="date" v-model="dateFrom" class="asc-date-input" :min="DATE_BOUND_MIN" :max="dateTo || DATE_BOUND_MAX" />
            <span class="asc-date-dash">—</span>
            <input type="date" v-model="dateTo"   class="asc-date-input" :min="dateFrom || DATE_BOUND_MIN" :max="DATE_BOUND_MAX" />
          </div>
        </div>
      </div>
    </div>

    <!-- ── Body: chart (75%) + attention card (25%) ──────────────────── -->
    <div class="asc-body">

      <!-- Chart column -->
      <div class="asc-chart-col">
        <div class="asc-chart-row">
          <div class="asc-y-axis">
            <div class="asc-y-arrowhead"></div>
            <div class="asc-y-line"></div>
            <span class="asc-y-text">No. of librarians</span>
          </div>
          <div class="asc-chart-inner">
            <BarChart
              :labels="X_LABELS"
              :datasets="[dataset]"
              :stacked="false"
              :height="210"
            />
          </div>
        </div>
        <div class="asc-x-axis">
          <span class="asc-x-text">No. of activities</span>
          <div class="asc-x-line"></div>
          <div class="asc-x-arrowhead"></div>
        </div>
        <!-- Colour legend -->
        <div class="asc-legend">
          <div class="asc-legend-item">
            <span class="asc-legend-swatch" style="background:rgba(183,19,26,0.72)"></span>
            <span class="asc-legend-label">0–1 activities · Need Attention</span>
          </div>
          <div class="asc-legend-item">
            <span class="asc-legend-swatch" style="background:rgba(245,158,11,0.78)"></span>
            <span class="asc-legend-label">2–5 activities · Completing Tasks</span>
          </div>
          <div class="asc-legend-item">
            <span class="asc-legend-swatch" style="background:rgba(22,163,74,0.72)"></span>
            <span class="asc-legend-label">6+ activities · Well Performing</span>
          </div>
        </div>
      </div>

      <!-- Need Attention card -->
      <div class="asc-attention-card">
        <div class="asc-ac__header">
          <span class="asc-ac__dot"></span>
          <span class="asc-ac__title">Need Attention</span>
        </div>
        <div class="asc-ac__body">
          <span class="asc-ac__count">{{ needAttentionCount }}</span>
          <span class="asc-ac__of">of {{ totalLibrarians }} librarians</span>
          <div class="asc-ac__pct-row">
            <span class="asc-ac__pct">{{ needAttentionPct }}%</span>
            <span class="asc-ac__pct-label">of total</span>
          </div>
          <span class="asc-ac__desc">submitted 0–1 activities this period</span>
        </div>
        <div class="asc-ac__footer">
          <MoreDetailsLink to="/arivu/nudges" label="Send Nudges" />
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
.asc-card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

/* ── Header ──────────────────────────────────────────────────────────── */
.asc-header {
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px 16px;
}
.asc-header__row {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 80px;
}
.asc-header__meta { display: flex; flex-direction: column; gap: 3px; }
.asc-dropdown-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}
.asc-title    { color: #212121; font-size: 17px; font-weight: 700; }
.asc-subtitle { color: #757575; font-size: 14px; }

/* Period dropdown */
.asc-period-wrap {
  position: relative;
  display: flex;
  align-items: center;
  border: 1px solid #c6c6c6;
  border-radius: 8px;
  padding: 0 8px 0 10px;
  flex-shrink: 0;
}
.asc-period-select {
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
.asc-period-caret {
  position: absolute;
  right: 4px;
  top: 50%;
  transform: translateY(-50%);
  width: 16px;
  height: 16px;
  color: #212121;
  pointer-events: none;
}

/* Date row */
.asc-date-row { display: flex; align-items: center; gap: 8px; }
.asc-date-input {
  border: 1px solid #c6c6c6;
  border-radius: 8px;
  padding: 5px 10px;
  font-size: 14px;
  color: #212121;
  font-family: inherit;
  outline: none;
  cursor: pointer;
}
.asc-date-input:focus { border-color: #075e54; }
.asc-date-dash { color: #9ca3af; font-size: 14px; }

/* ── Body ─────────────────────────────────────────────────────────────── */
.asc-body {
  display: flex;
  gap: 0;
  padding: 16px;
  align-items: flex-start;
}

/* Chart column (75%) */
.asc-chart-col {
  flex: 3;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-right: 16px;
  border-right: 1px solid #e5e7eb;
}
.asc-chart-row { display: flex; align-items: stretch; gap: 4px; }
.asc-y-axis { display: flex; flex-direction: column; align-items: center; width: 24px; flex-shrink: 0; }
.asc-y-arrowhead { width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-bottom: 8px solid #212121; flex-shrink: 0; }
.asc-y-line { flex: 1; width: 1.5px; background: #212121; }
.asc-y-text { font-size: 12px; font-weight: 500; color: #212121; writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; flex-shrink: 0; padding-bottom: 4px; }
.asc-chart-inner { flex: 1; min-width: 0; }
.asc-x-axis { display: flex; align-items: center; gap: 6px; padding-left: 28px; padding-top: 4px; }
.asc-x-text { font-size: 12px; font-weight: 500; color: #212121; flex-shrink: 0; }
.asc-x-line { flex: 1; height: 1.5px; background: #212121; }
.asc-x-arrowhead { width: 0; height: 0; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-left: 8px solid #212121; flex-shrink: 0; }

/* Legend */
.asc-legend { display: flex; flex-wrap: wrap; gap: 6px 16px; padding-left: 4px; }
.asc-legend-item  { display: flex; align-items: center; gap: 5px; }
.asc-legend-swatch {
  width: 10px; height: 10px;
  border-radius: 2px;
  flex-shrink: 0;
}
.asc-legend-label { color: #757575; font-size: 12px; white-space: nowrap; }

/* ── Need Attention card (25%) ────────────────────────────────────────── */
.asc-attention-card {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 0;
  padding-left: 20px;
}

.asc-ac__header {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 16px;
}
.asc-ac__dot {
  width: 8px; height: 8px;
  border-radius: 50%;
  background: #b7131a;
  flex-shrink: 0;
}
.asc-ac__title { color: #212121; font-size: 14px; font-weight: 700; }

.asc-ac__body {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}
.asc-ac__count {
  color: #b7131a;
  font-size: 48px;
  font-weight: 700;
  line-height: 1;
}
.asc-ac__of {
  color: #757575;
  font-size: 14px;
}
.asc-ac__pct-row {
  display: flex;
  align-items: baseline;
  gap: 5px;
  margin-top: 8px;
}
.asc-ac__pct {
  color: #212121;
  font-size: 28px;
  font-weight: 700;
  line-height: 1;
}
.asc-ac__pct-label { color: #757575; font-size: 14px; }
.asc-ac__desc {
  color: #9ca3af;
  font-size: 12px;
  margin-top: 2px;
  margin-bottom: 20px;
}

.asc-ac__footer {
  padding-top: 12px;
  border-top: 1px solid #e5e7eb;
}
</style>
