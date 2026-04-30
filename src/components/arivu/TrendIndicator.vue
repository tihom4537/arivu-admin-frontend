<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  percentage: number | string
  label?: string
  direction?: 'up' | 'down'
}>(), {
  label: 'vs last month',
  direction: 'up',
})

const displayValue = computed(() =>
  typeof props.percentage === 'number'
    ? `${props.direction === 'up' ? '+' : '-'}${Math.abs(props.percentage as number)}%`
    : props.percentage
)
</script>

<template>
  <div class="flex items-center gap-1">
    <span
      class="material-icons shrink-0"
      style="font-size:14px;line-height:1;"
      :class="direction === 'down' ? 'text-red-500' : 'text-green-600'"
    >{{ direction === 'down' ? 'arrow_downward' : 'arrow_upward' }}</span>
    <span
      class="text-[14px] font-medium whitespace-nowrap"
      :class="direction === 'down' ? 'text-red-500' : 'text-green-600'"
    >
      {{ displayValue }} {{ label }}
    </span>
  </div>
</template>
