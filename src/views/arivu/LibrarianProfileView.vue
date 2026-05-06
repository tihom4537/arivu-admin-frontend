<script setup lang="ts">
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import type { ChartDataset, ChartOptions } from 'chart.js'
import LineChart from '@/components/charts/LineChart.vue'
import BarChart from '@/components/charts/BarChart.vue'
import SubmittedActivitiesOverTime from '@/components/arivu/SubmittedActivitiesOverTime.vue'
import TimeRangeDropdown from '@/components/arivu/TimeRangeDropdown.vue'
import { useArivuUiStore } from '@/stores/arivu-ui'

const route = useRoute()
const librarianName = computed(() => decodeURIComponent(route.params.name as string))
const initials = computed(() =>
  librarianName.value.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
)
const arivuUi = useArivuUiStore()
const { isSidebarCollapsed } = storeToRefs(arivuUi)

type Period = 'this-week' | 'last-week' | '1-month' | '3-months' | '1-year' | 'custom'

const PERIOD_LABELS: Record<Period, string> = {
  'this-week': 'This week',
  'last-week': 'Last week',
  '1-month':   '1 month',
  '3-months':  '3 months',
  '1-year':    '1 year',
  'custom':    'Custom',
}
const LABEL_TO_PERIOD = Object.fromEntries(
  Object.entries(PERIOD_LABELS).map(([k, v]) => [v, k as Period])
) as Record<string, Period>
const PERIOD_OPTIONS = Object.values(PERIOD_LABELS)

const selectedPeriod = ref<Period>('1-month')
const dateFrom = ref('')
const dateTo   = ref('')

const selectedPeriodLabel = computed({
  get: () => PERIOD_LABELS[selectedPeriod.value],
  set: (label: string) => { selectedPeriod.value = LABEL_TO_PERIOD[label] ?? '1-month' },
})

const DATE_BOUND_MIN = '2026-03-25'
const DATE_BOUND_MAX = new Date().toISOString().slice(0, 10)

const C_G = '#16A34A'
const C_Y = '#F59E0B'
const C_R = '#B7131A'

function colorFor(val: number, gran: 'daily' | 'weekly' | 'monthly'): string {
  if (gran === 'daily')  return val > 12  ? C_G : val >= 5  ? C_Y : C_R
  if (gran === 'weekly') return val > 60  ? C_G : val >= 25 ? C_Y : C_R
  return                        val > 200 ? C_G : val >= 80 ? C_Y : C_R
}

type PresetPeriod = Exclude<Period, 'custom'>
const MSG_DATA: Record<PresetPeriod, { labels: string[]; values: number[]; gran: 'daily' | 'weekly' | 'monthly' }> = {
  'this-week': { labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], values: [8,12,15,10,18,6,4],  gran: 'daily'   },
  'last-week': { labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], values: [9,11,13,8,16,5,3],   gran: 'daily'   },
  '1-month':   { labels: ['Week 1','Week 2','Week 3','Week 4'],       values: [65,42,72,58],         gran: 'weekly'  },
  '3-months':  { labels: ['Wk 1','Wk 2','Wk 3','Wk 4','Wk 5','Wk 6','Wk 7','Wk 8','Wk 9','Wk 10','Wk 11','Wk 12'], values: [65,42,72,58,48,30,68,55,71,45,62,48], gran: 'weekly' },
  '1-year':    { labels: ['Nov','Dec','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct'],   values: [230,260,195,248,280,232,245,270,220,255,290,260], gran: 'monthly' },
}

const customDayDiff = computed(() => {
  if (!dateFrom.value || !dateTo.value) return 0
  return (new Date(dateTo.value).getTime() - new Date(dateFrom.value).getTime()) / 86400000
})
const customIsLong = computed(() => customDayDiff.value > 30)

const activeData = computed(() => {
  if (selectedPeriod.value !== 'custom') return MSG_DATA[selectedPeriod.value]
  if (!dateFrom.value || !dateTo.value)  return MSG_DATA['1-month']
  return customIsLong.value
    ? { labels: ['Month 1','Month 2','Month 3'], values: [195, 230, 248], gran: 'monthly' as const }
    : { labels: ['Week 1','Week 2','Week 3','Week 4'], values: [65,42,72,58], gran: 'weekly' as const }
})

const chartLabels = computed(() => activeData.value.labels)
const chartValues = computed(() => activeData.value.values)
const chartGran   = computed(() => activeData.value.gran)

const lineDatasets = computed<ChartDataset<'line', number[]>[]>(() => [{
  data: chartValues.value,
  borderColor: '#9ca3af',
  borderWidth: 2,
  pointBackgroundColor: chartValues.value.map(v => colorFor(v, chartGran.value)),
  pointBorderColor:     chartValues.value.map(v => colorFor(v, chartGran.value)),
  pointRadius: 5,
  pointHoverRadius: 7,
  fill: false,
  tension: 0.3,
}])

const starsThisMonth = ref(3)
const selectedStarsMonth = ref('Apr 2026')
const starsMonthOptions = ['May 2026', 'Apr 2026', 'Mar 2026']

const navItems = [
  { icon: '📅', label: 'Monthly Circulars',   hasDot: true  },
  { icon: '📸', label: 'Submitted Activities', hasDot: false, route: '/arivu/submitted-activities' },
  { icon: '📖', label: 'Training Resources',  hasDot: false },
  { icon: '💡', label: 'Activity Ideas',       hasDot: false },
  { icon: '📝', label: 'Shared experiences',  hasDot: false },
  { icon: '🖥️', label: 'Digital Support',     hasDot: false },
  { icon: '📊', label: 'Librarian Profiles',  hasDot: false },
  { icon: '➡️', label: 'Nudges',              hasDot: false },
  { icon: '🤳', label: 'Librarian Activity',  hasDot: false, route: '/arivu/active-librarians' },
  { icon: '⏰', label: 'Sessions & Usage',    hasDot: false, route: '/arivu/sessions-usage' },
]

// ── Sessions this month detail ──────────────────────────────────────
type SessionMetric = 'total-duration' | 'chat-count' | 'avg-duration'
const sessionsMetric = ref<SessionMetric>('total-duration')
const sessionsPeriod = ref<Period>('this-week')
const sessionsDateFrom = ref('')
const sessionsDateTo = ref('')

const SESSIONS_DATA: Record<PresetPeriod, {
  labels: string[]; totalDuration: number[]; chatCount: number[]; avgDuration: number[]
}> = {
  'this-week': {
    labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    totalDuration: [45,78,62,89,120,34,22],
    chatCount: [3,6,5,7,9,3,2],
    avgDuration: [15,13,12,13,13,11,11],
  },
  'last-week': {
    labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    totalDuration: [38,65,55,72,98,28,18],
    chatCount: [3,5,4,6,8,2,2],
    avgDuration: [13,13,14,12,12,14,9],
  },
  '1-month': {
    labels: ['Week 1','Week 2','Week 3','Week 4'],
    totalDuration: [320,280,410,365],
    chatCount: [25,22,32,28],
    avgDuration: [13,13,13,13],
  },
  '3-months': {
    labels: ['Wk 1','Wk 2','Wk 3','Wk 4','Wk 5','Wk 6','Wk 7','Wk 8','Wk 9','Wk 10','Wk 11','Wk 12'],
    totalDuration: [320,280,410,365,298,340,390,310,425,355,380,420],
    chatCount: [25,22,32,28,23,26,30,24,33,27,29,33],
    avgDuration: [13,13,13,13,13,13,13,13,13,13,13,13],
  },
  '1-year': {
    labels: ['Nov','Dec','Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct'],
    totalDuration: [1200,1350,980,1420,1580,1320,1450,1600,1250,1480,1680,1520],
    chatCount: [94,105,76,110,123,103,113,125,98,115,130,118],
    avgDuration: [13,13,13,13,13,13,13,13,13,13,13,13],
  },
}

const METRIC_CONFIG = {
  'total-duration': { label: 'Total session duration', unit: 'min', color: '#075e54' },
  'chat-count':     { label: 'No. of chat sessions',   unit: '',    color: '#34B7F1' },
  'avg-duration':   { label: 'Avg session duration',   unit: 'min', color: '#25D366' },
} as const

const sessionsActiveData = computed(() => {
  if (sessionsPeriod.value !== 'custom') return SESSIONS_DATA[sessionsPeriod.value]
  if (!sessionsDateFrom.value || !sessionsDateTo.value) return SESSIONS_DATA['this-week']
  const diff = (new Date(sessionsDateTo.value).getTime() - new Date(sessionsDateFrom.value).getTime()) / 86400000
  return diff > 30 ? SESSIONS_DATA['1-month'] : SESSIONS_DATA['this-week']
})

const sessionsYLabel = computed(() => {
  const c = METRIC_CONFIG[sessionsMetric.value]
  return c.unit ? `${c.label} (${c.unit})` : c.label
})

const sessionsLineDatasets = computed<ChartDataset<'line', number[]>[]>(() => {
  const d = sessionsActiveData.value
  const values = sessionsMetric.value === 'total-duration' ? d.totalDuration
    : sessionsMetric.value === 'chat-count' ? d.chatCount
    : d.avgDuration
  const color = METRIC_CONFIG[sessionsMetric.value].color
  return [{
    data: values,
    borderColor: color,
    backgroundColor: color + '22',
    borderWidth: 2,
    pointBackgroundColor: color,
    pointBorderColor: color,
    pointRadius: 5,
    pointHoverRadius: 7,
    fill: true,
    tension: 0.3,
  }]
})

// ── Features used detail ────────────────────────────────────────────
const featuresPeriod = ref<Period>('this-week')
const featuresDateFrom = ref('')
const featuresDateTo = ref('')

const FEATURE_LABELS = [
  'Activity Circular','Submit Activity','Activity Ideas',
  'Training Resources','Share Your Story','My Progress','Digital Support',
]

const FEATURES_DATA: Record<PresetPeriod, { sessionCounts: number[]; avgDurations: number[] }> = {
  'this-week':  { sessionCounts: [12,8,15,5,7,10,4],      avgDurations: [8,12,9,14,11,7,13] },
  'last-week':  { sessionCounts: [10,7,13,4,6,9,3],       avgDurations: [7,11,8,13,10,8,12] },
  '1-month':    { sessionCounts: [48,32,61,20,28,40,15],  avgDurations: [9,12,10,13,11,8,13] },
  '3-months':   { sessionCounts: [142,95,185,58,84,120,44], avgDurations: [9,12,10,14,11,8,13] },
  '1-year':     { sessionCounts: [580,390,740,235,340,485,180], avgDurations: [10,12,11,14,12,8,13] },
}

const featuresActiveData = computed(() => {
  if (featuresPeriod.value !== 'custom') return FEATURES_DATA[featuresPeriod.value]
  if (!featuresDateFrom.value || !featuresDateTo.value) return FEATURES_DATA['this-week']
  return FEATURES_DATA['this-week']
})

const featuresBarDatasets = computed<ChartDataset<'bar', number[]>[]>(() => [{
  data: featuresActiveData.value.sessionCounts,
  backgroundColor: '#075e54',
  borderRadius: 4,
  label: 'Session count',
}])

const featuresChartOptions = computed<Partial<ChartOptions<'bar'>>>(() => ({
  layout: { padding: { top: 24 } },
  scales: {
    x: { ticks: { maxRotation: 30, minRotation: 15 } },
  },
}))

const featAvgDurPlugin = {
  id: 'featAvgDur',
  afterDatasetsDraw(chart: any) {
    const avgDurs = featuresActiveData.value.avgDurations
    const { ctx } = chart
    ctx.save()
    chart.getDatasetMeta(0).data.forEach((bar: any, i: number) => {
      if (avgDurs[i] === undefined) return
      ctx.fillStyle = '#075e54'
      ctx.font = '600 10px Noto Sans, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(`${avgDurs[i]}m`, bar.x, bar.y - 6)
    })
    ctx.restore()
  },
}
</script>

<template>
  <div class="lp-root">

    <!-- ── Accessibility Bar ─────────────────────────────────────── -->
    <div class="lp-access-bar">
      <div class="lp-access-bar__left">
        <span class="lp-access-bar__flag">🇮🇳</span>
        <div class="lp-access-bar__gov">
          <a href="https://www.india.gov.in/" target="_blank" class="lp-access-bar__gov-link">Government of India</a>
          <span class="material-icons lp-access-bar__ext-icon">open_in_new</span>
        </div>
      </div>
      <div class="lp-access-bar__right">
        <span class="lp-access-bar__skip">Skip to Main Content</span>
        <span class="lp-access-bar__sep"></span>
        <div class="lp-access-bar__font-size">
          <span class="lp-access-bar__font-sm">A-</span>
          <span class="lp-access-bar__font-md">A</span>
          <span class="lp-access-bar__font-lg">A+</span>
        </div>
        <span class="lp-access-bar__sep"></span>
        <span class="lp-access-bar__theme">🎨</span>
        <span class="lp-access-bar__sep"></span>
        <div class="lp-access-bar__more">
          <span>♿</span>
          <span class="lp-access-bar__more-text">More</span>
        </div>
      </div>
    </div>

    <!-- ── App Header Bar ────────────────────────────────────────── -->
    <div class="lp-header">
      <RouterLink to="/arivu" class="lp-header__logo" style="text-decoration:none;">
        <div class="lp-header__logo-icon">W</div>
        <div class="lp-header__logo-text">
          <span class="lp-header__logo-title">Arivu Mitra</span>
          <span class="lp-header__logo-sub">Admin Dashboard</span>
        </div>
      </RouterLink>
      <nav class="lp-header__nav">
        <RouterLink to="/arivu" class="lp-header__nav-link" style="text-decoration:none;">Home</RouterLink>
        <span class="lp-header__nav-link">Settings</span>
        <span class="lp-header__nav-link">Contact</span>
        <span class="lp-header__nav-link">Help</span>
      </nav>
      <div class="lp-spacer"></div>
      <div class="lp-header__admin">
        <span class="lp-header__admin-label">State Admin&nbsp;&nbsp;•&nbsp;&nbsp;Karnataka</span>
        <div class="lp-header__avatar">SA</div>
      </div>
    </div>

    <!-- ── Body ─────────────────────────────────────────────────── -->
    <div class="lp-body">

      <!-- Sidebar -->
      <aside class="lp-sidebar" :class="{ 'lp-sidebar--collapsed': isSidebarCollapsed }">
        <div class="lp-sidebar__header">
          <span v-if="!isSidebarCollapsed" class="lp-sidebar__header-title">MENU</span>
          <button class="lp-sidebar__toggle" @click="arivuUi.toggleSidebar()" :aria-label="isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'">
            <span class="material-icons" style="font-size:22px;line-height:1;">{{ isSidebarCollapsed ? 'chevron_right' : 'chevron_left' }}</span>
          </button>
        </div>
        <RouterLink to="/arivu" class="lp-sidebar__item" style="text-decoration:none;">
          <span class="material-icons lp-sidebar__ov-icon">grid_view</span>
          <span v-if="!isSidebarCollapsed" class="lp-sidebar__label">Overview</span>
        </RouterLink>
        <template v-for="item in navItems" :key="item.label">
          <RouterLink
            v-if="item.route && item.label !== 'Librarian Profiles'"
            :to="item.route"
            class="lp-sidebar__item"
            style="text-decoration:none;"
          >
            <span class="lp-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="lp-sidebar__label">{{ item.label }}</span>
          </RouterLink>
          <div
            v-else
            class="lp-sidebar__item"
            :class="{ 'lp-sidebar__item--active': item.label === 'Librarian Profiles' }"
          >
            <span class="lp-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="lp-sidebar__label" :class="{ 'lp-sidebar__label--white': item.label === 'Librarian Profiles' }">{{ item.label }}</span>
            <span v-if="item.hasDot && !isSidebarCollapsed" class="lp-sidebar__dot"></span>
          </div>
        </template>
      </aside>

      <!-- Main -->
      <main class="lp-main">

        <!-- Identity Block -->
        <div class="lp-identity">
          <div class="lp-id-top">
            <div class="lp-id-avatar">{{ initials }}</div>
            <div class="lp-id-namestack">
              <span class="lp-id-name">{{ librarianName }}</span>
              <div class="lp-id-loc">
                <span>Hosakote GP</span>
                <span class="lp-id-dot">·</span>
                <span>Devanahalli Taluk</span>
                <span class="lp-id-dot">·</span>
                <span>Bengaluru Rural</span>
              </div>
            </div>
            <div class="lp-spacer"></div>
            <div class="lp-id-meta">
              <div class="lp-id-badge">Power User</div>
              <span class="lp-id-meta__text">Last active: 18 Apr 2026</span>
              <span class="lp-id-meta__text">Enrolled since: 12 Jun 2023</span>
            </div>
          </div>
          <div class="lp-id-stats">
            <div class="lp-id-stat">
              <span class="lp-id-stat__label">Phone</span>
              <span class="lp-id-stat__value">+91 98765 43210</span>
            </div>
            <div class="lp-id-stat lp-id-stat--border">
              <span class="lp-id-stat__label">GP Library</span>
              <span class="lp-id-stat__value">Hosakote Gram Panchayat Library</span>
            </div>
            <div class="lp-id-stat lp-id-stat--border">
              <span class="lp-id-stat__label">WhatsApp ID</span>
              <span class="lp-id-stat__value">@meenakshi_bru</span>
            </div>
          </div>
        </div>

        <!-- Librarian Progress -->
        <div class="lp-progress-wrap">
          <div class="lp-progress-wrap__header">
            <span class="lp-progress-wrap__title">Librarian Progress</span>
          </div>
          <div class="lp-progress-wrap__body">

            <!-- Section 1: Avg Messages/Week -->
            <div class="lp-section">
              <div class="lp-section__header lp-section__header--dark">
                <div class="lp-ic__icon-box">
                  <span class="material-icons lp-ic__icon">chat</span>
                </div>
                <div class="lp-section__header-content">
                  <div class="lp-ic__main">
                    <span class="lp-ic__num">42</span>
                    <span class="lp-ic__label">Avg Messages/Week</span>
                  </div>
                  <div class="lp-section__header-sub">
                    <p class="lp-ic__sub">18 messages this week</p>
                    <div class="lp-ic__trend lp-ic__trend--up">
                      <span class="material-icons lp-ic__trend-icon">north</span>
                      12% growth from last month
                    </div>
                  </div>
                </div>
              </div>
              <div class="lp-chart-block lp-chart-block--in-section">
                <div class="lp-chart-block__header">
                  <span class="lp-chart-block__title">Avg Messages/Week</span>
                  <div class="lp-period-controls">
                    <TimeRangeDropdown v-model="selectedPeriodLabel" :options="PERIOD_OPTIONS" :show-custom="false" />
                    <template v-if="selectedPeriod === 'custom'">
                      <input type="date" v-model="dateFrom" class="lp-date-input" :min="DATE_BOUND_MIN" :max="dateTo || DATE_BOUND_MAX" />
                      <span class="lp-date-dash">—</span>
                      <input type="date" v-model="dateTo" class="lp-date-input" :min="dateFrom || DATE_BOUND_MIN" :max="DATE_BOUND_MAX" />
                    </template>
                  </div>
                </div>
                <div class="lp-chart-block__body">
                  <div class="lp-chart-row">
                    <div class="lp-y-axis">
                      <div class="lp-y-arrowhead"></div>
                      <div class="lp-y-line"></div>
                      <span class="lp-y-text">No. of messages</span>
                    </div>
                    <div class="lp-chart-col">
                      <LineChart :labels="chartLabels" :datasets="lineDatasets" :height="220" />
                    </div>
                  </div>
                  <div class="lp-x-axis">
                    <span class="lp-x-text">Time period</span>
                    <div class="lp-x-line"></div>
                    <div class="lp-x-arrowhead"></div>
                  </div>
                </div>
                <div class="lp-chart-legend">
                  <span class="lp-legend-dot" style="background:#16A34A"></span><span class="lp-legend-label">Power User</span>
                  <span class="lp-legend-dot" style="background:#F59E0B"></span><span class="lp-legend-label">Active</span>
                  <span class="lp-legend-dot" style="background:#B7131A"></span><span class="lp-legend-label">Silent</span>
                </div>
              </div>
            </div>

            <!-- Section 2: Total Activities -->
            <div class="lp-section">
              <div class="lp-section__header lp-section__header--dark">
                <div class="lp-ic__icon-box">
                  <span class="material-icons lp-ic__icon">show_chart</span>
                </div>
                <div class="lp-section__header-content">
                  <div class="lp-ic__main">
                    <span class="lp-ic__num">172</span>
                    <span class="lp-ic__label">Total Activities</span>
                  </div>
                  <div class="lp-section__header-sub">
                    <p class="lp-ic__sub">Highest: Awareness session · Age group: Young children (6–12 yrs) · Group size: 10–20</p>
                    <div class="lp-ic__trend lp-ic__trend--up">
                      <span class="material-icons lp-ic__trend-icon">north</span>
                      8% growth from last month
                    </div>
                  </div>
                </div>
              </div>
              <div class="lp-act-detail">
                <div class="lp-act-detail__chart">
                  <SubmittedActivitiesOverTime :trendPct="8" :trendUp="true" />
                </div>
                <div class="lp-act-detail__stars">
                  <div class="lp-stars-card">
                    <div class="lp-stars-card__heading-row">
                      <div class="lp-stars-card__heading">Stars Earned</div>
                      <div class="lp-period-select-wrap lp-stars-card__month-select">
                        <select v-model="selectedStarsMonth" class="lp-period-select">
                          <option v-for="m in starsMonthOptions" :key="m" :value="m">{{ m }}</option>
                        </select>
                        <svg class="lp-period-caret" fill="currentColor" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5z"/></svg>
                      </div>
                    </div>
                    <div class="lp-stars-card__sub">{{ selectedStarsMonth }} - {{ starsThisMonth }}/4 stars</div>
                    <img :src="`/star${starsThisMonth}.png`" :alt="`${starsThisMonth} stars`" class="lp-stars-card__img" />
                  </div>
                </div>
              </div>
            </div>

            <!-- Section 3: Sessions this Month -->
            <div class="lp-section">
              <div class="lp-section__header lp-section__header--dark">
                <div class="lp-ic__icon-box">
                  <span class="material-icons lp-ic__icon">schedule</span>
                </div>
                <div class="lp-section__header-content">
                  <div class="lp-ic__main">
                    <span class="lp-ic__num">28</span>
                    <span class="lp-ic__label">Sessions this Month</span>
                  </div>
                  <div class="lp-section__header-sub">
                    <p class="lp-ic__sub">Avg session duration: 12 min · Longest session yet: 47 min</p>
                    <div class="lp-ic__trend lp-ic__trend--up">
                      <span class="material-icons lp-ic__trend-icon">north</span>
                      12% growth from last month
                    </div>
                  </div>
                </div>
              </div>
              <div class="lp-chart-block lp-chart-block--in-section">
                <div class="lp-chart-block__header">
                  <div class="lp-sessions-toggles">
                    <button
                      v-for="m in (['total-duration','chat-count','avg-duration'] as SessionMetric[])"
                      :key="m"
                      class="lp-metric-btn"
                      :class="{ 'lp-metric-btn--active': sessionsMetric === m }"
                      @click="sessionsMetric = m"
                    >{{ METRIC_CONFIG[m].label }}</button>
                  </div>
                  <div class="lp-period-controls">
                    <div class="lp-period-select-wrap">
                      <select v-model="sessionsPeriod" class="lp-period-select">
                        <option value="this-week">This week</option>
                        <option value="last-week">Last week</option>
                        <option value="1-month">1 month</option>
                        <option value="3-months" disabled>3 months</option>
                        <option value="1-year" disabled>1 year</option>
                        <option value="custom">Custom</option>
                      </select>
                      <svg class="lp-period-caret" fill="currentColor" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5z"/></svg>
                    </div>
                    <template v-if="sessionsPeriod === 'custom'">
                      <input type="date" v-model="sessionsDateFrom" class="lp-date-input" :min="DATE_BOUND_MIN" :max="sessionsDateTo || DATE_BOUND_MAX" />
                      <span class="lp-date-dash">—</span>
                      <input type="date" v-model="sessionsDateTo" class="lp-date-input" :min="sessionsDateFrom || DATE_BOUND_MIN" :max="DATE_BOUND_MAX" />
                    </template>
                  </div>
                </div>
                <div class="lp-chart-block__body">
                  <div class="lp-chart-row">
                    <div class="lp-y-axis">
                      <div class="lp-y-arrowhead"></div>
                      <div class="lp-y-line"></div>
                      <span class="lp-y-text">{{ sessionsYLabel }}</span>
                    </div>
                    <div class="lp-chart-col">
                      <LineChart :labels="sessionsActiveData.labels" :datasets="sessionsLineDatasets" :height="220" />
                    </div>
                  </div>
                  <div class="lp-x-axis">
                    <span class="lp-x-text">Time period</span>
                    <div class="lp-x-line"></div>
                    <div class="lp-x-arrowhead"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Section 4: Features Used -->
            <div class="lp-section">
              <div class="lp-section__header lp-section__header--dark">
                <div class="lp-ic__icon-box">
                  <span class="material-icons lp-ic__icon">dashboard</span>
                </div>
                <div class="lp-section__header-content">
                  <div class="lp-ic__main">
                    <span class="lp-ic__num">4</span>
                    <span class="lp-ic__label">/ 7&nbsp;&nbsp;Features used</span>
                  </div>
                  <div class="lp-section__header-sub">
                    <p class="lp-ic__sub">Activity Ideas · Submit Activities · Share your experience · Digital Support</p>
                  </div>
                </div>
              </div>
              <div class="lp-chart-block lp-chart-block--in-section">
                <div class="lp-chart-block__header">
                  <span class="lp-chart-block__title">Session count by feature</span>
                  <div class="lp-period-controls">
                    <div class="lp-period-select-wrap">
                      <select v-model="featuresPeriod" class="lp-period-select">
                        <option value="this-week">This week</option>
                        <option value="last-week">Last week</option>
                        <option value="1-month">1 month</option>
                        <option value="3-months" disabled>3 months</option>
                        <option value="1-year" disabled>1 year</option>
                        <option value="custom">Custom</option>
                      </select>
                      <svg class="lp-period-caret" fill="currentColor" viewBox="0 0 24 24"><path d="M7 10l5 5 5-5z"/></svg>
                    </div>
                    <template v-if="featuresPeriod === 'custom'">
                      <input type="date" v-model="featuresDateFrom" class="lp-date-input" :min="DATE_BOUND_MIN" :max="featuresDateTo || DATE_BOUND_MAX" />
                      <span class="lp-date-dash">—</span>
                      <input type="date" v-model="featuresDateTo" class="lp-date-input" :min="featuresDateFrom || DATE_BOUND_MIN" :max="DATE_BOUND_MAX" />
                    </template>
                  </div>
                </div>
                <div class="lp-chart-block__body">
                  <div class="lp-chart-row">
                    <div class="lp-y-axis">
                      <div class="lp-y-arrowhead"></div>
                      <div class="lp-y-line"></div>
                      <span class="lp-y-text">Session count</span>
                    </div>
                    <div class="lp-chart-col">
                      <BarChart
                        :labels="FEATURE_LABELS"
                        :datasets="featuresBarDatasets"
                        :height="260"
                        :options="featuresChartOptions"
                        :plugins="[featAvgDurPlugin]"
                      />
                      <div class="lp-features-avg-note">Numbers above bars = avg session duration (min)</div>
                    </div>
                  </div>
                  <div class="lp-x-axis">
                    <span class="lp-x-text">Feature</span>
                    <div class="lp-x-line"></div>
                    <div class="lp-x-arrowhead"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Section 5: Ideas to Activities -->
            <div class="lp-section">
              <div class="lp-section__header lp-section__header--dark">
                <div class="lp-ic__icon-box">
                  <span class="material-icons lp-ic__icon">task_alt</span>
                </div>
                <div class="lp-section__header-content">
                  <div class="lp-ic__main">
                    <span class="lp-ic__num">82</span>
                    <span class="lp-ic__label">Ideas Explored</span>
                  </div>
                  <div class="lp-section__header-sub">
                    <p class="lp-ic__sub">32 downloaded · 39% download rate</p>
                  </div>
                </div>
              </div>
              <div class="lp-ideas-grid">
                <div class="lp-ideas-block">
                  <span class="lp-ideas-block__label">Explored</span>
                  <span class="lp-ideas-block__total">82</span>
                  <span class="lp-ideas-block__month">12 this month</span>
                </div>
                <div class="lp-ideas-block">
                  <span class="lp-ideas-block__label">Downloaded</span>
                  <span class="lp-ideas-block__total">32</span>
                  <span class="lp-ideas-block__month">8 this month</span>
                </div>
                <div class="lp-ideas-block lp-ideas-block--pct">
                  <span class="lp-ideas-block__label">Explored → Downloaded</span>
                  <span class="lp-ideas-block__pct">39%</span>
                  <span class="lp-ideas-block__month">of explored ideas downloaded</span>
                </div>
              </div>
            </div>

          </div><!-- /lp-progress-wrap__body -->
        </div><!-- /lp-progress-wrap -->

      </main>
    </div><!-- /lp-body -->
  </div><!-- /lp-root -->
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&display=swap');

.lp-root *::-webkit-scrollbar       { width: 6px; }
.lp-root *::-webkit-scrollbar-track { background: rgba(255,255,255,0.8); border-radius: 50px; }
.lp-root *::-webkit-scrollbar-thumb { background: #075e54; border-radius: 50px; }
.lp-root *::-webkit-scrollbar-thumb:hover { background: #075e54; }
</style>

<style scoped>
/* ── Root ──────────────────────────────────────────────────────────── */
.lp-root {
  display: flex; flex-direction: column; height: 100vh; overflow: hidden;
  background: #ece5dd; font-family: 'Noto Sans', sans-serif;
}
.lp-spacer { flex: 1 0 0; min-width: 0; }

/* ── Accessibility Bar ─────────────────────────────────────────────── */
.lp-access-bar {
  background: #075e54; display: flex; align-items: center;
  justify-content: space-between; padding: 0 24px; height: 41px; flex-shrink: 0;
}
.lp-access-bar__left  { display: flex; align-items: center; gap: 12px; }
.lp-access-bar__flag  { font-size: 18px; }
.lp-access-bar__gov   { display: flex; align-items: center; gap: 4px; }
.lp-access-bar__gov-link { color: white; font-size: 14px; font-weight: 500; text-decoration: none; white-space: nowrap; }
.lp-access-bar__gov-link:hover { text-decoration: underline; }
.lp-access-bar__ext-icon { font-size: 12px; line-height: 1; color: white; opacity: 0.7; }
.lp-access-bar__right { display: flex; align-items: center; gap: 24px; }
.lp-access-bar__skip  { color: white; font-size: 14px; font-weight: 500; }
.lp-access-bar__sep   { width: 1px; height: 20px; background: rgba(255,255,255,0.3); }
.lp-access-bar__font-size { display: flex; align-items: center; gap: 8px; color: white; }
.lp-access-bar__font-sm { font-size: 14px; opacity: 0.6; }
.lp-access-bar__font-md { font-size: 14px; }
.lp-access-bar__font-lg { font-size: 16px; }
.lp-access-bar__theme { font-size: 16px; color: white; cursor: pointer; }
.lp-access-bar__more  { display: flex; align-items: center; gap: 8px; color: white; cursor: pointer; }
.lp-access-bar__more-text { font-size: 14px; font-weight: 500; }

/* ── Header ────────────────────────────────────────────────────────── */
.lp-header {
  background: white; border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center; gap: 48px; padding: 12px 24px; flex-shrink: 0;
}
.lp-header__logo      { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
.lp-header__logo-icon {
  background: #25d366; width: 32px; height: 32px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700; flex-shrink: 0;
}
.lp-header__logo-text  { display: flex; flex-direction: column; gap: 1px; }
.lp-header__logo-title { color: #212121; font-size: 15px; font-weight: 600; }
.lp-header__logo-sub   { color: #757575; font-size: 14px; }
.lp-header__nav        { display: flex; align-items: center; gap: 28px; flex-shrink: 0; }
.lp-header__nav-link   { color: #757575; font-size: 14px; font-weight: 500; cursor: pointer; }
.lp-header__nav-link:hover { color: #212121; }
.lp-header__admin      { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.lp-header__admin-label { color: #757575; font-size: 14px; white-space: pre; }
.lp-header__avatar {
  background: #075e54; width: 32px; height: 32px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700; flex-shrink: 0;
}

/* ── Body ──────────────────────────────────────────────────────────── */
.lp-body { display: flex; flex: 1 1 0; min-height: 0; overflow: hidden; }

/* ── Sidebar ───────────────────────────────────────────────────────── */
.lp-sidebar {
  background: white; border-right: 1px solid #e5e7eb;
  width: 240px; flex-shrink: 0;
  display: flex; flex-direction: column;
  padding: 0 8px 16px; overflow-y: auto;
  transition: width 0.2s ease; gap: 2px;
}
.lp-sidebar--collapsed { width: 56px; padding: 0 4px 16px; }

.lp-sidebar__header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 16px 12px 12px; border-bottom: 1px solid #e5e7eb; flex-shrink: 0;
}
.lp-sidebar--collapsed .lp-sidebar__header { justify-content: center; padding: 16px 8px 12px; }
.lp-sidebar__header-title { color: #212121; font-size: 14px; font-weight: 500; }
.lp-sidebar__toggle {
  background: none; border: none; cursor: pointer; padding: 2px;
  color: #757575; font-size: 18px; line-height: 1;
}
.lp-sidebar__toggle:hover { color: #212121; }

.lp-sidebar__item {
  display: flex; align-items: center; gap: 10px; padding: 0 10px;
  height: 40px; border-radius: 6px; cursor: pointer; flex-shrink: 0;
}
.lp-sidebar__item:hover:not(.lp-sidebar__item--active) { background: #f3f4f6; }
.lp-sidebar__item--active { background: #075e54; }

.lp-sidebar--collapsed .lp-sidebar__item { justify-content: center; padding: 0; }

.lp-sidebar__ov-icon  { font-size: 18px; color: #9ca3af; flex-shrink: 0; }
.lp-sidebar__emoji    { font-size: 16px; width: 20px; text-align: center; flex-shrink: 0; }
.lp-sidebar__label    { color: #757575; font-size: 14px; flex: 1; white-space: nowrap; overflow: hidden; }
.lp-sidebar__label--white { color: white; font-weight: 600; }
.lp-sidebar__dot      { width: 6px; height: 6px; background: #b7131a; border-radius: 3px; flex-shrink: 0; }

/* ── Main ──────────────────────────────────────────────────────────── */
.lp-main {
  flex: 1 1 0; min-width: 0; background: #ece5dd;
  padding: 20px 24px 24px; overflow-y: auto;
  display: flex; flex-direction: column; gap: 16px;
}

/* ── Identity Block ────────────────────────────────────────────────── */
.lp-identity {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.06);
  display: flex; flex-direction: column; flex-shrink: 0;
}

.lp-id-top {
  display: flex; align-items: center; gap: 16px; flex-wrap: wrap;
  padding: 18px 20px; border-bottom: 1px solid #e5e7eb;
}

.lp-id-avatar {
  width: 52px; height: 52px; border-radius: 50%; background: #075e54;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 18px; font-weight: 700; flex-shrink: 0;
}

.lp-id-namestack { display: flex; flex-direction: column; gap: 4px; }
.lp-id-name      { color: #212121; font-size: 22px; font-weight: 600; line-height: 1; }
.lp-id-loc       { display: flex; align-items: center; gap: 5px; flex-wrap: wrap; }
.lp-id-loc span  { color: #757575; font-size: 14px; font-weight: 500; }
.lp-id-dot       { color: #9ca3af; }

.lp-id-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; flex-shrink: 0; }
.lp-id-badge {
  background: #d4e7cf; color: #075e54;
  font-size: 14px; font-weight: 600; border-radius: 20px; padding: 6px 10px;
  white-space: nowrap;
}
.lp-id-meta__text { color: #757575; font-size: 14px; white-space: nowrap; }

.lp-id-stats {
  display: flex; align-items: stretch; height: 60px; padding: 0 20px;
}
.lp-id-stat {
  display: flex; flex-direction: column; justify-content: center; gap: 2px;
  flex: 1; min-width: 0;
}
.lp-id-stat--border { border-left: 1px solid #e5e7eb; padding-left: 16px; }
.lp-id-stat__label { color: #757575; font-size: 12px; font-weight: 500; text-transform: uppercase; letter-spacing: 0.3px; white-space: nowrap; }
.lp-id-stat__value { color: #212121; font-size: 14px; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

/* ── Librarian Progress wrap ───────────────────────────────────────── */
.lp-progress-wrap {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex; flex-direction: column; flex-shrink: 0;
}
.lp-progress-wrap__header {
  border-bottom: 1px solid #e5e7eb; padding: 12px 16px; flex-shrink: 0;
}
.lp-progress-wrap__title { color: #212121; font-size: 14px; font-weight: 600; }
.lp-progress-wrap__body  { display: flex; flex-direction: column; gap: 16px; padding: 20px; }

/* ── Row layouts ───────────────────────────────────────────────────── */
.lp-row3 { display: flex; gap: 20px; }
.lp-row3 > .lp-ic { flex: 1; min-width: 0; }

.lp-row2 { display: flex; gap: 16px; }
.lp-row2 > .lp-ic { flex: 1; min-width: 0; }

/* ── Insight card ──────────────────────────────────────────────────── */
.lp-ic {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.08);
  padding: 20px; display: flex; flex-direction: column; gap: 10px;
  cursor: pointer;
  outline: none;
  transition: box-shadow 0.15s, transform 0.15s;
}
.lp-ic:hover {
  box-shadow: 0 6px 16px 0 rgba(0,0,0,0.13);
  transform: translateY(-1px);
}
.lp-ic:active {
  transform: translateY(0);
  box-shadow: 0 2px 8px 0 rgba(0,0,0,0.1);
}
.lp-ic--selected {
  box-shadow: 0 0 0 2px #075e54, 0 6px 16px 0 rgba(7,94,84,0.15);
  background: #f0faf8;
}
.lp-ic--selected:hover {
  box-shadow: 0 0 0 2px #075e54, 0 8px 20px 0 rgba(7,94,84,0.2);
}

/* ── Detail panel slide-down transition ───────────────────────────── */
.lp-detail-enter-active,
.lp-detail-leave-active {
  transition: opacity 0.2s ease, max-height 0.35s ease;
  max-height: 1200px;
  overflow: hidden;
}
.lp-detail-enter-from,
.lp-detail-leave-to {
  opacity: 0;
  max-height: 0;
}

.lp-ic__icon-box {
  width: 36px; height: 36px; border-radius: 8px;
  background: #e8f5f2; display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.lp-ic__icon { font-size: 20px; color: #075e54; }

.lp-ic__main  { display: flex; align-items: center; gap: 12px; }
.lp-ic__num   { color: #212121; font-size: clamp(24px, 3vw, 38px); font-weight: 600; line-height: 1; flex-shrink: 0; }
.lp-ic__label { color: #757575; font-size: clamp(16px, 2vw, 22px); font-weight: 500; line-height: 1.2; flex: 1; min-width: 0; }

.lp-ic__sub   { color: #757575; font-size: 14px; line-height: normal; margin: 0; }

.lp-ic__trend {
  display: flex; align-items: center; gap: 4px;
  font-size: 14px; font-weight: 500;
}
.lp-ic__trend--up   { color: #16a34a; }
.lp-ic__trend--down { color: #b7131a; }
.lp-ic__trend-icon  { font-size: 16px; line-height: 1; }

.lp-ic__details { display: flex; flex-direction: column; gap: 4px; }
.lp-ic__detail-row { display: flex; gap: 10px; align-items: flex-start; }
.lp-ic__detail-key { color: #757575; font-size: 14px; font-weight: 500; white-space: nowrap; }
.lp-ic__detail-val { color: #212121; font-size: 14px; font-weight: 600; }

.lp-ic__list {
  display: flex; flex-direction: column; gap: 2px;
  color: #757575; font-size: 14px;
}

/* ── Chart block ───────────────────────────────────────────────────── */
.lp-chart-block {
  border: 1px solid #e5e7eb; border-radius: 8px;
  display: flex; flex-direction: column; overflow: hidden;
}
.lp-chart-block__header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 12px 16px; border-bottom: 1px solid #e5e7eb;
}
.lp-chart-block__title { color: #212121; font-size: 17px; font-weight: 600; }
.lp-chart-block__body { padding: 16px; display: flex; flex-direction: column; gap: 0; }
.lp-chart-row { display: flex; align-items: stretch; gap: 4px; }
.lp-y-axis { display: flex; flex-direction: column; align-items: center; width: 24px; flex-shrink: 0; }
.lp-y-arrowhead { width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-bottom: 8px solid #212121; flex-shrink: 0; }
.lp-y-line { flex: 1; width: 1.5px; background: #212121; }
.lp-y-text { font-size: 12px; font-weight: 500; color: #212121; writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; flex-shrink: 0; padding-bottom: 4px; }
.lp-chart-col { flex: 1; min-width: 0; }
.lp-x-axis { display: flex; align-items: center; gap: 6px; padding-left: 28px; padding-top: 4px; padding-bottom: 8px; }
.lp-x-text { font-size: 12px; font-weight: 500; color: #212121; flex-shrink: 0; }
.lp-x-line { flex: 1; height: 1.5px; background: #212121; }
.lp-x-arrowhead { width: 0; height: 0; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-left: 8px solid #212121; flex-shrink: 0; }

/* Period controls (dropdown + optional date inputs) */
.lp-period-controls {
  display: flex; align-items: center; gap: 8px; flex-shrink: 0;
}
.lp-period-select-wrap {
  position: relative; display: flex; align-items: center;
  border: 1px solid #c6c6c6; border-radius: 8px; padding: 0 8px 0 10px;
  flex-shrink: 0;
}
.lp-period-select {
  appearance: none; border: none; background: transparent; outline: none;
  font-size: 14px; color: #212121; font-family: 'Noto Sans', sans-serif;
  cursor: pointer; padding: 5px 20px 5px 0;
}
.lp-period-caret {
  position: absolute; right: 4px; top: 50%; transform: translateY(-50%);
  width: 16px; height: 16px; color: #212121; pointer-events: none;
}
.lp-date-input {
  border: 1px solid #c6c6c6; border-radius: 8px;
  padding: 5px 10px; font-size: 14px; color: #212121;
  font-family: 'Noto Sans', sans-serif; outline: none; cursor: pointer; flex-shrink: 0;
}
.lp-date-input:focus { border-color: #075e54; }
.lp-date-dash { color: #9ca3af; font-size: 14px; }

/* Chart legend */
.lp-chart-legend {
  display: flex; align-items: center; gap: 16px; padding: 8px 16px 12px;
}
.lp-legend-dot   { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
.lp-legend-label { color: #757575; font-size: 14px; }

/* ── Activities detail panel ───────────────────────────────────────── */
.lp-act-detail {
  display: flex;
  gap: 16px;
  align-items: stretch;
}
.lp-act-detail__chart {
  flex: 3;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.lp-act-detail__chart > * {
  flex: 1;
}
.lp-act-detail__stars {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}
.lp-stars-card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  padding: 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: flex-start;
  flex: 1;
  box-sizing: border-box;
}
.lp-stars-card__heading-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  width: 100%;
}
.lp-stars-card__heading {
  color: #212121;
  font-size: 14px;
  font-weight: 700;
}
.lp-stars-card__month-select {
  flex-shrink: 0;
}
.lp-stars-card__sub {
  color: #757575;
  font-size: 14px;
}
.lp-stars-card__img {
  width: 100%;
  max-width: 180px;
  object-fit: contain;
  margin-top: 8px;
}

/* ── Ideas row ─────────────────────────────────────────────────────── */
.lp-ideas-row { display: flex; align-items: flex-end; justify-content: space-between; }
.lp-ideas-stat { display: flex; flex-direction: column; align-items: center; gap: 2px; }
.lp-ideas-stat__num   { color: #212121; font-size: 28px; font-weight: 600; line-height: 1; }
.lp-ideas-stat__label { color: #757575; font-size: 14px; }

/* ── Progress sections (converted cards) ───────────────────────────── */
.lp-section {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex; flex-direction: column;
  overflow: hidden; flex-shrink: 0;
}
.lp-section__header {
  display: flex; align-items: flex-start;
  gap: 16px; padding: 20px;
}
.lp-section__header-content {
  display: flex; flex-direction: column;
  gap: 10px; flex: 1; min-width: 0;
}
.lp-section__header-sub {
  display: flex; align-items: center;
  gap: 24px; flex-wrap: wrap;
}
.lp-chart-block--in-section {
  border: none; border-radius: 0;
  border-top: 1px solid #e5e7eb;
}

/* ── Dark section header variant ───────────────────────────────────── */
.lp-section__header--dark {
  background: #075e54;
  border-radius: 10px 10px 0 0;
}
.lp-section__header--dark .lp-ic__icon-box { background: rgba(255,255,255,0.15); }
.lp-section__header--dark .lp-ic__icon     { color: white; }
.lp-section__header--dark .lp-ic__num      { color: white; }
.lp-section__header--dark .lp-ic__label    { color: rgba(255,255,255,0.85); }
.lp-section__header--dark .lp-ic__sub      { color: rgba(255,255,255,0.7); }
.lp-section__header--dark .lp-ic__trend--up { color: #dcf8c6; }
.lp-section__header--dark .lp-ic__trend-icon { color: #dcf8c6; }

/* ── Sessions toggles row (in chart-block header) ──────────────────── */
.lp-sessions-toggles {
  display: flex; gap: 8px; flex-wrap: wrap; align-items: center;
}

/* ── Ideas stats grid ──────────────────────────────────────────────── */
.lp-ideas-grid {
  display: flex; gap: 0; border-top: 1px solid #e5e7eb;
}
.lp-ideas-block {
  flex: 1; display: flex; flex-direction: column; gap: 6px;
  padding: 20px 24px; border-right: 1px solid #e5e7eb;
}
.lp-ideas-block:last-child { border-right: none; }
.lp-ideas-block__label { color: #757575; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.04em; }
.lp-ideas-block__total { color: #212121; font-size: clamp(28px, 3.5vw, 42px); font-weight: 600; line-height: 1; }
.lp-ideas-block__month { color: #757575; font-size: 14px; }
.lp-ideas-block--pct .lp-ideas-block__total { display: none; }
.lp-ideas-block__pct  { color: #075e54; font-size: clamp(28px, 3.5vw, 42px); font-weight: 700; line-height: 1; }

/* ── Metric toggle buttons ─────────────────────────────────────────── */
.lp-metric-toggles {
  display: flex; gap: 8px; padding: 10px 16px;
  border-bottom: 1px solid #e5e7eb; flex-wrap: wrap;
}
.lp-metric-btn {
  border: 1px solid #c6c6c6; border-radius: 20px;
  background: white; color: #757575;
  font-size: 13px; font-family: 'Noto Sans', sans-serif;
  padding: 5px 14px; cursor: pointer; transition: all 0.15s;
  white-space: nowrap;
}
.lp-metric-btn:hover { border-color: #075e54; color: #075e54; }
.lp-metric-btn--active {
  background: #075e54; border-color: #075e54; color: white; font-weight: 600;
}

/* ── Features avg duration note ────────────────────────────────────── */
.lp-features-avg-note {
  color: #9ca3af; font-size: 11px; text-align: center; margin-top: 2px;
}
</style>
