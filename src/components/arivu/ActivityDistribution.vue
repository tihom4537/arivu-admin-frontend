<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { Doughnut } from 'vue-chartjs'
import '@/lib/charts'
import type { ChartData, ChartOptions } from 'chart.js'

const periodOptions = ['Apr 2026', 'Mar 2026', 'Feb 2026', 'Jan 2026', 'Dec 2025', 'Nov 2025']
const selectedPeriod = ref('Apr 2026')
const showDropdown = ref(false)

function onDocClick(e: MouseEvent) {
  if (!(e.target as HTMLElement).closest('.adist-period-chip')) showDropdown.value = false
}
onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick))

const AGE_PALETTE = [
  { label: 'Children (6–12)',      color: '#34B7F1' },
  { label: 'Teens (13–17)',        color: '#25D366' },
  { label: 'Young Adults (18–25)', color: '#075e54' },
  { label: 'Adults',               color: '#f59e0b' },
  { label: 'Women',                color: '#e11d48' },
  { label: 'Senior Citizens',      color: '#9ca3af' },
]

const PART_PALETTE = [
  { label: 'Less than 10', color: '#34B7F1' },
  { label: '10–20',        color: '#075e54' },
  { label: '20–30',        color: '#25D366' },
  { label: 'More than 30', color: '#f59e0b' },
]

const ACT_PALETTE = [
  { label: 'Reading & Writing',        color: '#075e54' },
  { label: 'Maths & Science',          color: '#34B7F1' },
  { label: 'Community Building',       color: '#25D366' },
  { label: 'Awareness Sessions',       color: '#f59e0b' },
  { label: 'Special Day Celebrations', color: '#e11d48' },
]

const PERIOD_DATA: Record<string, { age: number[]; parts: number[]; acts: number[] }> = {
  'Apr 2026': { age: [133, 95, 108, 68, 76, 38], parts: [199, 160, 97, 62],  acts: [155, 126, 102, 85, 50] },
  'Mar 2026': { age: [120, 85,  98, 61, 69, 34], parts: [179, 145, 88, 55],  acts: [140, 114,  92, 77, 44] },
  'Feb 2026': { age: [108, 76,  88, 55, 62, 30], parts: [162, 130, 79, 50],  acts: [126, 102,  83, 69, 40] },
  'Jan 2026': { age: [ 96, 68,  79, 49, 56, 27], parts: [145, 116, 71, 44],  acts: [113,  91,  74, 62, 36] },
  'Dec 2025': { age: [ 86, 61,  71, 44, 50, 24], parts: [130, 104, 64, 39],  acts: [101,  82,  66, 55, 32] },
  'Nov 2025': { age: [ 77, 55,  64, 39, 45, 22], parts: [117,  93, 57, 35],  acts: [ 91,  74,  60, 50, 29] },
}

const currentData = computed(() => PERIOD_DATA[selectedPeriod.value] ?? PERIOD_DATA['Apr 2026'])

function makeDoughnutData(
  palette: { label: string; color: string }[],
  values: number[]
): ChartData<'doughnut'> {
  return {
    labels: palette.map(p => p.label),
    datasets: [{
      data: values,
      backgroundColor: palette.map(p => p.color),
      borderWidth: 2,
      borderColor: 'white',
      hoverOffset: 6,
    }],
  }
}

const ageData   = computed(() => makeDoughnutData(AGE_PALETTE,  currentData.value.age))
const partsData = computed(() => makeDoughnutData(PART_PALETTE, currentData.value.parts))
const actData   = computed(() => makeDoughnutData(ACT_PALETTE,  currentData.value.acts))

const doughnutOptions: ChartOptions<'doughnut'> = {
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  cutout: '65%',
  plugins: {
    legend: { display: false },
    tooltip: {
      callbacks: {
        label: (ctx) => ` ${ctx.label}: ${ctx.parsed}`,
      },
    },
  },
}
</script>

<template>
  <div class="adist-card">

    <!-- Header -->
    <div class="adist-header">
      <span class="adist-title">Activity Distribution</span>
      <div class="adist-period-chip" @click.stop="showDropdown = !showDropdown">
        <span class="adist-period-chip__label">{{ selectedPeriod }}</span>
        <span class="material-icons adist-period-chip__icon">expand_more</span>
        <div v-if="showDropdown" class="adist-period-dropdown">
          <div
            v-for="opt in periodOptions"
            :key="opt"
            class="adist-period-dropdown__item"
            :class="{ 'adist-period-dropdown__item--active': opt === selectedPeriod }"
            @click.stop="selectedPeriod = opt; showDropdown = false"
          >{{ opt }}</div>
        </div>
      </div>
    </div>

    <!-- Three donuts -->
    <div class="adist-charts">

      <!-- Age Group -->
      <div class="adist-donut-block">
        <span class="adist-donut-heading">Age Group</span>
        <div class="adist-donut-wrap">
          <Doughnut :data="ageData" :options="doughnutOptions" />
        </div>
        <div class="adist-legend">
          <div v-for="(item, i) in AGE_PALETTE" :key="item.label" class="adist-legend-item">
            <span class="adist-legend-swatch" :style="{ background: item.color }"></span>
            <span class="adist-legend-label">{{ item.label }}</span>
            <span class="adist-legend-value">{{ currentData.age[i] }}</span>
          </div>
        </div>
      </div>

      <div class="adist-divider"></div>

      <!-- No. of Participants -->
      <div class="adist-donut-block">
        <span class="adist-donut-heading">No. of Participants</span>
        <div class="adist-donut-wrap">
          <Doughnut :data="partsData" :options="doughnutOptions" />
        </div>
        <div class="adist-legend">
          <div v-for="(item, i) in PART_PALETTE" :key="item.label" class="adist-legend-item">
            <span class="adist-legend-swatch" :style="{ background: item.color }"></span>
            <span class="adist-legend-label">{{ item.label }}</span>
            <span class="adist-legend-value">{{ currentData.parts[i] }}</span>
          </div>
        </div>
      </div>

      <div class="adist-divider"></div>

      <!-- Activity Type -->
      <div class="adist-donut-block">
        <span class="adist-donut-heading">Activity Type</span>
        <div class="adist-donut-wrap">
          <Doughnut :data="actData" :options="doughnutOptions" />
        </div>
        <div class="adist-legend">
          <div v-for="(item, i) in ACT_PALETTE" :key="item.label" class="adist-legend-item">
            <span class="adist-legend-swatch" :style="{ background: item.color }"></span>
            <span class="adist-legend-label">{{ item.label }}</span>
            <span class="adist-legend-value">{{ currentData.acts[i] }}</span>
          </div>
        </div>
      </div>

    </div>
  </div>
</template>

<style scoped>
.adist-card {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex; flex-direction: column; flex-shrink: 0;
}

/* Header */
.adist-header {
  border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 16px;
}
.adist-title { color: #212121; font-size: 14px; font-weight: 700; }

/* Period chip */
.adist-period-chip {
  position: relative;
  display: flex; align-items: center; gap: 4px;
  border: 1px solid #c6c6c6; border-radius: 8px; padding: 6px 8px 6px 12px;
  cursor: pointer; flex-shrink: 0; user-select: none;
}
.adist-period-chip:hover { background: #f9fafb; }
.adist-period-chip__label { color: #212121; font-size: 14px; }
.adist-period-chip__icon  { font-size: 18px; line-height: 1; color: #212121; }

.adist-period-dropdown {
  position: absolute; top: calc(100% + 4px); right: 0; z-index: 100;
  background: white; border: 1px solid #e5e7eb; border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.12); overflow: hidden; min-width: 148px;
}
.adist-period-dropdown__item {
  padding: 9px 16px; font-size: 14px; color: #212121; cursor: pointer;
}
.adist-period-dropdown__item:hover { background: #f9fafb; }
.adist-period-dropdown__item--active { color: #075e54; font-weight: 600; background: #f0faf8; }

/* Charts grid */
.adist-charts {
  display: flex; align-items: flex-start; padding: 20px 16px 24px; gap: 0;
}
.adist-divider { width: 1px; background: #e5e7eb; flex-shrink: 0; align-self: stretch; margin: 0 8px; }

.adist-donut-block {
  flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 16px;
}
.adist-donut-heading { color: #212121; font-size: 14px; font-weight: 600; text-align: center; }
.adist-donut-wrap { width: 180px; height: 180px; flex-shrink: 0; }

.adist-legend { display: flex; flex-direction: column; gap: 7px; width: 100%; max-width: 220px; }
.adist-legend-item  { display: flex; align-items: center; gap: 8px; }
.adist-legend-swatch { width: 10px; height: 10px; border-radius: 2px; flex-shrink: 0; }
.adist-legend-label { color: #757575; font-size: 12px; flex: 1; }
.adist-legend-value { color: #212121; font-size: 12px; font-weight: 600; flex-shrink: 0; }
</style>
