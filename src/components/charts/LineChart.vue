<script setup lang="ts">
import { computed } from 'vue'
import { Line } from 'vue-chartjs'
import '@/lib/charts'
import type { ChartData, ChartOptions, ChartDataset } from 'chart.js'

const Y_AXIS_WIDTH = 60
const MIN_PX_PER_POINT = 60

const props = withDefaults(defineProps<{
  labels: string[]
  datasets: ChartDataset<'line', number[]>[]
  height?: number
  options?: Partial<ChartOptions<'line'>>
}>(), {
  height: 240,
})

const chartData = computed<ChartData<'line'>>(() => ({
  labels: props.labels,
  datasets: props.datasets,
}))

const minInnerWidth = computed(() =>
  Math.max(400, props.labels.length * MIN_PX_PER_POINT + Y_AXIS_WIDTH)
)

const baseOptions = computed<ChartOptions<'line'>>(() => ({
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  plugins: {
    legend: { display: false },
    tooltip: { mode: 'index', intersect: false },
  },
  scales: {
    x: {
      grid: { color: 'rgba(229,231,235,0.3)' },
      ticks: { color: '#212121', font: { size: 11, family: 'Noto Sans, sans-serif' }, maxTicksLimit: 12 },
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

const mergedOptions = computed<ChartOptions<'line'>>(() => ({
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
  <div class="line-chart-scroll">
    <div
      class="line-chart-inner"
      :style="{ minWidth: `${minInnerWidth}px`, height: `${height}px` }"
    >
      <Line :data="chartData" :options="mergedOptions" />
    </div>
  </div>
</template>

<style scoped>
.line-chart-scroll {
  width: 100%;
  overflow-x: auto;
}
.line-chart-scroll::-webkit-scrollbar { height: 4px; }
.line-chart-scroll::-webkit-scrollbar-track { background: rgba(229,231,235,0.4); border-radius: 4px; }
.line-chart-scroll::-webkit-scrollbar-thumb { background: #c6c6c6; border-radius: 4px; }
.line-chart-scroll::-webkit-scrollbar-thumb:hover { background: #9ca3af; }

.line-chart-inner {
  position: relative;
}
</style>
