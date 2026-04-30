<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import TrendIndicator from './TrendIndicator.vue'
import MoreDetailsLink from './MoreDetailsLink.vue'

withDefaults(defineProps<{
  label: string
  value?: string
  subtitle?: string
  trend?: number | string
  trendLabel?: string
  trendDirection?: 'up' | 'down'
  icon: string
  iconBg?: string
  iconColor?: string
  labelClass?: string
  detailsRoute?: RouteLocationRaw
  comingSoon?: boolean
}>(), {
  trendLabel: 'vs last month',
  trendDirection: 'up',
  iconBg: 'bg-[#e8f5f2]',
  iconColor: 'text-[#075e54]',
  comingSoon: false,
})
</script>

<template>
  <div class="bg-white rounded-[10px] shadow-[0px_2px_6px_0px_rgba(0,0,0,0.08)] p-5 flex flex-col gap-2.5">
    <!-- Top row: icon + more details / coming soon badge -->
    <div class="flex items-center justify-between">
      <div
        class="w-9 h-9 rounded-[8px] flex items-center justify-center shrink-0"
        :class="iconBg"
      >
        <span class="material-icons" style="font-size:20px;line-height:1;" :class="iconColor">{{ icon }}</span>
      </div>
      <span
        v-if="comingSoon"
        class="text-[12px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full bg-gray-100 text-gray-400"
      >
        Coming Soon
      </span>
      <MoreDetailsLink v-else-if="detailsRoute" :to="detailsRoute" />
    </div>

    <!-- Primary value + label -->
    <div class="flex items-center gap-2.5">
      <span class="text-[38px] font-semibold text-[#212121] leading-none whitespace-nowrap">
        {{ value ?? '—' }}
      </span>
      <span
        class="text-[22px] font-medium text-[#757575] leading-snug flex-1 min-w-0"
        :class="labelClass"
      >
        {{ label }}
      </span>
    </div>

    <!-- Subtitle -->
    <p class="text-[16px] text-[#757575]">{{ subtitle ?? 'coming soon' }}</p>

    <!-- Trend -->
    <TrendIndicator
      v-if="trend != null && !comingSoon"
      :percentage="trend"
      :label="trendLabel"
      :direction="trendDirection"
    />
  </div>
</template>
