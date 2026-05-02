<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { storeToRefs } from 'pinia'
import { arivuMetricsService, type ArivuMetricsOverview } from '@/services/api'
import { useArivuUiStore } from '@/stores/arivu-ui'
import MetricCard from '@/components/arivu/MetricCard.vue'
import Skeleton from '@/components/ui/skeleton/Skeleton.vue'

const router = useRouter()
const arivuUi = useArivuUiStore()
const { isSidebarCollapsed } = storeToRefs(arivuUi)

// State
const loading = ref(true)
const error = ref<null | '401' | '5xx' | 'network'>(null)
const data = ref<ArivuMetricsOverview | null>(null)

// Sidebar nav items (same as ArivuHomeView)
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
  { icon: '📈', label: 'Live Metrics',        hasDot: false, route: '/arivu/metrics' },
]

// Format the computed_at timestamp
function formatComputedAt(raw: string): string {
  const d = new Date(raw)
  const date = d.toISOString().split('T')[0]
  const time = d.toISOString().split('T')[1].split('.')[0]
  return `Last updated: ${date} at ${time} UTC`
}

// Determine trend direction based on growth percentage
function getTrendDirection(growth: number): 'up' | 'down' {
  return growth >= 0 ? 'up' : 'down'
}

// Computed metric cards
const metricCards = computed(() => {
  if (!data.value) return []
  const { active_librarians, activities_submitted, chat_sessions } = data.value
  return [
    {
      label: 'Active Librarians',
      value: `${active_librarians.active_count} / ${active_librarians.total_librarians}`,
      subtitle: `${active_librarians.percentage.toFixed(2)}% of total librarians active`,
      trend: Math.abs(active_librarians.growth_percentage),
      trendLabel: 'vs last week',
      trendDirection: getTrendDirection(active_librarians.growth_percentage),
      icon: 'people',
      iconBg: 'bg-[#e8f5f2]',
      iconColor: 'text-[#075e54]',
    },
    {
      label: 'Activities Submitted',
      value: String(activities_submitted.count),
      subtitle: 'Activities submitted this month',
      trend: Math.abs(activities_submitted.growth_percentage),
      trendLabel: 'vs last month',
      trendDirection: getTrendDirection(activities_submitted.growth_percentage),
      icon: 'description',
      iconBg: 'bg-[#fef3c7]',
      iconColor: 'text-[#b45309]',
    },
    {
      label: 'Chat Sessions',
      value: String(chat_sessions.count),
      subtitle: 'Distinct chat sessions this month',
      trend: Math.abs(chat_sessions.growth_percentage),
      trendLabel: 'vs last month',
      trendDirection: getTrendDirection(chat_sessions.growth_percentage),
      icon: 'chat',
      iconBg: 'bg-[#dbeafe]',
      iconColor: 'text-[#1e40af]',
    },
  ]
})

// Formatted date
const formattedDate = computed(() => {
  return data.value ? formatComputedAt(data.value.computed_at) : ''
})

// Fetch metrics
async function fetchMetrics() {
  loading.value = true
  error.value = null
  try {
    const response = await arivuMetricsService.overview()
    data.value = response.data
    loading.value = false
  } catch (err: any) {
    loading.value = false
    if (err.response?.status === 401) {
      error.value = '401'
      router.push(`/login?redirect=${encodeURIComponent(router.currentRoute.value.fullPath)}`)
    } else if (err.response?.status && err.response.status >= 500) {
      error.value = '5xx'
    } else {
      error.value = 'network'
    }
  }
}

onMounted(() => {
  fetchMetrics()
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
      <div class="ah-header__logo">
        <div class="ah-header__logo-icon">W</div>
        <div class="ah-header__logo-text">
          <span class="ah-header__logo-title">Arivu Mitra</span>
          <span class="ah-header__logo-sub">Live Metrics</span>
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
        <div class="ah-sidebar__menu-header">
          <span v-if="!isSidebarCollapsed" class="ah-sidebar__menu-label">MENU</span>
          <button class="ah-sidebar__toggle" @click="arivuUi.toggleSidebar()" :aria-label="isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'">
            <span class="material-icons" style="font-size:22px;line-height:1;">{{ isSidebarCollapsed ? 'chevron_right' : 'chevron_left' }}</span>
          </button>
        </div>
        <RouterLink to="/arivu" class="ah-sidebar__item ah-sidebar__item--border" style="text-decoration:none;" :title="isSidebarCollapsed ? 'Overview' : undefined">
          <span class="material-icons ah-sidebar__ov-icon">grid_view</span>
          <span v-if="!isSidebarCollapsed" class="ah-sidebar__label ah-sidebar__label--white">Overview</span>
        </RouterLink>
        <template v-for="item in navItems" :key="item.label">
          <RouterLink
            v-if="item.route"
            :to="item.route"
            class="ah-sidebar__item ah-sidebar__item--border"
            :class="item.route === '/arivu/metrics' ? 'ah-sidebar__item--active' : ''"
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

        <!-- Loading state: 3 skeleton cards -->
        <template v-if="loading">
          <div class="ah-cards-grid">
            <Skeleton class="h-36 rounded-lg" />
            <Skeleton class="h-36 rounded-lg" />
            <Skeleton class="h-36 rounded-lg" />
          </div>
        </template>

        <!-- Error 5xx state -->
        <div v-else-if="error === '5xx'" class="ah-error-container">
          <div class="ah-error-card">
            <span class="material-icons ah-error-icon">cloud_off</span>
            <h2 class="ah-error-title">Metrics Unavailable</h2>
            <p class="ah-error-message">The server encountered an error. Please try again later.</p>
          </div>
        </div>

        <!-- Error network state -->
        <div v-else-if="error === 'network'" class="ah-error-container">
          <div class="ah-error-card">
            <span class="material-icons ah-error-icon">signal_wifi_off</span>
            <h2 class="ah-error-title">Failed to Load Metrics</h2>
            <p class="ah-error-message">Network error. Please check your connection and try again.</p>
            <button class="ah-retry-button" @click="fetchMetrics">Retry</button>
          </div>
        </div>

        <!-- Success state: 3 metric cards -->
        <template v-else-if="!loading && metricCards.length > 0">
          <div class="ah-cards-grid">
            <MetricCard
              v-for="card in metricCards"
              :key="card.label"
              v-bind="card"
            />
          </div>

          <!-- Last updated timestamp -->
          <div class="ah-timestamp">{{ formattedDate }}</div>
        </template>

      </main>
    </div>
  </div>
</template>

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
  color: #757575; text-decoration: none;
}
.ah-sidebar--collapsed .ah-sidebar__item { justify-content: center; padding: 10px 8px; }
.ah-sidebar__item--active { background: #e0f2f1; color: #075e54; }
.ah-sidebar__item--active .ah-sidebar__emoji { color: #075e54; font-weight: 600; }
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

/* KPI cards grid */
.ah-cards-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 20px;
  flex-shrink: 0;
}

/* Error state */
.ah-error-container {
  display: flex; align-items: center; justify-content: center;
  flex: 1 1 0; min-height: 0;
}
.ah-error-card {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.08);
  padding: 40px; text-align: center;
  max-width: 400px;
  display: flex; flex-direction: column; gap: 16px; align-items: center;
}
.ah-error-icon {
  font-size: 48px; color: #9ca3af;
}
.ah-error-title {
  font-size: 18px; font-weight: 600; color: #212121; margin: 0;
}
.ah-error-message {
  font-size: 14px; color: #757575; margin: 0;
}
.ah-retry-button {
  background: #075e54; color: white; border: none;
  padding: 10px 24px; border-radius: 6px; cursor: pointer;
  font-size: 14px; font-weight: 500;
}
.ah-retry-button:hover { background: #054d3f; }

/* Timestamp */
.ah-timestamp {
  font-size: 13px; color: #757575; padding: 16px; text-align: center;
  border-top: 1px solid rgba(0,0,0,0.1); margin-top: 20px; flex-shrink: 0;
}
</style>
