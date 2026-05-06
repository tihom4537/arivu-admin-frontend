<script setup lang="ts">
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import TalukCard from '@/components/arivu/TalukCard.vue'
import ActivityOverTime from '@/components/arivu/ActivityOverTime.vue'
import LibrarianClassification from '@/components/arivu/LibrarianClassification.vue'
import { useArivuUiStore } from '@/stores/arivu-ui'

const route = useRoute()
const router = useRouter()

const districtName = computed(() => decodeURIComponent(route.params.name as string))

const activeMetricTab = ref<'power' | 'silent'>('power')
const arivuUi = useArivuUiStore()
const { isSidebarCollapsed } = storeToRefs(arivuUi)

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

const bottomLibrarians = [
  { rank: 1,  name: 'Geetha M.',    taluk: 'Kodagu',         msgs: 4  },
  { rank: 2,  name: 'Basava Raj',   taluk: 'Yadgir',         msgs: 8  },
  { rank: 3,  name: 'Shobha K.',    taluk: 'Raichur',        msgs: 11 },
  { rank: 4,  name: 'Ravi Nayak',   taluk: 'Ballari',        msgs: 14 },
  { rank: 5,  name: 'Parvathi S.',  taluk: 'Bidar',          msgs: 17 },
  { rank: 6,  name: 'Murugan R.',   taluk: 'Chamarajanagar', msgs: 19 },
  { rank: 7,  name: 'Suma Hegde',   taluk: 'Ramanagara',     msgs: 22 },
  { rank: 8,  name: 'Irfan M.',     taluk: 'Bagalkot',       msgs: 25 },
  { rank: 9,  name: 'Kiran D.',     taluk: 'Nanjangud',      msgs: 28 },
  { rank: 10, name: 'Anitha R.',    taluk: 'Mandya',         msgs: 31 },
  { rank: 11, name: 'Deepak S.',    taluk: 'Tumkur',         msgs: 34 },
  { rank: 12, name: 'Meera P.',     taluk: 'Hassan',         msgs: 37 },
  { rank: 13, name: 'Vinod K.',     taluk: 'Shimoga',        msgs: 39 },
  { rank: 14, name: 'Nalini G.',    taluk: 'Davangere',      msgs: 42 },
  { rank: 15, name: 'Ramesh B.',    taluk: 'Ballari',        msgs: 44 },
  { rank: 16, name: 'Geeta N.',     taluk: 'Koppal',         msgs: 46 },
  { rank: 17, name: 'Suresh M.',    taluk: 'Gadag',          msgs: 48 },
  { rank: 18, name: 'Lakshmi T.',   taluk: 'Udupi',          msgs: 51 },
  { rank: 19, name: 'Ravi P.',      taluk: 'Mangaluru',      msgs: 53 },
  { rank: 20, name: 'Priya D.',     taluk: 'Belagavi',       msgs: 55 },
]

const topLibrarians = [
  { rank: 1,  name: 'Meena Sharma',  taluk: 'Mysuru',           msgs: 847 },
  { rank: 2,  name: 'Rajesh Kumar',  taluk: 'Nanjangud',        msgs: 623 },
  { rank: 3,  name: 'Priya Devi',    taluk: 'Periyapatna',      msgs: 589 },
  { rank: 4,  name: 'Anand Nair',    taluk: 'Hunsur',           msgs: 512 },
  { rank: 5,  name: 'Lakshmi B.',    taluk: 'Mysuru',           msgs: 487 },
  { rank: 6,  name: 'Suresh Patil',  taluk: 'Nanjangud',        msgs: 453 },
  { rank: 7,  name: 'Kavitha R.',    taluk: 'Heggadadevankote', msgs: 421 },
  { rank: 8,  name: 'Mohan Das',     taluk: 'Mysuru',           msgs: 398 },
  { rank: 9,  name: 'Deepa Hegde',   taluk: 'Hunsur',           msgs: 367 },
  { rank: 10, name: 'Ramesh G.',     taluk: 'Periyapatna',      msgs: 342 },
  { rank: 11, name: 'Sunita Rao',    taluk: 'Mysuru',           msgs: 318 },
  { rank: 12, name: 'Vijay K.',      taluk: 'Nanjangud',        msgs: 295 },
  { rank: 13, name: 'Karthik M.',    taluk: 'Heggadadevankote', msgs: 271 },
  { rank: 14, name: 'Anitha S.',     taluk: 'Mysuru',           msgs: 248 },
  { rank: 15, name: 'Ravi Naik',     taluk: 'Hunsur',           msgs: 225 },
  { rank: 16, name: 'Suma Gowda',    taluk: 'Periyapatna',      msgs: 204 },
  { rank: 17, name: 'Harish P.',     taluk: 'T. Narasipura',    msgs: 187 },
  { rank: 18, name: 'Nirmala T.',    taluk: 'Nanjangud',        msgs: 169 },
  { rank: 19, name: 'Basavraj K.',   taluk: 'Mysuru',           msgs: 152 },
  { rank: 20, name: 'Manjula D.',    taluk: 'Heggadadevankote', msgs: 138 },
]

const displayedUsers = computed(() => activeMetricTab.value === 'power' ? topLibrarians : bottomLibrarians)
const listLabel = computed(() => activeMetricTab.value === 'power' ? 'TOP 20' : 'BOTTOM 20')

const taluks = [
  { name: 'Mysuru',           status: 'healthy'  as const, pct: 88, active: 158, total: 180, avgMsgs: 62, trend: 14  },
  { name: 'Nanjangud',        status: 'healthy'  as const, pct: 72, active: 130, total: 180, avgMsgs: 58, trend: 14  },
  { name: 'Periyapatna',      status: 'moderate' as const, pct: 44, active: 79,  total: 180, avgMsgs: 38, trend: -4  },
  { name: 'Heggadadevankote', status: 'moderate' as const, pct: 58, active: 105, total: 180, avgMsgs: 48, trend: 14  },
  { name: 'Hunsur',           status: 'moderate' as const, pct: 44, active: 79,  total: 180, avgMsgs: 35, trend: -4  },
  { name: 'T. Narasipura',    status: 'low'      as const, pct: 12, active: 22,  total: 180, avgMsgs: 18, trend: -4  },
]

function goToTaluk(name: string) {
  router.push({ name: 'arivu-taluk', params: { name: encodeURIComponent(name) }, query: { district: districtName.value } })
}
</script>

<template>
  <div class="dv-root">

    <!-- ── Accessibility Bar ─────────────────────────────────────── -->
    <div class="dv-access-bar">
      <div class="dv-access-bar__left">
        <span class="dv-access-bar__flag">🇮🇳</span>
        <div class="dv-access-bar__gov">
          <a href="https://www.india.gov.in/" target="_blank" class="dv-access-bar__gov-link">
            Government of India
          </a>
          <span class="material-icons dv-access-bar__ext-icon">open_in_new</span>
        </div>
      </div>
      <div class="dv-access-bar__right">
        <span class="dv-access-bar__skip">Skip to Main Content</span>
        <span class="dv-access-bar__sep"></span>
        <div class="dv-access-bar__font-size">
          <span class="dv-access-bar__font-sm">A-</span>
          <span class="dv-access-bar__font-md">A</span>
          <span class="dv-access-bar__font-lg">A+</span>
        </div>
        <span class="dv-access-bar__sep"></span>
        <span class="dv-access-bar__theme">🎨</span>
        <span class="dv-access-bar__sep"></span>
        <div class="dv-access-bar__more">
          <span>♿</span>
          <span class="dv-access-bar__more-text">More</span>
        </div>
      </div>
    </div>

    <!-- ── App Header Bar ────────────────────────────────────────── -->
    <div class="dv-header">
      <RouterLink to="/arivu" class="dv-header__logo" style="text-decoration:none;">
        <div class="dv-header__logo-icon">W</div>
        <div class="dv-header__logo-text">
          <span class="dv-header__logo-title">Arivu Mitra</span>
          <span class="dv-header__logo-sub">Admin Dashboard</span>
        </div>
      </RouterLink>
      <nav class="dv-header__nav">
        <RouterLink to="/arivu" class="dv-header__nav-link" style="text-decoration:none;">Home</RouterLink>
        <span class="dv-header__nav-link">Settings</span>
        <span class="dv-header__nav-link">Contact</span>
        <span class="dv-header__nav-link">Help</span>
      </nav>
      <div class="dv-spacer"></div>
      <div class="dv-header__admin">
        <span class="dv-header__admin-label">District Admin&nbsp;&nbsp;•&nbsp;&nbsp;Karnataka</span>
        <div class="dv-header__avatar">DA</div>
      </div>
    </div>

    <!-- ── Body ─────────────────────────────────────────────────── -->
    <div class="dv-body">

      <!-- Sidebar -->
      <aside class="dv-sidebar" :class="{ 'dv-sidebar--collapsed': isSidebarCollapsed }">
        <div class="dv-sidebar__header">
          <span v-if="!isSidebarCollapsed" class="dv-sidebar__header-title">MENU</span>
          <button class="dv-sidebar__toggle" :title="isSidebarCollapsed ? 'Expand' : 'Collapse'" @click="arivuUi.toggleSidebar()">
            <span class="material-icons" style="font-size:22px;line-height:1;">{{ isSidebarCollapsed ? 'chevron_right' : 'chevron_left' }}</span>
          </button>
        </div>
        <!-- Overview icon -->
        <RouterLink to="/arivu" class="dv-sidebar__item dv-sidebar__item--border" style="text-decoration:none;">
          <span class="material-icons dv-sidebar__ov-icon">grid_view</span>
          <span v-if="!isSidebarCollapsed" class="dv-sidebar__label dv-sidebar__label--dark">Overview</span>
        </RouterLink>
        <template v-for="item in navItems" :key="item.label">
          <RouterLink
            v-if="item.route"
            :to="item.route"
            class="dv-sidebar__item dv-sidebar__item--border"
            :class="{ 'dv-sidebar__item--active': item.label === 'Librarian Activity' }"
            style="text-decoration:none;"
          >
            <span class="dv-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="dv-sidebar__label" :class="{ 'dv-sidebar__label--white': item.label === 'Librarian Activity' }">{{ item.label }}</span>
          </RouterLink>
          <div v-else class="dv-sidebar__item dv-sidebar__item--border">
            <span class="dv-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="dv-sidebar__label">{{ item.label }}</span>
            <span v-if="item.hasDot && !isSidebarCollapsed" class="dv-sidebar__dot"></span>
          </div>
        </template>
      </aside>

      <!-- Main content -->
      <main class="dv-main">

        <!-- Title + Stats -->
        <div class="dv-title-block">
          <!-- Title row -->
          <div class="dv-title-row">
            <div class="dv-title-row__left">
              <div class="dv-breadcrumb">
                <span class="dv-breadcrumb__state">Karnataka</span>
                <span class="dv-breadcrumb__sep">&rsaquo;</span>
                <span class="dv-breadcrumb__district">{{ districtName }}</span>
              </div>
              <RouterLink to="/arivu/active-librarians" class="dv-general-link">View General</RouterLink>
              <span class="dv-title-row__heading">Active Librarians</span>
            </div>
            <div class="dv-spacer"></div>
            <div class="dv-title-row__actions">
              <div class="dv-health-badge dv-health-badge--healthy">
                <span class="dv-health-badge__dot"></span>
                Healthy District
              </div>
              <div class="dv-month-chip">
                <span class="dv-month-chip__label">April 2026</span>
                <span class="material-icons dv-month-chip__icon">expand_more</span>
              </div>
            </div>
          </div>

          <!-- Stats bar -->
          <div class="dv-stats-bar">
            <div class="dv-stat dv-stat--border">
              <span class="dv-stat__value dv-stat__value--dark">900</span>
              <span class="dv-stat__label">Total Enrolled</span>
              <span class="dv-stat__sub">librarians</span>
            </div>
            <div class="dv-stat dv-stat--border">
              <span class="dv-stat__value dv-stat__value--green">738</span>
              <span class="dv-stat__label">Active Librarians</span>
            </div>
            <div class="dv-stat dv-stat--border">
              <span class="dv-stat__value dv-stat__value--emerald">84 %</span>
              <span class="dv-stat__sub">Active Usage</span>
            </div>
            <div class="dv-stat dv-stat--border">
              <span class="dv-stat__value dv-stat__value--dark">108</span>
              <span class="dv-stat__label">Silent Users</span>
            </div>
            <div class="dv-stat dv-stat--border">
              <span class="dv-stat__value dv-stat__value--red">16 %</span>
              <span class="dv-stat__sub">Inactive Librarians</span>
            </div>
            <div class="dv-stat dv-stat--border">
              <span class="dv-stat__value dv-stat__value--dark">52</span>
              <span class="dv-stat__label">Avg Msgs/Week</span>
              <span class="dv-stat__sub">per librarian</span>
            </div>
            <div class="dv-stat">
              <span class="dv-stat__value dv-stat__value--green">124</span>
              <span class="dv-stat__label">Power Users</span>
              <span class="dv-stat__sub dv-stat__sub--teal">top tier</span>
            </div>
          </div>
        </div>

        <!-- Lower: filter panel + charts -->
        <div class="dv-lower">

          <!-- Filter panel -->
          <div class="dv-filter-panel">
            <div class="dv-filter-panel__header">
              <span class="dv-filter-panel__title">Librarians</span>
            </div>
            <div class="dv-filter-panel__toggle-row">
              <div class="dv-toggle">
                <button
                  class="dv-toggle__btn"
                  :class="activeMetricTab === 'power' ? 'dv-toggle__btn--active' : ''"
                  @click="activeMetricTab = 'power'"
                >Power Users</button>
                <button
                  class="dv-toggle__btn"
                  :class="activeMetricTab === 'silent' ? 'dv-toggle__btn--active' : ''"
                  @click="activeMetricTab = 'silent'"
                >Silent Users</button>
              </div>
            </div>
            <div
              class="dv-filter-panel__list-label"
              :class="activeMetricTab === 'power' ? 'dv-filter-panel__list-label--top' : 'dv-filter-panel__list-label--bottom'"
            >{{ listLabel }}</div>
            <div class="dv-filter-panel__list">
              <div
                v-for="(user, idx) in displayedUsers"
                :key="user.rank"
                class="dv-filter-row"
                :class="idx < displayedUsers.length - 1 ? 'dv-filter-row--border' : ''"
              >
                <div class="dv-filter-row__rank" :class="activeMetricTab === 'power' ? 'dv-filter-row__rank--top' : 'dv-filter-row__rank--bottom'">{{ user.rank }}</div>
                <div class="dv-filter-row__info">
                  <span class="dv-filter-row__name" @click="router.push({ name: 'arivu-librarian', params: { name: user.name } })">{{ user.name }}</span>
                  <span class="dv-filter-row__taluk">{{ user.taluk }}</span>
                </div>
                <div class="dv-filter-row__msgs" :class="activeMetricTab === 'power' ? 'dv-filter-row__msgs--top' : 'dv-filter-row__msgs--bottom'">{{ user.msgs }}</div>
              </div>
            </div>
          </div>

          <!-- Right column -->
          <div class="dv-right-col">

            <!-- Activity Over Time -->
            <ActivityOverTime :context="`${districtName} District`" :trendPct="8" :trendUp="true" />
            <LibrarianClassification :context="`${districtName} District`" />

            <!-- Taluk Distribution -->
            <div class="dv-taluk-section">
              <div class="dv-taluk-section__header">
                <div class="dv-taluk-section__titles">
                  <span class="dv-taluk-section__title">District Distribution</span>
                  <span class="dv-taluk-section__sub">Active librarian % by taluk</span>
                </div>
                <div class="dv-spacer"></div>
                <span class="dv-taluk-section__hint">Click any card to view Taluk Details →</span>
              </div>
              <div class="dv-taluk-section__body">
                <div class="dv-taluk-grid">
                  <TalukCard
                    v-for="t in taluks"
                    :key="t.name"
                    v-bind="t"
                    @click="goToTaluk(t.name)"
                  />
                </div>
              </div>
            </div>

          </div><!-- /dv-right-col -->
        </div><!-- /dv-lower -->
      </main>

    </div><!-- /dv-body -->
  </div><!-- /dv-root -->
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&display=swap');

/* shared custom scrollbar */
.dv-root *::-webkit-scrollbar       { width: 6px; }
.dv-root *::-webkit-scrollbar-track { background: rgba(255,255,255,0.8); border-radius: 50px; }
.dv-root *::-webkit-scrollbar-thumb { background: #075e54; border-radius: 50px; }
.dv-root *::-webkit-scrollbar-thumb:hover { background: #075e54; }
</style>

<style scoped>
/* ── Root ────────────────────────────────────────────────────────────── */
.dv-root {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: #ece5dd;
  font-family: 'Noto Sans', sans-serif;
}
.dv-spacer { flex: 1 0 0; min-width: 0; }

/* ── Accessibility Bar ───────────────────────────────────────────────── */
.dv-access-bar {
  background: #075e54;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 41px;
  flex-shrink: 0;
}
.dv-access-bar__left { display: flex; align-items: center; gap: 12px; }
.dv-access-bar__flag { font-size: 18px; }
.dv-access-bar__gov  { display: flex; align-items: center; gap: 4px; }
.dv-access-bar__gov-link {
  color: white; font-size: 14px; font-weight: 500; text-decoration: none; white-space: nowrap;
}
.dv-access-bar__gov-link:hover { text-decoration: underline; }
.dv-access-bar__ext-icon { font-size: 12px; line-height: 1; color: white; opacity: 0.7; }

.dv-access-bar__right { display: flex; align-items: center; gap: 24px; }
.dv-access-bar__skip  { color: white; font-size: 14px; font-weight: 500; }
.dv-access-bar__sep   { width: 1px; height: 20px; background: rgba(255,255,255,0.3); }
.dv-access-bar__font-size { display: flex; align-items: center; gap: 8px; color: white; }
.dv-access-bar__font-sm { font-size: 14px; opacity: 0.6; }
.dv-access-bar__font-md { font-size: 14px; }
.dv-access-bar__font-lg { font-size: 16px; }
.dv-access-bar__theme   { font-size: 16px; color: white; cursor: pointer; }
.dv-access-bar__more    { display: flex; align-items: center; gap: 8px; color: white; cursor: pointer; }
.dv-access-bar__more-text { font-size: 14px; font-weight: 500; }

/* ── Header ──────────────────────────────────────────────────────────── */
.dv-header {
  background: white;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  gap: 48px;
  padding: 12px 24px;
  flex-shrink: 0;
}
.dv-header__logo { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
.dv-header__logo-icon {
  background: #25d366;
  width: 32px; height: 32px;
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700; flex-shrink: 0;
}
.dv-header__logo-text  { display: flex; flex-direction: column; gap: 1px; }
.dv-header__logo-title { color: #212121; font-size: 15px; font-weight: 600; }
.dv-header__logo-sub   { color: #757575; font-size: 14px; }

.dv-header__nav { display: flex; align-items: center; gap: 28px; flex-shrink: 0; }
.dv-header__nav-link { color: #757575; font-size: 14px; font-weight: 500; cursor: pointer; }
.dv-header__nav-link:hover { color: #212121; }

.dv-header__admin { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.dv-header__admin-label { color: #757575; font-size: 14px; white-space: pre; }
.dv-header__avatar {
  background: #075e54;
  width: 32px; height: 32px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700; flex-shrink: 0;
}

/* ── Body ────────────────────────────────────────────────────────────── */
.dv-body { display: flex; flex: 1 1 0; min-height: 0; overflow: hidden; }

/* ── Sidebar ─────────────────────────────────────────────────────────── */
.dv-sidebar {
  background: white;
  border-right: 1px solid #e5e7eb;
  width: 240px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0 12px 16px;
  overflow-y: auto;
  height: 100%;
  transition: width 0.2s ease;
}
.dv-sidebar--collapsed { width: 56px; padding: 0 6px 16px; }

.dv-sidebar__header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 4px 10px;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 4px;
  flex-shrink: 0;
}
.dv-sidebar__header-title { color: #212121; font-size: 14px; font-weight: 500; }
.dv-sidebar__toggle {
  border: none;
  background: transparent;
  cursor: pointer;
  color: #757575;
  font-size: 18px;
  line-height: 1;
  flex-shrink: 0;
}
.dv-sidebar__toggle:hover { color: #212121; }

.dv-sidebar__item {
  display: flex; align-items: center; gap: 10px;
  padding: 10px 12px; border-radius: 8px; cursor: pointer;
}
.dv-sidebar__item--active { background: #075e54; }
.dv-sidebar__item--border { border-bottom: 1px solid #c6c6c6; }
.dv-sidebar__item--border:hover:not(.dv-sidebar__item--active) { background: #f9fafb; }

.dv-sidebar__ov-icon { font-size: 18px; line-height: 1; flex-shrink: 0; color: black; }
.dv-sidebar__emoji   { font-size: 16px; width: 21px; text-align: center; flex-shrink: 0; }
.dv-sidebar__label   { color: #757575; font-size: 14px; flex: 1 1 0; }
.dv-sidebar__label--dark { color: #212121; font-weight: 500; }
.dv-sidebar__label--white { color: white; font-weight: 600; }
.dv-sidebar__dot     { width: 6px; height: 6px; background: #b7131a; border-radius: 3px; flex-shrink: 0; }

/* ── Main content ────────────────────────────────────────────────────── */
.dv-main {
  flex: 1 1 0;
  min-width: 0;
  background: #ece5dd;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  overflow-y: auto;
}

/* ── Title block ─────────────────────────────────────────────────────── */
.dv-title-block { display: flex; flex-direction: column; flex-shrink: 0; }

.dv-title-row {
  background: white;
  border-bottom: 1px solid #e5e7eb;
  border-radius: 8px 8px 0 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 20px 12px;
}
.dv-title-row__left { display: flex; flex-direction: column; gap: 4px; }

.dv-breadcrumb { display: flex; align-items: center; gap: 6px; }
.dv-breadcrumb__state    { color: #075e54; font-size: 14px; font-weight: 500; cursor: pointer; }
.dv-breadcrumb__state:hover { text-decoration: underline; }
.dv-breadcrumb__sep      { color: #9ca3af; font-size: 14px; }
.dv-breadcrumb__district { color: #212121; font-size: 14px; font-weight: 600; }

.dv-general-link { color: #075e54; font-size: 14px; font-weight: 500; text-decoration: underline; text-underline-offset: 3px; }
.dv-general-link:hover { color: #075e54; }
.dv-title-row__heading { color: #212121; font-size: 22px; font-weight: 700; }

.dv-title-row__actions { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }

/* Health badge */
.dv-health-badge {
  display: flex; align-items: center; gap: 6px;
  border-radius: 20px;
  padding: 5px 12px;
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}
.dv-health-badge--healthy  { background: #f0fdf4; color: #16a34a; border: 1px solid #bbf7d0; }
.dv-health-badge--moderate { background: #fffbeb; color: #f59e0b; border: 1px solid #fde68a; }
.dv-health-badge--low      { background: #fef2f2; color: #b7131a; border: 1px solid #fecaca; }

.dv-health-badge__dot {
  width: 7px; height: 7px; border-radius: 50%;
  background: currentColor;
  flex-shrink: 0;
}

/* Month chip */
.dv-month-chip {
  display: flex; align-items: center; gap: 4px;
  border: 1px solid #c6c6c6; border-radius: 8px;
  padding: 6px 8px 6px 12px; cursor: pointer; flex-shrink: 0;
}
.dv-month-chip:hover { background: #f9fafb; }
.dv-month-chip__label { color: #212121; font-size: 14px; }
.dv-month-chip__icon  { font-size: 18px; line-height: 1; color: #212121; }

/* Stats bar */
.dv-stats-bar {
  background: white;
  border-radius: 0 0 8px 8px;
  display: flex;
  box-shadow: 0 1px 3px 0 rgba(0,0,0,0.06);
  overflow-x: auto;
}
.dv-stat {
  flex: 1 0 0; min-width: 120px;
  display: flex; flex-direction: column; align-items: center; gap: 2px;
  padding: 12px 16px;
}
.dv-stat--border { border-right: 1px solid #e5e7eb; }

.dv-stat__value          { font-size: clamp(14px, 1.5vw, 20px); font-weight: 700; line-height: 1; }
.dv-stat__value--dark    { color: #212121; }
.dv-stat__value--green   { color: #075e54; }
.dv-stat__value--emerald { color: #16a34a; }
.dv-stat__value--red     { color: #b7131a; }
.dv-stat__label { color: #757575; font-size: clamp(11px, 1.2vw, 14px); font-weight: 500; }
.dv-stat__sub   { color: #757575; font-size: clamp(11px, 1.2vw, 14px); }
.dv-stat__sub--teal { color: #075e54; font-weight: 600; }

/* ── Lower section ───────────────────────────────────────────────────── */
.dv-lower { display: flex; gap: 16px; flex-shrink: 0; }

/* ── Filter panel ────────────────────────────────────────────────────── */
.dv-filter-panel {
  background: white;
  border-radius: 8px;
  width: 270px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.dv-filter-panel__header {
  border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center;
  padding: 12px 8px 12px 12px;
  flex-shrink: 0;
}
.dv-filter-panel__title    { flex: 1; color: #212121; font-size: 14px; font-weight: 700; }

.dv-filter-panel__toggle-row {
  border-bottom: 1px solid #e5e7eb;
  padding: 12px 8px 12px 12px;
  flex-shrink: 0;
}
.dv-filter-panel__list-label {
  font-size: 14px; font-weight: 700; letter-spacing: 1px;
  padding: 8px 12px 4px;
  flex-shrink: 0;
}
.dv-filter-panel__list-label--top    { color: #16a34a; }
.dv-filter-panel__list-label--bottom { color: #b7131a; }
.dv-filter-panel__list {
  flex: 1 1 0;
  min-height: 0;
  overflow-y: auto;
}

/* Toggle */
.dv-toggle { display: flex; background: #f3f4f6; border-radius: 20px; padding: 2px; flex: 1; }
.dv-toggle__btn {
  flex: 1; border: none; background: transparent; border-radius: 18px;
  padding: 4px 8px; font-size: 14px; color: #757575; font-weight: 400;
  cursor: pointer; font-family: 'Noto Sans', sans-serif; transition: all 0.15s;
}
.dv-toggle__btn:not(.dv-toggle__btn--active):hover { background: #f0faf8; }
.dv-toggle__btn--active {
  background: white;
  box-shadow: 0 1px 2px 0 rgba(0,0,0,0.08);
  color: #075e54; font-weight: 700;
}

/* Filter rows */
.dv-filter-row { display: flex; align-items: center; gap: 6px; padding: 6px 12px; }
.dv-filter-row--border { border-bottom: 1px solid #e5e7eb; }

.dv-filter-row__rank {
  font-size: 14px; font-weight: 700;
  padding: 2px 6px; border-radius: 3px; flex-shrink: 0;
}
.dv-filter-row__rank--top    { background: #f0fdf4; color: #16a34a; }
.dv-filter-row__rank--bottom { background: #fef2f2; color: #b7131a; }
.dv-filter-row__info { display: flex; flex-direction: column; gap: 1px; flex: 1; min-width: 0; }
.dv-filter-row__name {
  color: #212121; font-size: 14px; font-weight: 500;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  cursor: pointer;
}
.dv-filter-row__name:hover { color: #075e54; text-decoration: underline; text-underline-offset: 2px; }
.dv-filter-row__taluk { color: #757575; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dv-filter-row__msgs {
  font-size: 14px; font-weight: 700;
  padding: 2px 6px; border-radius: 4px; flex-shrink: 0;
}
.dv-filter-row__msgs--top    { background: #e8f5f2; color: #075e54; }
.dv-filter-row__msgs--bottom { background: #fef2f2; color: #b7131a; }

/* ── Right column ────────────────────────────────────────────────────── */
.dv-right-col {
  display: flex; flex-direction: column; gap: 16px;
  flex: 1 1 0; min-width: 0;
}

/* ── Chart card ──────────────────────────────────────────────────────── */
.dv-chart-card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex; flex-direction: column; flex-shrink: 0;
}
.dv-chart-card__header {
  border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center;
  padding: 12px 16px; gap: 16px;
}
.dv-chart-card__titles { display: flex; flex-direction: column; gap: 3px; }
.dv-chart-card__title  { color: #212121; font-size: 17px; font-weight: 700; white-space: nowrap; }
.dv-chart-card__trend  { display: flex; align-items: center; gap: 4px; font-size: 14px; }
.dv-chart-card__trend-label { color: #757575; }
.dv-chart-card__trend-up    { color: #16a34a; font-weight: 700; }

.dv-chart-card__controls {
  display: flex; align-items: center; gap: 16px; flex-shrink: 0;
}

/* Date range control */
.dv-date-range { display: flex; align-items: center; gap: 8px; }
.dv-date-range__preset {
  display: flex; align-items: center; gap: 2px;
  border: 1px solid #e5e7eb; border-radius: 6px;
  padding: 4px 8px; font-size: 14px; color: #212121;
  cursor: pointer; font-family: 'Noto Sans', sans-serif;
}
.dv-date-range__preset:hover { background: #f9fafb; }
.dv-date-range__inputs { display: flex; align-items: center; gap: 6px; }
.dv-date-range__field {
  display: flex; align-items: center; gap: 4px;
  border: 1px solid #e5e7eb; border-radius: 6px;
  padding: 4px 8px; font-size: 14px; cursor: pointer;
  font-family: 'Noto Sans', sans-serif;
}
.dv-date-range__field:hover { background: #f9fafb; }
.dv-date-range__placeholder { color: #9ca3af; }
.dv-date-range__dash { color: #9ca3af; font-size: 14px; }

/* Chart canvas */
.dv-chart-canvas {
  background: #fafbfc;
  position: relative;
  height: 280px;
  border-radius: 6px;
  overflow: hidden;
}
.dv-chart-canvas__grid-line {
  position: absolute;
  left: 52px; right: 0;
  height: 1px;
  background: rgba(229,231,235,0.6);
}
.dv-chart-canvas__y-labels {
  position: absolute;
  left: 4px; top: 54px;
  width: 44px;
  display: flex; flex-direction: column; gap: 30px;
  color: #757575; font-size: 10px; text-align: right;
}
.dv-chart-canvas__bars {
  position: absolute;
  left: 68px; right: 16px;
  bottom: 28px;
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
}

/* Bar column */
.dv-bar-col {
  display: flex; flex-direction: column; align-items: center; gap: 4px;
}
.dv-bar-col__val  { color: #212121; font-size: 10px; font-weight: 600; }
.dv-bar-col__week { color: #757575; font-size: 10px; white-space: nowrap; }

/* Stacked bar */
.dv-stacked-bar {
  width: 56px;
  display: flex;
  flex-direction: column-reverse; /* first child = visual bottom */
  overflow: hidden;
  border-radius: 2px 2px 0 0;
}
.dv-seg { width: 100%; flex-shrink: 0; }
.dv-seg--silent { background: rgba(183,19,26,0.45); }
.dv-seg--active { background: rgba(22,163,74,0.45); }
.dv-seg--power  { background: rgba(7,94,84,0.85); }

/* Legend + footer */
.dv-chart-card__legend {
  display: flex; align-items: center; gap: 16px;
  padding: 8px 16px 10px; border-top: 1px solid #e5e7eb;
}
.dv-legend-item { display: flex; align-items: center; gap: 5px; }
.dv-legend-item__dot { width: 10px; height: 10px; border-radius: 2px; flex-shrink: 0; }
.dv-legend-item__dot--silent { background: rgba(183,19,26,0.45); }
.dv-legend-item__dot--active { background: rgba(22,163,74,0.45); }
.dv-legend-item__dot--power  { background: rgba(7,94,84,0.85); }
.dv-legend-item__label { color: #757575; font-size: 12px; }
.dv-chart-card__footer-label { color: #757575; font-size: 10px; white-space: nowrap; flex-shrink: 0; }

/* ── Taluk distribution section ──────────────────────────────────────── */
.dv-taluk-section {
  display: flex; flex-direction: column; flex-shrink: 0;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.06);
  overflow: hidden;
}

.dv-taluk-section__header {
  display: flex; align-items: flex-end; gap: 12px;
  border-bottom: 1px solid #e5e7eb;
  padding: 12px 16px;
}
.dv-taluk-section__titles { display: flex; flex-direction: column; gap: 3px; }
.dv-taluk-section__title  { color: #212121; font-size: 14px; font-weight: 600; }
.dv-taluk-section__sub    { color: #757575; font-size: 14px; }
.dv-taluk-section__hint   { color: #757575; font-size: 14px; flex-shrink: 0; }

.dv-taluk-section__body { padding: 24px; }

.dv-taluk-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}
</style>
