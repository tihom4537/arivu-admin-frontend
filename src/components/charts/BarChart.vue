<script setup lang="ts">
import { computed } from 'vue'
import { Bar } from 'vue-chartjs'
import '@/lib/charts'
import type { ChartData, ChartOptions, ChartDataset } from 'chart.js'

const BAR_THICKNESS = 24
const Y_AXIS_WIDTH = 60
const MIN_PX_PER_BAR = 48

const props = withDefaults(defineProps<{
  labels: string[]
  datasets: ChartDataset<'bar', number[]>[]
  height?: number
  stacked?: boolean
  options?: Partial<ChartOptions<'bar'>>
  plugins?: any[]
}>(), {
  height: 240,
  stacked: false,
})

const chartData = computed<ChartData<'bar'>>(() => ({
  labels: props.labels,
  datasets: props.datasets.map(ds => ({ ...ds, barThickness: BAR_THICKNESS })),
}))

const minInnerWidth = computed(() =>
  Math.max(400, props.labels.length * MIN_PX_PER_BAR + Y_AXIS_WIDTH)
)

const baseOptions = computed<ChartOptions<'bar'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  plugins: {
    legend: { display: false },
    tooltip: { mode: 'index', intersect: false },
  },
  scales: {
    x: {
      stacked: props.stacked,
      grid: { display: false },
      ticks: { color: '#212121', font: { size: 11, family: 'Noto Sans, sans-serif' } },
      border: { display: false },
    },
    y: {
      stacked: props.stacked,
      grid: { color: 'rgba(229,231,235,0.6)' },
      ticks: { color: '#212121', font: { size: 11, family: 'Noto Sans, sans-serif' } },
      border: { display: false },
    },
  },
}))

const mergedOptions = computed<ChartOptions<'bar'>>(() => ({
  ...baseOptions.value,
  ...props.options,
  plugins: {
    ...baseOptions.value.plugins,
    ...(props.options?.plugins ?? {}),
  },
  scales: {
    ...baseOptions.value.scales,
    ...(props.options?.scales ?? {}),
  },
}))
</script>

<template>
  <div class="bar-chart-scroll">
    <div
      class="bar-chart-inner"
      :style="{ minWidth: `${minInnerWidth}px`, height: `${height}px` }"
    >
      <Bar :data="chartData" :options="mergedOptions" :plugins="props.plugins ?? []" />
    </div>
  </div>
</template>

<style scoped>
.bar-chart-scroll {
  width: 100%;
  overflow-x: auto;
}
.bar-chart-scroll::-webkit-scrollbar { height: 4px; }
.bar-chart-scroll::-webkit-scrollbar-track { background: rgba(229,231,235,0.4); border-radius: 4px; }
.bar-chart-scroll::-webkit-scrollbar-thumb { background: #c6c6c6; border-radius: 4px; }
.bar-chart-scroll::-webkit-scrollbar-thumb:hover { background: #9ca3af; }

.bar-chart-inner {
  position: relative;
}
</style>
