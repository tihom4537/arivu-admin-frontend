<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

withDefaults(defineProps<{
  to?: RouteLocationRaw
  href?: string
  label?: string
  showArrow?: boolean
}>(), {
  label: 'More Details',
  showArrow: true,
})
</script>

<template>
  <RouterLink v-if="to" :to="to" class="mdl-link">
    <span v-if="showArrow" class="material-icons mdl-icon">arrow_forward</span>
    <span class="mdl-label">{{ label }}</span>
  </RouterLink>
  <a v-else-if="href" :href="href" class="mdl-link">
    <span v-if="showArrow" class="material-icons mdl-icon">arrow_forward</span>
    <span class="mdl-label">{{ label }}</span>
  </a>
  <button v-else class="mdl-link" type="button">
    <span v-if="showArrow" class="material-icons mdl-icon">arrow_forward</span>
    <span class="mdl-label">{{ label }}</span>
  </button>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&display=swap');

.mdl-link {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  cursor: pointer;
  background: none;
  border: none;
  padding: 0;
  font-family: 'Noto Sans', sans-serif;
}
.mdl-icon {
  font-size: 14px;
  line-height: 1;
  color: #075e54;
  flex-shrink: 0;
}
.mdl-label {
  font-size: 14px;
  font-weight: 700;
  color: #075e54;
  text-decoration: underline;
  white-space: nowrap;
}
.mdl-link:hover .mdl-label { color: #075e54; }
.mdl-link:hover .mdl-icon   { color: #075e54; }
</style>
