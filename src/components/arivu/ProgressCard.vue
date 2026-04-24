<script setup lang="ts">
defineProps<{
  icon: string
  label: string
  count: number | string
  subLabel: string
  isSelected?: boolean
}>()

defineEmits<{ (e: 'click'): void }>()
</script>

<template>
  <button
    class="pc-card"
    :class="{ 'pc-card--selected': isSelected }"
    @click="$emit('click')"
  >
    <span class="pc-card__icon">{{ icon }}</span>
    <span class="pc-card__label">{{ label }}</span>
    <span class="pc-card__count">{{ count }}</span>
    <span class="pc-card__sub">{{ subLabel }}</span>
  </button>
</template>

<style scoped>
.pc-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  padding: 16px;
  background: white;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  cursor: pointer;
  text-align: left;
  width: 100%;
  font-family: 'Noto Sans', sans-serif;
  transition: background 0.15s, border-color 0.15s, box-shadow 0.15s;
  box-shadow: 0 1px 3px 0 rgba(0,0,0,0.05);
}

.pc-card:hover {
  background: rgba(18, 140, 126, 0.10);
  border-color: rgba(18, 140, 126, 0.30);
  box-shadow: 0 2px 8px 0 rgba(18,140,126,0.12);
}

.pc-card:active {
  background: rgba(18, 140, 126, 0.22);
  border-color: #128C7E;
}

.pc-card--selected {
  background: rgba(18, 140, 126, 0.18);
  border-color: #128C7E;
  box-shadow: 0 0 0 2px rgba(18,140,126,0.18);
}

.pc-card__icon  { font-size: 22px; line-height: 1; }
.pc-card__label { color: #212121; font-size: 14px; font-weight: 600; }
.pc-card__count { color: #128C7E; font-size: 22px; font-weight: 700; line-height: 1; }
.pc-card__sub   { color: #757575; font-size: 14px; }
</style>
