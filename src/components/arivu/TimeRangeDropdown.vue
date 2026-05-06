<script setup lang="ts">
import WeekPickerChip from '@/components/arivu/WeekPickerChip.vue'

withDefaults(defineProps<{
  modelValue: string
  options: string[]
  showCustom?: boolean
  frozenOptions?: string[]
}>(), {
  showCustom: true,
  frozenOptions: () => [],
})

defineEmits<{
  'update:modelValue': [value: string]
}>()
</script>

<template>
  <div class="trd-wrap">
    <span class="trd-label">Showing Time Range:</span>
    <WeekPickerChip
      :model-value="modelValue"
      :options="options"
      :show-custom="showCustom"
      :frozen-options="frozenOptions"
      @update:model-value="$emit('update:modelValue', $event)"
    />
  </div>
</template>

<style scoped>
.trd-wrap {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}
.trd-label {
  font-size: 14px;
  font-weight: 600;
  color: #212121;
  white-space: nowrap;
}
</style>
