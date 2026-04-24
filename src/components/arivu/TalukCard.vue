<script setup lang="ts">
defineProps<{
  name: string
  status: 'healthy' | 'moderate' | 'low'
  pct: number
  active: number
  total: number
  avgMsgs: number
  trend: number
}>()
defineEmits<{ click: [] }>()
</script>

<template>
  <div class="tc" @click="$emit('click')">
    <div class="tc__header">
      <span class="tc__name">{{ name }}</span>
      <div class="tc__spacer"></div>
      <div class="tc__badge" :class="`tc__badge--${status}`">
        <span class="tc__badge-dot"></span>
        <span class="tc__badge-lbl">
          {{ status === 'healthy' ? 'Healthy' : status === 'moderate' ? 'Moderate' : 'Low Activity' }}
        </span>
      </div>
    </div>
    <div class="tc__body">
      <div class="tc__pct-row">
        <span class="tc__pct" :class="`tc__pct--${status}`">{{ pct }}%</span>
        <span class="tc__pct-label">Active Librarians</span>
      </div>
      <p class="tc__detail">{{ active }} / {{ total }} librarians active this month</p>
      <p class="tc__detail">Avg. msgs/week: {{ avgMsgs }}</p>
      <div class="tc__footer">
        <span class="tc__trend" :class="trend >= 0 ? 'tc__trend--up' : 'tc__trend--down'">
          <span class="material-icons tc__trend-icon">{{ trend >= 0 ? 'arrow_upward' : 'arrow_downward' }}</span>
          {{ trend >= 0 ? '+' : '' }}{{ trend }}% vs last month
        </span>
        <span class="tc__more">
          <span class="material-icons tc__more-icon">arrow_forward</span>
          More Details
        </span>
      </div>
    </div>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&display=swap');

.tc {
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 8px 0 rgba(0,0,0,0.07);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  transition: box-shadow 0.15s;
  font-family: 'Noto Sans', sans-serif;
  overflow: hidden;
}
.tc:hover { box-shadow: 0 4px 14px 0 rgba(0,0,0,0.12); }

.tc__header {
  display: flex; align-items: center; gap: 8px;
  border-bottom: 1px solid #e5e7eb;
  padding: 10px 14px 10px;
  min-height: 40px;
}
.tc__spacer { flex: 1 0 0; min-width: 0; }
.tc__name { color: #212121; font-size: 14px; font-weight: 600; white-space: nowrap; }

.tc__badge { display: flex; align-items: center; gap: 4px; border-radius: 12px; padding: 3px 8px; flex-shrink: 0; }
.tc__badge--healthy  { background: #f0fdf4; }
.tc__badge--moderate { background: #fffbeb; }
.tc__badge--low      { background: #fef2f2; }

.tc__badge-dot { width: 6px; height: 6px; border-radius: 3px; flex-shrink: 0; }
.tc__badge--healthy  .tc__badge-dot { background: #16a34a; }
.tc__badge--moderate .tc__badge-dot { background: #f59e0b; }
.tc__badge--low      .tc__badge-dot { background: #b7131a; }

.tc__badge-lbl { font-size: 12px; font-weight: 700; }
.tc__badge--healthy  .tc__badge-lbl { color: #16a34a; }
.tc__badge--moderate .tc__badge-lbl { color: #f59e0b; }
.tc__badge--low      .tc__badge-lbl { color: #b7131a; }

.tc__body {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 14px 14px;
}

.tc__pct-row { display: flex; align-items: center; gap: 12px; }
.tc__pct { font-size: 28px; font-weight: 700; line-height: 1; }
.tc__pct--healthy  { color: #16a34a; }
.tc__pct--moderate { color: #f59e0b; }
.tc__pct--low      { color: #b7131a; }
.tc__pct-label { color: #757575; font-size: 14px; font-weight: 400; }

.tc__detail { color: #757575; font-size: 14px; margin: 0; }

.tc__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.tc__trend {
  display: flex; align-items: center; gap: 3px;
  font-size: 12px; font-weight: 500;
}
.tc__trend-icon { font-size: 12px; line-height: 1; }
.tc__trend--up   { color: #16a34a; }
.tc__trend--down { color: #b7131a; }
.tc__more {
  display: flex; align-items: center; gap: 4px;
  color: #075e54;
  font-size: 12px;
  font-weight: 500;
  text-decoration: underline;
  cursor: pointer;
}
.tc__more-icon { font-size: 12px; line-height: 1; }
</style>
