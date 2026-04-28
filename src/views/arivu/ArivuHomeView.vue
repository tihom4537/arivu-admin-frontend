<script setup lang="ts">
import { storeToRefs } from 'pinia'
import MetricCard from '@/components/arivu/MetricCard.vue'
import LineChart from '@/components/charts/LineChart.vue'
import { useArivuUiStore } from '@/stores/arivu-ui'

const arivuUi = useArivuUiStore()
const { isSidebarCollapsed } = storeToRefs(arivuUi)

const navItems = [
  { icon: '📅', label: 'Monthly Circulars',   hasDot: true  },
  { icon: '📸', label: 'Submitted Activities', hasDot: false, route: '/arivu/submitted-activities' },
  { icon: '📖', label: 'Training Resources',  hasDot: false },
  { icon: '💡', label: 'Activity Ideas',       hasDot: false },
  { icon: '📝', label: 'Shared Experiences',  hasDot: false },
  { icon: '🖥️', label: 'Digital Support',     hasDot: false },
  { icon: '📊', label: 'Librarian Profiles',  hasDot: false },
  { icon: '➡️', label: 'Nudges',              hasDot: false },
  { icon: '🤳', label: 'Librarian Activity',  hasDot: false, route: '/arivu/active-librarians' },
  { icon: '⏰', label: 'Sessions & Usage',    hasDot: false, route: '/arivu/sessions-usage' },
]

const metricCards = [
  {
    label: 'Active Librarians',
    value: '54%',
    subtitle: '3,247 / 6,000 librarians active this month',
    trend: 12,
    trendLabel: 'growth from last month',
    trendDirection: 'up' as const,
    icon: 'perm_media',
    iconBg: 'bg-[#e8f5f2]',
    iconColor: 'text-[#075e54]',
    detailsRoute: '/arivu/active-librarians',
  },
  {
    label: 'Activities Submitted',
    value: '540',
    subtitle: '540 activities submitted this month',
    trend: 12,
    trendLabel: 'growth from last month',
    trendDirection: 'up' as const,
    icon: 'perm_media',
    iconBg: 'bg-[#e8f5f2]',
    iconColor: 'text-[#075e54]',
    detailsRoute: '/arivu/submitted-activities',
  },
  {
    label: 'Chat Sessions',
    value: '4000',
    subtitle: '4000 chat sessions completed this month',
    trend: 12,
    trendLabel: 'growth from last month',
    trendDirection: 'up' as const,
    icon: 'perm_media',
    iconBg: 'bg-[#e8f5f2]',
    iconColor: 'text-[#075e54]',
    detailsRoute: '/arivu/sessions-usage',
  },
]

const chartLabels = ['Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr']

const chartDatasets = [
  {
    label: 'Active Librarians',
    data: [38, 42, 45, 48, 51, 54],
    borderColor: '#075e54',
    backgroundColor: 'rgba(7,94,84,0.08)',
    borderWidth: 2,
    pointBackgroundColor: '#075e54',
    pointRadius: 4,
    tension: 0.3,
    fill: true,
  },
  {
    label: 'Activities',
    data: [30, 36, 40, 38, 44, 50],
    borderColor: '#34b7f1',
    backgroundColor: 'rgba(52,183,241,0.06)',
    borderWidth: 2,
    pointBackgroundColor: '#34b7f1',
    pointRadius: 4,
    tension: 0.3,
    fill: true,
  },
]
</script>

<template>
  <div class="ah-root">

    <!-- Accessibility Bar -->
    <div class="ah-access-bar">
      <div class="ah-access-bar__left">
        <span class="ah-access-bar__flag">🇮🇳</span>
        <div class="ah-access-bar__gov">
          <a href="https://www.india.gov.in/" target="_blank" class="ah-access-bar__gov-link">Government of India</a>
          <span class="material-icons ah-access-bar__ext-icon">open_in_new</span>
        </div>
      </div>
      <div class="ah-access-bar__right">
        <span class="ah-access-bar__skip">Skip to Main Content</span>
        <span class="ah-access-bar__sep"></span>
        <div class="ah-access-bar__font-size">
          <span style="font-size:12px;opacity:0.7;">A-</span>
          <span style="font-size:14px;">A</span>
          <span style="font-size:16px;">A+</span>
        </div>
        <span class="ah-access-bar__sep"></span>
        <span style="font-size:16px;cursor:pointer;">🎨</span>
        <span class="ah-access-bar__sep"></span>
        <div style="display:flex;align-items:center;gap:6px;cursor:pointer;">
          <span>♿</span>
          <span style="font-size:12px;font-weight:500;">More</span>
        </div>
      </div>
    </div>

    <!-- Header -->
    <div class="ah-header">
      <div class="ah-header__logo">
        <div class="ah-header__logo-icon">W</div>
        <div class="ah-header__logo-text">
          <span class="ah-header__logo-title">Arivu Mitra</span>
          <span class="ah-header__logo-sub">Admin Dashboard</span>
        </div>
      </div>
      <nav class="ah-header__nav">
        <span class="ah-header__nav-link">Home</span>
        <span class="ah-header__nav-link">Settings</span>
        <span class="ah-header__nav-link">Contact</span>
        <span class="ah-header__nav-link">Help</span>
      </nav>
      <div class="ah-spacer"></div>
      <div class="ah-header__admin">
        <span class="ah-header__admin-label">State Admin&nbsp;&nbsp;•&nbsp;&nbsp;Karnataka</span>
        <div class="ah-header__avatar">SA</div>
      </div>
    </div>

    <!-- Body -->
    <div class="ah-body">

      <!-- Sidebar -->
      <aside class="ah-sidebar" :class="{ 'ah-sidebar--collapsed': isSidebarCollapsed }">
        <!-- MENU header -->
        <div class="ah-sidebar__menu-header">
          <span v-if="!isSidebarCollapsed" class="ah-sidebar__menu-label">MENU</span>
          <button class="ah-sidebar__toggle" @click="arivuUi.toggleSidebar()" :aria-label="isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'">
            <span class="material-icons" style="font-size:22px;line-height:1;">{{ isSidebarCollapsed ? 'chevron_right' : 'chevron_left' }}</span>
          </button>
        </div>
        <RouterLink to="/arivu" class="ah-sidebar__item ah-sidebar__item--active ah-sidebar__item--border" style="text-decoration:none;" :title="isSidebarCollapsed ? 'Overview' : undefined">
          <span class="material-icons ah-sidebar__ov-icon">grid_view</span>
          <span v-if="!isSidebarCollapsed" class="ah-sidebar__label ah-sidebar__label--white">Overview</span>
        </RouterLink>
        <template v-for="item in navItems" :key="item.label">
          <RouterLink
            v-if="item.route"
            :to="item.route"
            class="ah-sidebar__item ah-sidebar__item--border"
            style="text-decoration:none;"
            :title="isSidebarCollapsed ? item.label : undefined"
          >
            <span class="ah-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="ah-sidebar__label">{{ item.label }}</span>
          </RouterLink>
          <div v-else class="ah-sidebar__item ah-sidebar__item--border" :title="isSidebarCollapsed ? item.label : undefined">
            <span class="ah-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="ah-sidebar__label">{{ item.label }}</span>
            <span v-if="item.hasDot && !isSidebarCollapsed" class="ah-sidebar__dot"></span>
          </div>
        </template>
      </aside>

      <!-- Main -->
      <main class="ah-main">

        <!-- 3 KPI Cards -->
        <div class="ah-cards-grid">
          <MetricCard
            v-for="card in metricCards"
            :key="card.label"
            v-bind="card"
          />
        </div>

        <!-- Content Area -->
        <div class="ah-content-area">

          <!-- Quick Actions card -->
          <div class="ah-quick-actions">
            <div class="ah-qa__header">
              <span class="ah-qa__title">QUICK ACTIONS</span>
              <RouterLink to="/arivu" class="ah-qa__nudge-link">
                <span class="material-icons" style="font-size:14px;">arrow_forward</span>
                Send Nudges
              </RouterLink>
            </div>
            <hr class="ah-divider" />

            <div class="ah-circular">
              <div class="ah-circular__meta">
                <span class="ah-circular__name">Circular Access Rate</span>
                <span class="ah-circular__month">April 2026</span>
              </div>
              <div class="ah-circular__stat">
                <span class="ah-circular__pct">68%</span>
                <span class="ah-circular__desc">Librarians accessed the circular</span>
              </div>
              <div class="ah-progress-bg">
                <div class="ah-progress-fill" style="width:68%;"></div>
              </div>
              <span class="ah-circular__count">4,408 / 6,480 librarians have accessed the circular</span>
            </div>

            <hr class="ah-divider" />
            <span class="ah-needs-title">Needs Attention</span>
            <div class="ah-alerts">
              <div class="ah-alert ah-alert--amber">
                <span class="ah-alert__dot ah-alert__dot--amber"></span>
                5 librarians inactive for 30+ days
              </div>
              <div class="ah-alert ah-alert--red">
                <span class="ah-alert__dot ah-alert__dot--red"></span>
                3 districts with zero activity this month
              </div>
            </div>
          </div>

          <!-- Progress chart card -->
          <div class="ah-chart-card">
            <span class="ah-chart-card__title">PROGRESS OVER THE LAST 12 MONTHS</span>
            <LineChart
              :labels="chartLabels"
              :datasets="chartDatasets"
              :height="220"
            />
            <div class="ah-chart-legend">
              <div
                v-for="ds in chartDatasets"
                :key="ds.label"
                class="ah-chart-legend__item"
              >
                <span
                  class="ah-chart-legend__dot"
                  :style="{ background: ds.borderColor as string }"
                ></span>
                <span class="ah-chart-legend__label">{{ ds.label }}</span>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&display=swap');
</style>

<style scoped>
.ah-root {
  display: flex; flex-direction: column; height: 100vh; overflow: hidden;
  background: #ece5dd; font-family: 'Noto Sans', sans-serif;
}
.ah-spacer { flex: 1 0 0; min-width: 0; }

/* Accessibility bar */
.ah-access-bar {
  background: #075e54; display: flex; align-items: center;
  justify-content: space-between; padding: 0 24px; height: 41px; flex-shrink: 0;
  color: white;
}
.ah-access-bar__left  { display: flex; align-items: center; gap: 12px; }
.ah-access-bar__flag  { font-size: 18px; }
.ah-access-bar__gov   { display: flex; align-items: center; gap: 4px; }
.ah-access-bar__gov-link { color: white; font-size: 14px; font-weight: 500; text-decoration: none; }
.ah-access-bar__gov-link:hover { text-decoration: underline; }
.ah-access-bar__ext-icon { font-size: 12px; line-height: 1; color: white; opacity: 0.7; }
.ah-access-bar__right { display: flex; align-items: center; gap: 24px; color: white; }
.ah-access-bar__skip  { font-size: 14px; font-weight: 500; }
.ah-access-bar__sep   { width: 1px; height: 20px; background: rgba(255,255,255,0.3); }
.ah-access-bar__font-size { display: flex; align-items: center; gap: 8px; }

/* Header */
.ah-header {
  background: white; border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center; gap: 48px; padding: 12px 24px; flex-shrink: 0;
}
.ah-header__logo { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
.ah-header__logo-icon {
  background: #25d366; width: 32px; height: 32px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700;
}
.ah-header__logo-text  { display: flex; flex-direction: column; gap: 1px; }
.ah-header__logo-title { color: #212121; font-size: 15px; font-weight: 600; }
.ah-header__logo-sub   { color: #757575; font-size: 14px; }
.ah-header__nav { display: flex; align-items: center; gap: 28px; }
.ah-header__nav-link { color: #757575; font-size: 14px; font-weight: 500; cursor: pointer; }
.ah-header__nav-link:hover { color: #212121; }
.ah-header__admin { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.ah-header__admin-label { color: #757575; font-size: 14px; }
.ah-header__avatar {
  background: #075e54; width: 32px; height: 32px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700;
}

/* Body */
.ah-body { display: flex; flex: 1 1 0; min-height: 0; overflow: hidden; }

/* Sidebar */
.ah-sidebar {
  background: white; border-right: 1px solid #e5e7eb;
  width: 240px; flex-shrink: 0; display: flex; flex-direction: column;
  padding: 16px 12px; overflow-y: auto; gap: 2px;
  transition: width 0.2s ease;
}
.ah-sidebar--collapsed { width: 60px; padding: 16px 8px; }
.ah-sidebar__menu-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 4px 12px 4px; margin-bottom: 4px; border-bottom: 1px solid #e5e7eb;
}
.ah-sidebar--collapsed .ah-sidebar__menu-header { justify-content: center; }
.ah-sidebar__menu-label { color: #9ca3af; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; }
.ah-sidebar__toggle {
  background: none; border: 1px solid #e5e7eb; cursor: pointer; padding: 2px 6px;
  color: #757575; border-radius: 4px; font-size: 18px; line-height: 1;
}
.ah-sidebar__toggle:hover { background: #e5e7eb; color: #075e54; border-color: #c6c6c6; }
.ah-sidebar__item {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px; border-radius: 8px; cursor: pointer;
}
.ah-sidebar--collapsed .ah-sidebar__item { justify-content: center; padding: 10px 8px; }
.ah-sidebar__item--active { background: #075e54; }
.ah-sidebar__item--border { border-bottom: 1px solid #c6c6c6; }
.ah-sidebar__item--border:hover:not(.ah-sidebar__item--active) { background: #f9fafb; }
.ah-sidebar__ov-icon { font-size: 18px; line-height: 1; flex-shrink: 0; color: white; }
.ah-sidebar__emoji   { font-size: 16px; width: 21px; text-align: center; flex-shrink: 0; }
.ah-sidebar__label   { color: #757575; font-size: 14px; flex: 1; }
.ah-sidebar__label--white { color: white; font-weight: 500; }
.ah-sidebar__dot { width: 6px; height: 6px; background: #b7131a; border-radius: 3px; flex-shrink: 0; margin-left: auto; }

/* Main */
.ah-main {
  flex: 1 1 0; min-width: 0; background: #ece5dd; padding: 30px;
  display: flex; flex-direction: column; gap: 20px; overflow-y: auto;
}

/* KPI cards grid — 3 equal columns */
.ah-cards-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  flex-shrink: 0;
}

/* Content area — left panel + right chart */
.ah-content-area {
  display: flex; gap: 20px; flex: 1 1 0; min-height: 0;
}

/* Quick Actions card */
.ah-quick-actions {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.08);
  padding: 16px 20px;
  width: 367px; flex-shrink: 0;
  display: flex; flex-direction: column; gap: 16px;
}
.ah-qa__header { display: flex; align-items: center; justify-content: space-between; }
.ah-qa__title { font-size: 14px; font-weight: 500; color: black; }
.ah-qa__nudge-link {
  display: flex; align-items: center; gap: 4px;
  font-size: 14px; font-weight: 700; color: #075e54;
  text-decoration: underline; cursor: pointer;
}
.ah-divider { border: none; border-top: 1px solid #e5e7eb; margin: 0; }

.ah-circular { display: flex; flex-direction: column; gap: 8px; }
.ah-circular__meta { display: flex; flex-direction: column; gap: 4px; }
.ah-circular__name  { font-size: 14px; color: black; }
.ah-circular__month { font-size: 14px; color: #757575; }
.ah-circular__stat  { display: flex; align-items: baseline; gap: 10px; }
.ah-circular__pct   { font-size: 32px; font-weight: 600; color: #075e54; }
.ah-circular__desc  { font-size: 16px; font-weight: 500; color: #757575; }
.ah-progress-bg {
  width: 100%; height: 8px; background: #e5e7eb;
  border-radius: 20px; overflow: hidden;
}
.ah-progress-fill {
  height: 100%; background: #075e54; border-radius: 20px;
}
.ah-circular__count { font-size: 14px; color: #757575; }

.ah-needs-title { font-size: 14px; color: black; }
.ah-alerts { display: flex; flex-direction: column; gap: 8px; }
.ah-alert {
  display: flex; align-items: center; gap: 6px;
  padding: 6px 10px; border-radius: 6px; font-size: 14px; color: #212121;
  border: 1px solid;
}
.ah-alert--amber { background: rgba(245,158,11,0.08); border-color: #f59e0b; }
.ah-alert--red   { background: rgba(183,19,26,0.08);  border-color: #b7131a; }
.ah-alert__dot   { width: 6px; height: 6px; border-radius: 3px; flex-shrink: 0; }
.ah-alert__dot--amber { background: #f59e0b; }
.ah-alert__dot--red   { background: #b7131a; }

/* Chart card */
.ah-chart-card {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.08);
  padding: 16px 20px;
  flex: 1 1 0; min-width: 0;
  display: flex; flex-direction: column; gap: 24px;
}
.ah-chart-card__title {
  font-size: 14px; font-weight: 500; color: black; text-transform: uppercase;
}
.ah-chart-legend {
  display: flex; gap: 24px; flex-wrap: wrap;
}
.ah-chart-legend__item {
  display: flex; align-items: center; gap: 8px;
}
.ah-chart-legend__dot {
  width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0;
}
.ah-chart-legend__label {
  font-size: 14px; color: #757575;
}
</style>
