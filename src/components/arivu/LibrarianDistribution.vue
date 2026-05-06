<script setup lang="ts">
import { ref, computed } from 'vue'
import type { ChartDataset, ChartOptions, Plugin } from 'chart.js'
import { Scatter } from 'vue-chartjs'
import BarChart from '@/components/charts/BarChart.vue'
import TimeRangeDropdown from '@/components/arivu/TimeRangeDropdown.vue'
import '@/lib/charts'

type Toggle = 'breadth' | 'frequency' | 'both'
const activeToggle = ref<Toggle>('both')

// ── Month picker ───────────────────────────────────────────────────────────
const SHORT_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const BOUND_START_YEAR = 2026
const BOUND_START_MONTH = 3 // April (0-indexed)

const MONTH_OPTIONS = computed<string[]>(() => {
  const today = new Date()
  const opts: string[] = []
  let y = today.getFullYear()
  let m = today.getMonth()
  while (y > BOUND_START_YEAR || (y === BOUND_START_YEAR && m >= BOUND_START_MONTH)) {
    opts.push(`${SHORT_MONTHS[m]} ${y}`)
    if (m === 0) { m = 11; y-- } else m--
  }
  return opts
})

const selectedMonth = ref(MONTH_OPTIONS.value[0] ?? 'Apr 2026')

// ── Threshold state (scatter) ──────────────────────────────────────────────
const xThreshold = ref(4)   // avg sessions/week
const yThreshold = ref(4)   // feature breadth (1–7)
let draggingLine: 'x' | 'y' | null = null

const scatterRef   = ref<any>(null)
const scatWrapRef  = ref<HTMLElement | null>(null)

// ── Feature Breadth ────────────────────────────────────────────────────────
// x = no. of features used (1–7), y = no. of librarians

const BREADTH_LABELS = ['1', '2', '3', '4', '5', '6', '7']
const BREADTH_COUNTS = [8, 17, 22, 18, 13, 8, 4]  // 90 total

const breadthDatasets = computed<ChartDataset<'bar', number[]>[]>(() => [{
  label: 'Librarians',
  data: BREADTH_COUNTS,
  backgroundColor: '#075e54',
  hoverBackgroundColor: '#054d45',
  borderRadius: 4,
}])

// ── Usage Frequency ────────────────────────────────────────────────────────
// horizontal bar — y = freq bucket, x = no. of librarians

const FREQ_LABELS = ['1–2 / week', '3–5 / week', '6–10 / week', '11–15 / week', '15+ / week']
const FREQ_COUNTS = [23, 34, 21, 8, 4]  // 90 total

const freqDatasets = computed<ChartDataset<'bar', number[]>[]>(() => [{
  label: 'Librarians',
  data: FREQ_COUNTS,
  backgroundColor: '#075e54',
  hoverBackgroundColor: '#054d45',
  borderRadius: 4,
}])

const freqOptions = computed<Partial<ChartOptions<'bar'>>>(() => ({
  scales: {
    x: {
      grid: { display: false },
      ticks: { color: '#212121', font: { size: 11, family: 'Noto Sans, sans-serif' } },
      border: { display: false },
    },
    y: {
      min: 0,
      grid: { color: 'rgba(229,231,235,0.6)' },
      ticks: { color: '#212121', font: { size: 11, family: 'Noto Sans, sans-serif' } },
      border: { display: false },
    },
  },
}))

// ── Scatter data — 90 librarians ───────────────────────────────────────────
// x = avg sessions/week, y = feature breadth (1–7)

const LIBRARIAN_NAMES = [
  // Power Users (12)
  'Meenakshi Babu', 'Rajesh Kumar', 'Vijayalakshmi S.', 'Manjunath N.',
  'Gayathri Rao', 'Srinivas Naik', 'Kavitha Devi', 'Kavitha R.',
  'Suma M.', 'Priya Ramesh', 'Rekha N.', 'Venkatesh Babu',
  // Curious but infrequent (13)
  'Basavaraju K.', 'Latha Kumar', 'Vasantha Rani', 'Pushpa Devi',
  'Hanumesh M.', 'Mahesh H.', 'Nirmala S.', 'Savitha V.',
  'Suresh Patil', 'Ganesh N.', 'Manjula J.', 'Lokesh D.',
  'Sarala Rao',
  // Habitual but narrow (20)
  'Vidya K.', 'Praveen G.', 'Harish B.', 'Kamala M.',
  'Deepa Hegde', 'Nagesh G.', 'Ramesh M.', 'Usha Lakshmi',
  'Girish S.', 'Pushpalatha', 'Ashwini L.', 'Mohan Das',
  'Bhavana R.', 'Santosh S.', 'Manjula D.', 'Raghu B.',
  'Swathi G.', 'Kavya P.', 'Divya P.', 'Hemavathi A.',
  // Needs attention (15)
  'Nagaraj K.', 'Prabha C.', 'Anand B.', 'Mahadevan B.',
  'Shruthi U.', 'Thippeswamy N.', 'Vinayaka N.', 'Gururaj K.',
  'Rohini D.', 'Jayamma S.', 'Krishna Babu', 'Sowmya C.',
  'Parvathi K.', 'Dinesh N.', 'Lalitha Rani',
  // Middle ground (30)
  'Basamma M.', 'Rangaswamy S.', 'Anitha N.', 'Ravi S.',
  'Geetha M.', 'Usha K.', 'Shobha K.', 'Muniraju K.',
  'Roopa H.', 'Channappa', 'Vimala L.', 'Siddappa B.',
  'Nalini M.', 'Thimmappa S.', 'Komala N.', 'Govinda L.',
  'Radha G.', 'Basavanna N.', 'Mahadevi L.', 'Sunitha L.',
  'Kempamma S.', 'Honnamma N.', 'Malathi S.', 'Lalitha G.',
  'Puttamma B.', 'Mariyamma G.', 'Gangamma S.', 'Bhagamma S.',
  'Kamakshi L.', 'Devamma S.',
]

type ScatterPoint = { x: number; y: number; name: string }

const SCATTER_RAW: { x: number; y: number }[] = [
  // Power Users: high breadth (5–7), high freq (7–13) — 12
  { x: 11.2, y: 7 }, { x: 10.8, y: 7 }, { x: 12.1, y: 6 }, { x:  9.5, y: 7 },
  { x: 10.2, y: 6 }, { x: 11.8, y: 6 }, { x:  8.9, y: 7 }, { x:  9.8, y: 5 },
  { x: 10.5, y: 6 }, { x:  8.4, y: 7 }, { x:  9.2, y: 6 }, { x:  8.7, y: 5 },
  // Curious but infrequent: high breadth (4–7), low freq (1–3.5) — 13
  { x: 1.2, y: 7 }, { x: 2.1, y: 6 }, { x: 1.8, y: 5 }, { x: 2.8, y: 6 },
  { x: 1.5, y: 5 }, { x: 3.2, y: 6 }, { x: 2.4, y: 7 }, { x: 1.9, y: 4 },
  { x: 3.0, y: 5 }, { x: 2.2, y: 6 }, { x: 1.7, y: 4 }, { x: 2.6, y: 5 },
  { x: 3.1, y: 4 },
  // Habitual but narrow: low breadth (1–3), high freq (5–10) — 20
  { x: 6.2, y: 2 }, { x: 7.8, y: 1 }, { x: 5.5, y: 2 }, { x: 8.4, y: 2 },
  { x: 6.9, y: 1 }, { x: 7.2, y: 3 }, { x: 5.8, y: 2 }, { x: 8.1, y: 1 },
  { x: 6.5, y: 3 }, { x: 7.4, y: 2 }, { x: 5.2, y: 1 }, { x: 8.6, y: 3 },
  { x: 6.8, y: 1 }, { x: 7.6, y: 2 }, { x: 5.9, y: 3 }, { x: 8.2, y: 2 },
  { x: 6.3, y: 1 }, { x: 7.1, y: 2 }, { x: 5.6, y: 3 }, { x: 8.9, y: 1 },
  // Needs attention: low breadth (1–2), low freq (0.5–3) — 15
  { x: 0.8, y: 1 }, { x: 1.4, y: 2 }, { x: 0.6, y: 1 }, { x: 1.9, y: 1 },
  { x: 1.1, y: 2 }, { x: 2.1, y: 1 }, { x: 0.9, y: 2 }, { x: 1.6, y: 1 },
  { x: 0.7, y: 2 }, { x: 1.3, y: 1 }, { x: 2.3, y: 2 }, { x: 0.5, y: 1 },
  { x: 1.8, y: 2 }, { x: 2.4, y: 1 }, { x: 1.0, y: 1 },
  // Middle ground / Active: breadth 3–5, freq 3–6 — 30
  { x: 4.2, y: 4 }, { x: 3.8, y: 3 }, { x: 5.1, y: 5 }, { x: 4.6, y: 4 },
  { x: 3.5, y: 4 }, { x: 5.4, y: 3 }, { x: 4.8, y: 5 }, { x: 3.2, y: 3 },
  { x: 5.2, y: 4 }, { x: 4.4, y: 3 }, { x: 3.9, y: 5 }, { x: 5.6, y: 4 },
  { x: 4.1, y: 4 }, { x: 3.6, y: 3 }, { x: 5.8, y: 5 }, { x: 4.9, y: 4 },
  { x: 3.3, y: 4 }, { x: 5.3, y: 3 }, { x: 4.7, y: 5 }, { x: 3.7, y: 4 },
  { x: 5.0, y: 4 }, { x: 4.3, y: 3 }, { x: 3.4, y: 5 }, { x: 5.5, y: 3 },
  { x: 4.5, y: 4 }, { x: 3.1, y: 3 }, { x: 5.7, y: 4 }, { x: 4.0, y: 5 },
  { x: 3.8, y: 4 }, { x: 5.9, y: 3 },
]

const SCATTER_DATA: ScatterPoint[] = SCATTER_RAW.map((pt, i) => ({ ...pt, name: LIBRARIAN_NAMES[i] }))

// Dot colors reactive to thresholds
const scatterColors = computed(() =>
  SCATTER_DATA.map(pt => {
    const hf = pt.x >= xThreshold.value
    const hb = pt.y >= yThreshold.value
    if (hb && hf)  return 'rgba(  7, 94, 84, 0.75)'  // Power User – teal
    if (hb && !hf) return 'rgba(245,158, 11, 0.75)'   // Curious – amber
    if (!hb && hf) return 'rgba( 52,183,241, 0.75)'   // Habitual narrow – blue
    return             'rgba(183, 19, 26, 0.75)'       // Needs attention – red
  })
)

const scatterChartData = computed(() => ({
  datasets: [{
    data: SCATTER_DATA,
    backgroundColor: scatterColors.value,
    pointRadius: 5,
    pointHoverRadius: 7,
    pointBorderWidth: 0,
  }],
}))

// ── Custom plugin: quadrant fills + threshold lines + labels ───────────────
const thresholdPlugin: Plugin = {
  id: 'arivu-threshold',

  beforeDatasetsDraw(chart) {
    const { ctx, chartArea, scales } = chart
    if (!chartArea) return
    const { left, right, top, bottom } = chartArea
    const xPx = scales.x.getPixelForValue(xThreshold.value)
    const yPx = scales.y.getPixelForValue(yThreshold.value)
    ctx.save()
    const fills: [number, number, number, number, string][] = [
      [left, xPx,   top, yPx,    'rgba(245,158, 11,0.05)'],  // curious – top-left
      [xPx,  right, top, yPx,    'rgba(  7, 94, 84,0.06)'],  // power user – top-right
      [left, xPx,   yPx, bottom, 'rgba(183, 19, 26,0.05)'],  // needs attn – bottom-left
      [xPx,  right, yPx, bottom, 'rgba( 52,183,241,0.05)'],  // habitual – bottom-right
    ]
    fills.forEach(([x1, x2, y1, y2, color]) => {
      ctx.fillStyle = color
      ctx.fillRect(x1, y1, x2 - x1, y2 - y1)
    })
    ctx.restore()
  },

  afterDraw(chart) {
    const { ctx, chartArea, scales } = chart
    if (!chartArea) return
    const { left, right, top, bottom } = chartArea
    const xPx = scales.x.getPixelForValue(xThreshold.value)
    const yPx = scales.y.getPixelForValue(yThreshold.value)

    ctx.save()

    // Threshold lines — grey dotted
    ctx.strokeStyle = '#9ca3af'
    ctx.lineWidth = 1.5
    ctx.setLineDash([4, 4])

    ctx.beginPath()
    ctx.moveTo(xPx, top)
    ctx.lineTo(xPx, bottom)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(left, yPx)
    ctx.lineTo(right, yPx)
    ctx.stroke()

    ctx.setLineDash([])

    // Quadrant labels
    ctx.font = '600 11px Noto Sans, sans-serif'
    const PAD = 10
    const qLabels: [number, number, CanvasTextAlign, CanvasTextBaseline, string, string][] = [
      [xPx - PAD, top + PAD,    'right', 'top',    'rgba(160,100,  0,0.85)', 'Curious, infrequent'],
      [xPx + PAD, top + PAD,    'left',  'top',    'rgba(  4, 72, 62,0.9)',  'Power User'],
      [xPx - PAD, bottom - PAD, 'right', 'bottom', 'rgba(145, 14, 20,0.85)', 'Needs attention'],
      [xPx + PAD, bottom - PAD, 'left',  'bottom', 'rgba( 18,130,180,0.85)', 'Habitual, narrow'],
    ]
    qLabels.forEach(([x, y, align, baseline, color, text]) => {
      ctx.textAlign   = align    as CanvasTextAlign
      ctx.textBaseline = baseline as CanvasTextBaseline
      ctx.fillStyle   = color
      ctx.fillText(text, x, y)
    })

    ctx.restore()
  },
}

// ── Scatter chart options ──────────────────────────────────────────────────
const scatterOptions = computed<ChartOptions<'scatter'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label(ctx) {
          const pt = ctx.raw as ScatterPoint
          return [pt.name, `${pt.x.toFixed(1)} sessions/wk · breadth: ${pt.y}`]
        },
      },
    },
  },
  scales: {
    x: {
      type: 'linear',
      min: 0,
      max: 14,
      grid: { color: 'rgba(229,231,235,0.5)' },
      ticks: { color: '#212121', font: { size: 11, family: 'Noto Sans, sans-serif' }, stepSize: 2 },
      border: { display: false },
    },
    y: {
      type: 'linear',
      min: 0,
      max: 8,
      grid: { color: 'rgba(229,231,235,0.5)' },
      ticks: {
        color: '#212121',
        font: { size: 11, family: 'Noto Sans, sans-serif' },
        stepSize: 1,
        callback: (v: string | number) =>
          Number.isInteger(Number(v)) && Number(v) > 0 ? String(v) : '',
      },
      border: { display: false },
    },
  },
}))

// ── Drag interaction ───────────────────────────────────────────────────────

function getChart() {
  return (scatterRef.value as any)?.chart ?? null
}

function onMouseDown(e: MouseEvent) {
  const chart = getChart()
  if (!chart) return
  const rect = chart.canvas.getBoundingClientRect()
  const x    = e.clientX - rect.left
  const y    = e.clientY - rect.top
  const xPx  = chart.scales.x.getPixelForValue(xThreshold.value)
  const yPx  = chart.scales.y.getPixelForValue(yThreshold.value)
  if      (Math.abs(x - xPx) < 14) draggingLine = 'x'
  else if (Math.abs(y - yPx) < 14) draggingLine = 'y'
}

function onMouseMove(e: MouseEvent) {
  const chart = getChart()
  if (!chart) return
  const rect = chart.canvas.getBoundingClientRect()
  const x    = e.clientX - rect.left
  const y    = e.clientY - rect.top

  // Cursor feedback
  if (!draggingLine && scatWrapRef.value) {
    const xPx = chart.scales.x.getPixelForValue(xThreshold.value)
    const yPx = chart.scales.y.getPixelForValue(yThreshold.value)
    if      (Math.abs(x - xPx) < 14) scatWrapRef.value.style.cursor = 'ew-resize'
    else if (Math.abs(y - yPx) < 14) scatWrapRef.value.style.cursor = 'ns-resize'
    else                               scatWrapRef.value.style.cursor = 'default'
  }

  if (!draggingLine) return

  if (draggingLine === 'x') {
    const val = chart.scales.x.getValueForPixel(x) ?? xThreshold.value
    xThreshold.value = Math.max(0.5, Math.min(13.5, val))
  } else {
    const val = chart.scales.y.getValueForPixel(y) ?? yThreshold.value
    yThreshold.value = Math.max(1, Math.min(7, val))
  }
}

function onMouseUp() {
  draggingLine = null
  if (scatWrapRef.value) scatWrapRef.value.style.cursor = 'default'
}
</script>

<template>
  <div class="ld-card">

    <!-- ── Header ─────────────────────────────────────────────────────── -->
    <div class="ld-header">
      <span class="ld-title">Librarian Distribution: Feature Breadth &amp; Usage</span>
      <div class="ld-toggle">
        <button
          v-for="opt in ([
            { key: 'breadth',   label: 'Feature Breadth'   },
            { key: 'frequency', label: 'Usage Frequency'   },
            { key: 'both',      label: 'Both'              },
          ] as const)"
          :key="opt.key"
          class="ld-toggle__btn"
          :class="{ 'ld-toggle__btn--active': activeToggle === opt.key }"
          @click="activeToggle = opt.key"
        >{{ opt.label }}</button>
      </div>
      <TimeRangeDropdown v-model="selectedMonth" :options="MONTH_OPTIONS" :show-custom="false" />
    </div>

    <!-- ── Feature Breadth ────────────────────────────────────────────── -->
    <template v-if="activeToggle === 'breadth'">
      <div class="ld-canvas">
        <div class="ld-chart-row">
          <div class="ld-y-axis">
            <div class="ld-y-arrowhead"></div>
            <div class="ld-y-line"></div>
            <span class="ld-y-text">No. of Librarians</span>
          </div>
          <div class="ld-chart-col">
            <BarChart :labels="BREADTH_LABELS" :datasets="breadthDatasets" :height="260" />
          </div>
        </div>
        <div class="ld-x-axis">
          <span class="ld-x-text">Features Used (count)</span>
          <div class="ld-x-line"></div>
          <div class="ld-x-arrowhead"></div>
        </div>
      </div>
    </template>

    <!-- ── Usage Frequency ────────────────────────────────────────────── -->
    <template v-else-if="activeToggle === 'frequency'">
      <div class="ld-canvas">
        <div class="ld-chart-row">
          <div class="ld-y-axis">
            <div class="ld-y-arrowhead"></div>
            <div class="ld-y-line"></div>
            <span class="ld-y-text">No. of Librarians</span>
          </div>
          <div class="ld-chart-col">
            <BarChart
              :labels="FREQ_LABELS"
              :datasets="freqDatasets"
              :options="freqOptions"
              :height="220"
            />
          </div>
        </div>
        <div class="ld-x-axis">
          <span class="ld-x-text">Session Frequency</span>
          <div class="ld-x-line"></div>
          <div class="ld-x-arrowhead"></div>
        </div>
      </div>
    </template>

    <!-- ── Both (scatter) ─────────────────────────────────────────────── -->
    <template v-else>
      <div class="ld-canvas">
        <div class="ld-chart-row">
          <div class="ld-y-axis">
            <div class="ld-y-arrowhead"></div>
            <div class="ld-y-line"></div>
            <span class="ld-y-text">Feature Breadth (1–7)</span>
          </div>
          <div class="ld-chart-col">
            <!-- Scatter wrapper catches mouse events -->
            <div
              ref="scatWrapRef"
              class="ld-scat-wrap"
              @mousedown="onMouseDown"
              @mousemove="onMouseMove"
              @mouseup="onMouseUp"
              @mouseleave="onMouseUp"
            >
              <Scatter
                ref="scatterRef"
                :data="scatterChartData"
                :options="scatterOptions"
                :plugins="([thresholdPlugin] as any)"
              />
            </div>
          </div>
        </div>
        <div class="ld-x-axis">
          <span class="ld-x-text">Avg. Sessions / Week</span>
          <div class="ld-x-line"></div>
          <div class="ld-x-arrowhead"></div>
        </div>
      </div>

      <!-- Drag hint -->
      <div class="ld-drag-hint">
        <span class="material-icons ld-drag-hint__icon">open_with</span>
        Drag the dotted threshold lines to adjust quadrant boundaries
      </div>

      <!-- Quadrant legend -->
      <div class="ld-legend">
        <div class="ld-legend__item">
          <span class="ld-legend__dot" style="background:rgba(4,72,62,0.85)"></span>
          <span class="ld-legend__label">Power User</span>
        </div>
        <div class="ld-legend__item">
          <span class="ld-legend__dot" style="background:rgba(160,100,0,0.85)"></span>
          <span class="ld-legend__label">Curious, infrequent</span>
        </div>
        <div class="ld-legend__item">
          <span class="ld-legend__dot" style="background:rgba(18,130,180,0.85)"></span>
          <span class="ld-legend__label">Habitual, narrow</span>
        </div>
        <div class="ld-legend__item">
          <span class="ld-legend__dot" style="background:rgba(145,14,20,0.85)"></span>
          <span class="ld-legend__label">Needs attention</span>
        </div>
      </div>

    </template>

  </div>
</template>

<style scoped>
.ld-card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}

/* ── Header ──────────────────────────────────────────────────────────── */
.ld-header {
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 80px;
  padding: 12px 16px;
}
.ld-title { color: #212121; font-size: 17px; font-weight: 700; white-space: nowrap; flex-shrink: 0; }

/* ── Toggle ──────────────────────────────────────────────────────────── */
.ld-toggle {
  display: flex;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  flex-shrink: 0;
}
.ld-toggle__btn {
  padding: 5px 16px;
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
.ld-toggle__btn:last-child { border-right: none; }
.ld-toggle__btn--active { background: #075e54; color: white; }
.ld-toggle__btn:not(.ld-toggle__btn--active):hover { background: #f0faf8; }

/* ── Canvas area ─────────────────────────────────────────────────────── */
.ld-canvas { padding: 12px 16px 0; display: flex; flex-direction: column; gap: 0; }
.ld-chart-row { display: flex; align-items: stretch; gap: 4px; }
.ld-y-axis { display: flex; flex-direction: column; align-items: center; width: 24px; flex-shrink: 0; }
.ld-y-arrowhead { width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-bottom: 8px solid #212121; flex-shrink: 0; }
.ld-y-line { flex: 1; width: 1.5px; background: #212121; }
.ld-y-text { font-size: 12px; font-weight: 500; color: #212121; writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; flex-shrink: 0; padding-bottom: 4px; }
.ld-chart-col { flex: 1; min-width: 0; }
.ld-x-axis { display: flex; align-items: center; gap: 6px; padding-left: 28px; padding-top: 4px; padding-bottom: 8px; }
.ld-x-text { font-size: 12px; font-weight: 500; color: #212121; flex-shrink: 0; }
.ld-x-line { flex: 1; height: 1.5px; background: #212121; }
.ld-x-arrowhead { width: 0; height: 0; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-left: 8px solid #212121; flex-shrink: 0; }

/* Scatter wrapper */
.ld-scat-wrap {
  position: relative;
  height: 300px;
  user-select: none;
}

/* ── Drag hint ───────────────────────────────────────────────────────── */
.ld-drag-hint {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 16px 0;
  color: #9ca3af;
  font-size: 14px;
}
.ld-drag-hint__icon { font-size: 14px; line-height: 1; }

/* ── Legend ──────────────────────────────────────────────────────────── */
.ld-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 20px;
  padding: 8px 16px 16px;
}
.ld-legend__item { display: flex; align-items: center; gap: 6px; }
.ld-legend__dot {
  width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0;
}
.ld-legend__label { font-size: 14px; color: #757575; }

</style>
