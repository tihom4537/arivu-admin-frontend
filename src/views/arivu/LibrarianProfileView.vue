<script setup lang="ts">
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute } from 'vue-router'
import type { ChartDataset } from 'chart.js'
import BarChart from '@/components/charts/BarChart.vue'
import LineChart from '@/components/charts/LineChart.vue'
import MoreDetailsLink from '@/components/arivu/MoreDetailsLink.vue'
import SubmittedActivitiesOverTime from '@/components/arivu/SubmittedActivitiesOverTime.vue'
import { useArivuUiStore } from '@/stores/arivu-ui'

const route = useRoute()
const librarianName = computed(() => decodeURIComponent(route.params.name as string))
const initials = computed(() =>
  librarianName.value.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
)
const arivuUi = useArivuUiStore()
const { isSidebarCollapsed } = storeToRefs(arivuUi)

type Period = 'this-week' | 'last-week' | '1-month' | '3-months' | '1-year' | 'custom'
const selectedPeriod = ref<Period>('1-month')
const dateFrom = ref('')
const dateTo   = ref('')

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

const isBarChart = computed(() => {
  if (selectedPeriod.value === 'custom') return !customIsLong.value
  return selectedPeriod.value === 'this-week' || selectedPeriod.value === 'last-week' || selectedPeriod.value === '1-month'
})
const chartLabels = computed(() => activeData.value.labels)
const chartValues = computed(() => activeData.value.values)
const chartGran   = computed(() => activeData.value.gran)

const barDatasets = computed<ChartDataset<'bar', number[]>[]>(() => [{
  data: chartValues.value,
  backgroundColor: chartValues.value.map(v => colorFor(v, chartGran.value)),
  borderRadius: 4,
  borderSkipped: false as const,
}])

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

type CardKey = 'messages' | 'activities' | 'sessions' | 'features' | 'ideas'
const selectedCard = ref<CardKey | null>(null)
function toggleCard(key: CardKey) {
  selectedCard.value = selectedCard.value === key ? null : key
}

const starsThisMonth = ref(3)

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
      <div class="lp-header__logo">
        <div class="lp-header__logo-icon">W</div>
        <div class="lp-header__logo-text">
          <span class="lp-header__logo-title">Arivu Mitra</span>
          <span class="lp-header__logo-sub">Admin Dashboard</span>
        </div>
      </div>
      <nav class="lp-header__nav">
        <span class="lp-header__nav-link">Home</span>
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
            <div class="lp-id-stat lp-id-stat--border">
              <span class="lp-id-stat__label">District</span>
              <span class="lp-id-stat__value">Bengaluru Rural</span>
            </div>
          </div>
        </div>

        <!-- Librarian Progress -->
        <div class="lp-progress-wrap">
          <div class="lp-progress-wrap__header">
            <span class="lp-progress-wrap__title">Librarian Progress</span>
          </div>
          <div class="lp-progress-wrap__body">

            <!-- Row 1: 3 equal insight cards -->
            <div class="lp-row3">

              <!-- Avg Messages/Week -->
              <div class="lp-ic" :class="{ 'lp-ic--selected': selectedCard === 'messages' }" @click="toggleCard('messages')" role="button" tabindex="0" @keydown.enter="toggleCard('messages')" @keydown.space.prevent="toggleCard('messages')"
              >
                <div class="lp-ic__icon-box">
                  <span class="material-icons lp-ic__icon">chat</span>
                </div>
                <div class="lp-ic__main">
                  <span class="lp-ic__num">42</span>
                  <span class="lp-ic__label">Avg Messages/Week</span>
                </div>
                <p class="lp-ic__sub">18 messages this week</p>
                <div class="lp-ic__trend lp-ic__trend--up">
                  <span class="material-icons lp-ic__trend-icon">north</span>
                  12% growth from last month
                </div>
                <MoreDetailsLink
                  label="Click for more details"
                  :show-arrow="false"
                  @click.stop="toggleCard('messages')"
                />
              </div>

              <!-- Total Activities -->
              <div class="lp-ic" :class="{ 'lp-ic--selected': selectedCard === 'activities' }" @click="toggleCard('activities')" role="button" tabindex="0" @keydown.enter="toggleCard('activities')" @keydown.space.prevent="toggleCard('activities')"
              >
                <div class="lp-ic__icon-box">
                  <span class="material-icons lp-ic__icon">show_chart</span>
                </div>
                <div class="lp-ic__main">
                  <span class="lp-ic__num">172</span>
                  <span class="lp-ic__label">Total Activities</span>
                </div>
                <p class="lp-ic__sub">Highest activity type</p>
                <div class="lp-ic__details">
                  <div class="lp-ic__detail-row">
                    <span class="lp-ic__detail-key">Activity type:</span>
                    <span class="lp-ic__detail-val">Awareness session</span>
                  </div>
                  <div class="lp-ic__detail-row">
                    <span class="lp-ic__detail-key">Age group:</span>
                    <span class="lp-ic__detail-val">Young children (6–12 years)</span>
                  </div>
                  <div class="lp-ic__detail-row">
                    <span class="lp-ic__detail-key">Group size:</span>
                    <span class="lp-ic__detail-val">10-20 participants</span>
                  </div>
                </div>
                <MoreDetailsLink
                  label="Click for more details"
                  :show-arrow="false"
                  @click.stop="toggleCard('activities')"
                />
              </div>

              <!-- Sessions this Month -->
              <div class="lp-ic" :class="{ 'lp-ic--selected': selectedCard === 'sessions' }" @click="toggleCard('sessions')" role="button" tabindex="0" @keydown.enter="toggleCard('sessions')" @keydown.space.prevent="toggleCard('sessions')"
              >
                <div class="lp-ic__icon-box">
                  <span class="material-icons lp-ic__icon">schedule</span>
                </div>
                <div class="lp-ic__main">
                  <span class="lp-ic__num">28</span>
                  <span class="lp-ic__label">Sessions this Month</span>
                </div>
                <p class="lp-ic__sub">Avg session duration: 12 min</p>
                <p class="lp-ic__sub">Longest session yet: 47 min</p>
                <div class="lp-ic__trend lp-ic__trend--up">
                  <span class="material-icons lp-ic__trend-icon">north</span>
                  12% growth from last month
                </div>
              </div>

            </div><!-- /lp-row3 -->

            <!-- Chart block — shown only when messages card is selected -->
            <Transition name="lp-detail">
            <div v-if="selectedCard === 'messages'" class="lp-chart-block">
              <div class="lp-chart-block__header">
                <span class="lp-chart-block__title">Avg Messages/Week</span>
                <div class="lp-period-controls" @click.stop>
                  <div class="lp-period-select-wrap">
                    <select v-model="selectedPeriod" class="lp-period-select">
                      <option value="this-week">This week</option>
                      <option value="last-week">Last week</option>
                      <option value="1-month">1 month</option>
                      <option value="3-months">3 months</option>
                      <option value="1-year">1 year</option>
                      <option value="custom">Custom</option>
                    </select>
                    <svg class="lp-period-caret" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M7 10l5 5 5-5z"/>
                    </svg>
                  </div>
                  <template v-if="selectedPeriod === 'custom'">
                    <input type="date" v-model="dateFrom" class="lp-date-input" :max="dateTo || undefined" />
                    <span class="lp-date-dash">—</span>
                    <input type="date" v-model="dateTo"   class="lp-date-input" :min="dateFrom || undefined" />
                  </template>
                </div>
              </div>
              <div class="lp-chart-block__body">
                <BarChart  v-if="isBarChart" :labels="chartLabels" :datasets="barDatasets"  :height="220" />
                <LineChart v-else            :labels="chartLabels" :datasets="lineDatasets" :height="220" />
              </div>
              <div class="lp-chart-legend">
                <span class="lp-legend-dot" style="background:#16A34A"></span><span class="lp-legend-label">Power User</span>
                <span class="lp-legend-dot" style="background:#F59E0B"></span><span class="lp-legend-label">Active</span>
                <span class="lp-legend-dot" style="background:#B7131A"></span><span class="lp-legend-label">Silent</span>
              </div>
            </div>
            </Transition>

            <!-- Detail panel — shown only when activities card is selected -->
            <Transition name="lp-detail">
            <div v-if="selectedCard === 'activities'" class="lp-act-detail">
              <!-- Chart: ~75% -->
              <div class="lp-act-detail__chart">
                <SubmittedActivitiesOverTime :trendPct="8" :trendUp="true" />
              </div>
              <!-- Stars: ~25% -->
              <div class="lp-act-detail__stars">
                <div class="lp-stars-card">
                  <div class="lp-stars-card__heading">Stars Earned</div>
                  <div class="lp-stars-card__sub">{{ starsThisMonth }}/4 stars this month</div>
                  <img
                    :src="`/star${starsThisMonth}.png`"
                    :alt="`${starsThisMonth} star${starsThisMonth !== 1 ? 's' : ''}`"
                    class="lp-stars-card__img"
                  />
                </div>
              </div>
            </div>
            </Transition>

            <!-- Row 2: 2 cards -->
            <div class="lp-row2">

              <!-- Features used -->
              <div class="lp-ic" :class="{ 'lp-ic--selected': selectedCard === 'features' }" @click="toggleCard('features')" role="button" tabindex="0" @keydown.enter="toggleCard('features')" @keydown.space.prevent="toggleCard('features')"
              >
                <div class="lp-ic__icon-box">
                  <span class="material-icons lp-ic__icon">dashboard</span>
                </div>
                <div class="lp-ic__main">
                  <span class="lp-ic__num">4</span>
                  <span class="lp-ic__label">/ 7&nbsp;&nbsp;Features used</span>
                </div>
                <div class="lp-ic__list">
                  <span>Activity Ideas</span>
                  <span>Submit Activities</span>
                  <span>Share your experience</span>
                  <span>Digital Support</span>
                </div>
              </div>

              <!-- Ideas to Activities -->
              <div class="lp-ic" :class="{ 'lp-ic--selected': selectedCard === 'ideas' }" @click="toggleCard('ideas')" role="button" tabindex="0" @keydown.enter="toggleCard('ideas')" @keydown.space.prevent="toggleCard('ideas')"
              >
                <div class="lp-ic__icon-box">
                  <span class="material-icons lp-ic__icon">task_alt</span>
                </div>
                <div class="lp-ic__main">
                  <span class="lp-ic__num">5</span>
                  <span class="lp-ic__label">Ideas to Activities</span>
                </div>
                <div class="lp-ideas-row">
                  <div class="lp-ideas-stat">
                    <span class="lp-ideas-stat__num">82</span>
                    <span class="lp-ideas-stat__label">Explored</span>
                  </div>
                  <div class="lp-ideas-stat">
                    <span class="lp-ideas-stat__num">32</span>
                    <span class="lp-ideas-stat__label">Downloaded</span>
                  </div>
                  <div class="lp-ideas-stat">
                    <span class="lp-ideas-stat__num">5</span>
                    <span class="lp-ideas-stat__label">Submitted</span>
                  </div>
                </div>
                <p class="lp-ic__sub">26% of explored ideas submitted</p>
              </div>

            </div><!-- /lp-row2 -->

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
.lp-sidebar__header-title { color: #9ca3af; font-size: 11px; font-weight: 700; letter-spacing: 0.08em; }
.lp-sidebar__toggle {
  background: none; border: 1px solid #e5e7eb; cursor: pointer; padding: 2px 6px;
  color: #757575; border-radius: 4px; font-size: 18px; line-height: 1;
}
.lp-sidebar__toggle:hover { background: #e5e7eb; color: #075e54; border-color: #c6c6c6; }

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
  display: flex; align-items: center; gap: 16px;
  padding: 18px 20px; border-bottom: 1px solid #e5e7eb;
}

.lp-id-avatar {
  width: 52px; height: 52px; border-radius: 50%; background: #075e54;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 18px; font-weight: 700; flex-shrink: 0;
}

.lp-id-namestack { display: flex; flex-direction: column; gap: 4px; }
.lp-id-name      { color: #212121; font-size: 22px; font-weight: 600; line-height: 1; white-space: nowrap; }
.lp-id-loc       { display: flex; align-items: center; gap: 5px; }
.lp-id-loc span  { color: #757575; font-size: 14px; font-weight: 500; white-space: nowrap; }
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
.lp-ic__num   { color: #212121; font-size: 38px; font-weight: 600; line-height: 1; flex-shrink: 0; }
.lp-ic__label { color: #757575; font-size: 22px; font-weight: 500; line-height: 1.2; flex: 1; min-width: 0; }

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
.lp-chart-block__title { color: #212121; font-size: 14px; font-weight: 600; }
.lp-chart-block__body  { padding: 16px; }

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
.lp-stars-card__heading {
  color: #212121;
  font-size: 14px;
  font-weight: 700;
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
</style>
