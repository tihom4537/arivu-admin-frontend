<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import MetricCard from '@/components/arivu/MetricCard.vue'
import LineChart from '@/components/charts/LineChart.vue'
import { useArivuUiStore } from '@/stores/arivu-ui'
import { arivuMetricsService, type ArivuMetricsOverview } from '@/services/api'

const router = useRouter()
const arivuUi = useArivuUiStore()
const { isSidebarCollapsed } = storeToRefs(arivuUi)

// Metrics state
const metricsData = ref<ArivuMetricsOverview | null>(null)
const metricsLoading = ref(true)
const metricsError = ref(false)

// Fetch metrics on mount
onMounted(async () => {
  try {
    const response = await arivuMetricsService.overview()
    metricsData.value = response.data
  } catch (err: any) {
    if (err.response?.status !== 401) {
      metricsError.value = true
    }
  } finally {
    metricsLoading.value = false
  }
})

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

const metricCards = computed(() => {
  const d = metricsData.value
  return [
    {
      label: 'Active Librarians',
      value: d ? `${d.active_librarians.active_count} / ${d.active_librarians.total_librarians}` : '— / —',
      subtitle: d ? `${d.active_librarians.percentage.toFixed(2)}% of total librarians active` : 'Loading...',
      trend: d ? Math.abs(d.active_librarians.growth_percentage) : 0,
      trendLabel: 'vs last week',
      trendDirection: (d && d.active_librarians.growth_percentage >= 0) ? ('up' as const) : ('down' as const),
      icon: 'people',
      iconBg: 'bg-[#e8f5f2]',
      iconColor: 'text-[#075e54]',
      detailsRoute: '/arivu/active-librarians',
    },
    {
      label: 'Activities Submitted',
      value: d ? String(d.activities_submitted.count) : '—',
      subtitle: 'Activities submitted this month',
      trend: d ? Math.abs(d.activities_submitted.growth_percentage) : 0,
      trendLabel: 'vs last month',
      trendDirection: (d && d.activities_submitted.growth_percentage >= 0) ? ('up' as const) : ('down' as const),
      icon: 'description',
      iconBg: 'bg-[#fef3c7]',
      iconColor: 'text-[#b45309]',
      detailsRoute: '/arivu/submitted-activities',
    },
    {
      label: 'Chat Sessions',
      value: d ? String(d.chat_sessions.count) : '—',
      subtitle: 'Distinct chat sessions this month',
      trend: d ? Math.abs(d.chat_sessions.growth_percentage) : 0,
      trendLabel: 'vs last month',
      trendDirection: (d && d.chat_sessions.growth_percentage >= 0) ? ('up' as const) : ('down' as const),
      icon: 'chat',
      iconBg: 'bg-[#dbeafe]',
      iconColor: 'text-[#1e40af]',
      detailsRoute: '/arivu/sessions-usage',
    },
  ]
})

const secondRowCards = [
  {
    label: 'Messages',
    value: '1,28,450',
    subtitle: '1,28,450 messages sent this month',
    trend: 8,
    trendLabel: 'growth from last month',
    trendDirection: 'up' as const,
    icon: 'forum',
    iconBg: 'bg-[#e8f5f2]',
    iconColor: 'text-[#075e54]',
    detailsRoute: '/arivu/messages',
  },
  {
    label: 'Modules Completed',
    value: '6,737',
    subtitle: '6,737 modules completed this month',
    trend: 10,
    trendLabel: 'growth from last month',
    trendDirection: 'up' as const,
    icon: 'school',
    iconBg: 'bg-[#e8f5f2]',
    iconColor: 'text-[#075e54]',
  },
  {
    label: 'Stories Shared',
    value: '566',
    subtitle: '566 stories shared this month',
    trend: 15,
    trendLabel: 'growth from last month',
    trendDirection: 'up' as const,
    icon: 'bookmark',
    iconBg: 'bg-[#e8f5f2]',
    iconColor: 'text-[#075e54]',
  },
]

type ChartMetric = 'librarians' | 'activities' | 'sessions'
const activeChartMetric = ref<ChartMetric>('librarians')

const chartToggles: { key: ChartMetric; label: string }[] = [
  { key: 'librarians', label: 'Active Librarians' },
  { key: 'activities', label: 'Activities Submitted' },
  { key: 'sessions',   label: 'Chat Sessions' },
]

const chartLabels = ['May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr']

const CHART_DATA: Record<ChartMetric, { data: number[]; borderColor: string; backgroundColor: string }> = {
  librarians: {
    data: [42, 45, 47, 44, 48, 50, 49, 52, 50, 53, 51, 54],
    borderColor: '#075e54',
    backgroundColor: 'rgba(7,94,84,0.08)',
  },
  activities: {
    data: [380, 420, 395, 440, 460, 490, 430, 510, 480, 520, 505, 540],
    borderColor: '#34b7f1',
    backgroundColor: 'rgba(52,183,241,0.06)',
  },
  sessions: {
    data: [2800, 3100, 2950, 3200, 3400, 3600, 3300, 3700, 3500, 3800, 3900, 4000],
    borderColor: '#25d366',
    backgroundColor: 'rgba(37,211,102,0.06)',
  },
}

const chartDatasets = computed(() => {
  const d = CHART_DATA[activeChartMetric.value]
  return [{
    label: chartToggles.find(t => t.key === activeChartMetric.value)!.label,
    data: d.data,
    borderColor: d.borderColor,
    backgroundColor: d.backgroundColor,
    borderWidth: 2,
    pointBackgroundColor: d.borderColor,
    pointRadius: 4,
    tension: 0.3,
    fill: true,
  }]
})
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
      <RouterLink to="/arivu" class="ah-header__logo" style="text-decoration:none;">
        <div class="ah-header__logo-icon">W</div>
        <div class="ah-header__logo-text">
          <span class="ah-header__logo-title">Arivu Mitra</span>
          <span class="ah-header__logo-sub">Admin Dashboard</span>
        </div>
      </RouterLink>
      <nav class="ah-header__nav">
        <RouterLink to="/arivu" class="ah-header__nav-link" style="text-decoration:none;">Home</RouterLink>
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

        <!-- KPI cards frame -->
        <div class="ah-cards-frame">
          <div class="ah-cards-grid">
            <div
              v-for="card in metricCards"
              :key="card.label"
              class="ah-card-wrapper ah-card-wrapper--clickable"
              @click="router.push(card.detailsRoute)"
            >
              <MetricCard v-bind="card" />
            </div>
          </div>
          <div class="ah-cards-grid">
            <div
              v-for="card in secondRowCards"
              :key="card.label"
              class="ah-card-wrapper"
              :class="{ 'ah-card-wrapper--clickable': card.detailsRoute }"
              @click="card.detailsRoute && router.push(card.detailsRoute)"
            >
              <MetricCard v-bind="card" />
            </div>
          </div>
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
            <div class="ah-chart-card__header">
              <span class="ah-chart-card__title">PROGRESS OVER THE LAST 12 MONTHS</span>
              <div class="ah-chart-toggles">
                <button
                  v-for="t in chartToggles"
                  :key="t.key"
                  class="ah-chart-toggle"
                  :class="{ 'ah-chart-toggle--active': activeChartMetric === t.key }"
                  @click="activeChartMetric = t.key"
                >{{ t.label }}</button>
              </div>
            </div>
            <LineChart
              :labels="chartLabels"
              :datasets="chartDatasets"
              :height="220"
            />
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
.ah-sidebar__menu-label { color: #212121; font-size: 14px; font-weight: 500; }
.ah-sidebar__toggle {
  background: none; border: none; cursor: pointer; padding: 2px;
  color: #757575; font-size: 18px; line-height: 1;
}
.ah-sidebar__toggle:hover { color: #212121; }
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

/* KPI cards frame — teal container wrapping both rows */
.ah-cards-frame {
  background: #e8f5f2;
  border-radius: 14px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  flex-shrink: 0;
}

/* KPI cards grid — responsive, min 260px per card */
.ah-cards-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 14px;
}
.ah-card-wrapper {
  border-radius: 10px;
  transition: box-shadow 0.15s, transform 0.15s;
}
.ah-card-wrapper--clickable { cursor: pointer; }
.ah-card-wrapper--clickable:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(0,0,0,0.28);
}
.ah-card-wrapper--clickable:active { transform: translateY(0); box-shadow: none; }

/* Content area — left panel + right chart */
.ah-content-area {
  display: flex; gap: 20px; flex-shrink: 0; min-height: 360px;
}

/* Quick Actions card */
.ah-quick-actions {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.08);
  padding: 16px 20px;
  width: 367px; flex-shrink: 0;
  display: flex; flex-direction: column; gap: 16px;
  overflow: hidden;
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
  flex: 1 1 0; min-width: 0; overflow: hidden;
  display: flex; flex-direction: column; gap: 16px;
}
.ah-chart-card__header {
  display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px;
}
.ah-chart-card__title {
  font-size: 17px; font-weight: 500; color: black; text-transform: uppercase; flex-shrink: 0;
}
.ah-chart-toggles {
  display: flex; gap: 8px; flex-wrap: wrap;
}
.ah-chart-toggle {
  border: 1px solid #c6c6c6; border-radius: 20px;
  background: white; color: #757575;
  font-size: 13px; font-family: 'Noto Sans', sans-serif;
  padding: 5px 14px; cursor: pointer; transition: all 0.15s; white-space: nowrap;
}
.ah-chart-toggle:hover { border-color: #075e54; color: #075e54; }
.ah-chart-toggle--active {
  background: #075e54; border-color: #075e54; color: white; font-weight: 600;
}
</style>
