<script setup lang="ts">
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import ActivityOverTime from '@/components/arivu/ActivityOverTime.vue'
import LibrarianClassification from '@/components/arivu/LibrarianClassification.vue'
import MoreDetailsLink from '@/components/arivu/MoreDetailsLink.vue'
import { useArivuUiStore } from '@/stores/arivu-ui'

const route = useRoute()
const router = useRouter()

const talukName    = computed(() => decodeURIComponent(route.params.name as string))
const districtName = computed(() => (route.query.district as string) || 'District')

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

// ── Librarians table ─────────────────────────────────────────────────────
type Classification = 'Power User' | 'Active' | 'Silent'

interface Librarian {
  initials: string
  avatarBg: string
  name: string
  gramPanchayat: string
  classification: Classification
  lastActive: string
  msgsWeek: number
  avgMsgs: number
  trend: number
}

const selectedLibrarian = ref<string>('Meenakshi Babu')

const librarians: Librarian[] = [
  { initials: 'MB', avatarBg: '#075e54', name: 'Meenakshi Babu', gramPanchayat: 'Hunsur GP',              classification: 'Power User', lastActive: 'Today',    msgsWeek: 52, avgMsgs: 52, trend: 14  },
  { initials: 'RK', avatarBg: '#075e54', name: 'Rajesh Kumar',   gramPanchayat: 'Bachahalli GP',           classification: 'Power User', lastActive: 'Today',    msgsWeek: 44, avgMsgs: 44, trend: 5   },
  { initials: 'KR', avatarBg: '#16a34a', name: 'Kavitha R.',     gramPanchayat: 'Narasimharajapura GP',    classification: 'Active',     lastActive: 'Today',    msgsWeek: 38, avgMsgs: 38, trend: 8   },
  { initials: 'SP', avatarBg: '#16a34a', name: 'Suresh Patil',   gramPanchayat: 'Saragur GP',              classification: 'Active',     lastActive: 'Yesterday',msgsWeek: 35, avgMsgs: 34, trend: 5   },
  { initials: 'PD', avatarBg: '#16a34a', name: 'Priya Devi',     gramPanchayat: 'Koppa GP',                classification: 'Active',     lastActive: 'Yesterday',msgsWeek: 28, avgMsgs: 26, trend: 3   },
  { initials: 'AN', avatarBg: '#f59e0b', name: 'Anand Nair',     gramPanchayat: 'Bettadapura GP',          classification: 'Active',     lastActive: 'Apr 18',   msgsWeek: 22, avgMsgs: 20, trend: -3  },
  { initials: 'DH', avatarBg: '#f59e0b', name: 'Deepa Hegde',    gramPanchayat: 'Yeslur GP',               classification: 'Active',     lastActive: 'Apr 17',   msgsWeek: 16, avgMsgs: 18, trend: -4  },
  { initials: 'MD', avatarBg: '#f59e0b', name: 'Mohan Das',      gramPanchayat: 'Bilikere GP',             classification: 'Active',     lastActive: 'Apr 15',   msgsWeek: 10, avgMsgs: 12, trend: -4  },
  { initials: 'SK', avatarBg: '#9ca3af', name: 'Shobha K.',      gramPanchayat: 'Antharasante GP',         classification: 'Silent',     lastActive: 'Apr 10',   msgsWeek: 4,  avgMsgs: 5,  trend: -18 },
  { initials: 'GM', avatarBg: '#9ca3af', name: 'Geetha M.',      gramPanchayat: 'Kenchanahalli GP',        classification: 'Silent',     lastActive: 'Mar 25',   msgsWeek: 1,  avgMsgs: 3,  trend: -6  },
]

function classificationBg(c: Classification): string {
  if (c === 'Power User') return '#e8f5f2'
  if (c === 'Active')     return '#f0fdf4'
  return '#fef2f2'
}
function classificationColor(c: Classification): string {
  if (c === 'Power User') return '#075e54'
  if (c === 'Active')     return '#16a34a'
  return '#b7131a'
}

function goBack() { router.back() }
</script>

<template>
  <div class="tv-root">

    <!-- Accessibility Bar -->
    <div class="tv-access-bar">
      <div class="tv-access-bar__left">
        <span class="tv-access-bar__flag">🇮🇳</span>
        <div class="tv-access-bar__gov">
          <a href="https://www.india.gov.in/" target="_blank" class="tv-access-bar__gov-link">Government of India</a>
          <span class="material-icons tv-access-bar__ext-icon">open_in_new</span>
        </div>
      </div>
      <div class="tv-access-bar__right">
        <span class="tv-access-bar__skip">Skip to Main Content</span>
        <span class="tv-access-bar__sep"></span>
        <div class="tv-access-bar__font-size">
          <span class="tv-access-bar__font-sm">A-</span>
          <span class="tv-access-bar__font-md">A</span>
          <span class="tv-access-bar__font-lg">A+</span>
        </div>
        <span class="tv-access-bar__sep"></span>
        <span class="tv-access-bar__theme">🎨</span>
        <span class="tv-access-bar__sep"></span>
        <div class="tv-access-bar__more">
          <span>♿</span>
          <span class="tv-access-bar__more-text">More</span>
        </div>
      </div>
    </div>

    <!-- Header -->
    <div class="tv-header">
      <RouterLink to="/arivu" class="tv-header__logo" style="text-decoration:none;">
        <div class="tv-header__logo-icon">W</div>
        <div class="tv-header__logo-text">
          <span class="tv-header__logo-title">Arivu Mitra</span>
          <span class="tv-header__logo-sub">Admin Dashboard</span>
        </div>
      </RouterLink>
      <nav class="tv-header__nav">
        <RouterLink to="/arivu" class="tv-header__nav-link" style="text-decoration:none;">Home</RouterLink>
        <span class="tv-header__nav-link">Settings</span>
        <span class="tv-header__nav-link">Contact</span>
        <span class="tv-header__nav-link">Help</span>
      </nav>
      <div class="tv-spacer"></div>
      <div class="tv-header__admin">
        <span class="tv-header__admin-label">Taluk Admin&nbsp;&nbsp;•&nbsp;&nbsp;Karnataka</span>
        <div class="tv-header__avatar">TA</div>
      </div>
    </div>

    <!-- Body -->
    <div class="tv-body">

      <!-- Sidebar -->
      <aside class="tv-sidebar" :class="{ 'tv-sidebar--collapsed': isSidebarCollapsed }">
        <div class="tv-sidebar__header">
          <span v-if="!isSidebarCollapsed" class="tv-sidebar__header-title">MENU</span>
          <button class="tv-sidebar__toggle" @click="arivuUi.toggleSidebar()">
            <span class="material-icons" style="font-size:22px;line-height:1;">{{ isSidebarCollapsed ? 'chevron_right' : 'chevron_left' }}</span>
          </button>
        </div>
        <RouterLink to="/arivu" class="tv-sidebar__item tv-sidebar__item--border" style="text-decoration:none;">
          <span class="material-icons tv-sidebar__ov-icon">grid_view</span>
          <span v-if="!isSidebarCollapsed" class="tv-sidebar__label tv-sidebar__label--dark">Overview</span>
        </RouterLink>
        <template v-for="item in navItems" :key="item.label">
          <RouterLink
            v-if="item.route"
            :to="item.route"
            class="tv-sidebar__item tv-sidebar__item--border"
            :class="{ 'tv-sidebar__item--active': item.label === 'Librarian Activity' }"
            style="text-decoration:none;"
          >
            <span class="tv-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="tv-sidebar__label" :class="{ 'tv-sidebar__label--white': item.label === 'Librarian Activity' }">{{ item.label }}</span>
          </RouterLink>
          <div v-else class="tv-sidebar__item tv-sidebar__item--border">
            <span class="tv-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="tv-sidebar__label">{{ item.label }}</span>
            <span v-if="item.hasDot && !isSidebarCollapsed" class="tv-sidebar__dot"></span>
          </div>
        </template>
      </aside>

      <!-- Main -->
      <main class="tv-main">

        <!-- Page header -->
        <div class="tv-title-block">
          <div class="tv-title-row">
            <div class="tv-title-row__left">
              <div class="tv-breadcrumb">
                <RouterLink to="/arivu" class="tv-breadcrumb__link">Karnataka</RouterLink>
                <span class="tv-breadcrumb__sep">›</span>
                <span class="tv-breadcrumb__link tv-breadcrumb__link--clickable" @click="goBack()">{{ districtName }}</span>
                <span class="tv-breadcrumb__sep">›</span>
                <span class="tv-breadcrumb__current">{{ talukName }}</span>
              </div>
              <RouterLink to="/arivu/active-librarians" class="tv-general-link">View General</RouterLink>
              <span class="tv-title-row__heading">Active Librarians</span>
            </div>
            <div class="tv-spacer"></div>
            <div class="tv-health-badge">
              <span class="tv-health-badge__dot"></span>
              <span class="tv-health-badge__label">Healthy Taluk</span>
            </div>
            <div class="tv-month-chip">
              <span class="tv-month-chip__label">April 2026</span>
              <span class="material-icons tv-month-chip__icon">expand_more</span>
            </div>
          </div>

          <!-- Stats bar -->
          <div class="tv-stats-bar">
            <div class="tv-stat tv-stat--border">
              <span class="tv-stat__value tv-stat__value--dark">90</span>
              <span class="tv-stat__label">Total Enrolled</span>
              <span class="tv-stat__sub">librarians</span>
            </div>
            <div class="tv-stat tv-stat--border">
              <span class="tv-stat__value tv-stat__value--teal">73</span>
              <span class="tv-stat__label">Active</span>
              <span class="tv-stat__sub">82% this month</span>
            </div>
            <div class="tv-stat tv-stat--border">
              <span class="tv-stat__value tv-stat__value--green">84 %</span>
              <span class="tv-stat__label">Active Usage</span>
            </div>
            <div class="tv-stat tv-stat--border">
              <span class="tv-stat__value tv-stat__value--dark">10</span>
              <span class="tv-stat__label">Silent Users</span>
              <span class="tv-stat__sub">12% no activity</span>
            </div>
            <div class="tv-stat tv-stat--border">
              <span class="tv-stat__value tv-stat__value--red">16 %</span>
              <span class="tv-stat__label">Inactive Librarians</span>
            </div>
            <div class="tv-stat tv-stat--border">
              <span class="tv-stat__value tv-stat__value--dark">52</span>
              <span class="tv-stat__label">Avg Msgs/Week</span>
              <span class="tv-stat__sub">per librarian</span>
            </div>
            <div class="tv-stat">
              <span class="tv-stat__value tv-stat__value--teal">12</span>
              <span class="tv-stat__label">Power Users</span>
              <span class="tv-stat__sub">top tier</span>
            </div>
          </div>
        </div>

        <!-- Activity Over Time -->
        <ActivityOverTime :context="`${talukName} Taluk`" :trendPct="5" :trendUp="true" />
        <LibrarianClassification :context="`${talukName} Taluk`" />

        <!-- Library Supervisors table -->
        <div class="tv-table-card">
          <div class="tv-table-card__header">
            <div class="tv-table-card__titles">
              <span class="tv-table-card__title">Library Supervisors</span>
              <span class="tv-table-card__sub">Librarian activity details</span>
            </div>
            <div class="tv-spacer"></div>
          </div>

          <div class="tv-table-scroll">
          <table class="tv-table">
            <thead>
              <tr class="tv-table__head-row">
                <th class="tv-table__th tv-table__th--name">Name</th>
                <th class="tv-table__th">Gram Panchayat</th>
                <th class="tv-table__th">Classification</th>
                <th class="tv-table__th">Last active</th>
                <th class="tv-table__th tv-table__th--num">Msgs / week</th>
                <th class="tv-table__th tv-table__th--num">Avg msgs/wk</th>
                <th class="tv-table__th tv-table__th--num">Trend</th>
                <th class="tv-table__th">More Details</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="lib in librarians"
                :key="lib.name"
                class="tv-table__row"
                :class="{ 'tv-table__row--selected': selectedLibrarian === lib.name }"
                @click="selectedLibrarian = lib.name"
              >
                <td class="tv-table__td tv-table__td--name">
                  <div class="tv-avatar" :style="{ background: lib.avatarBg }">{{ lib.initials }}</div>
                  <span class="tv-lib-name">{{ lib.name }}</span>
                </td>
                <td class="tv-table__td tv-table__td--gp">{{ lib.gramPanchayat }}</td>
                <td class="tv-table__td">
                  <span
                    class="tv-badge"
                    :style="{
                      background: classificationBg(lib.classification),
                      color: classificationColor(lib.classification),
                    }"
                  >{{ lib.classification }}</span>
                </td>
                <td class="tv-table__td tv-table__td--muted">{{ lib.lastActive }}</td>
                <td class="tv-table__td tv-table__td--num">{{ lib.msgsWeek }}</td>
                <td class="tv-table__td tv-table__td--num">{{ lib.avgMsgs }}</td>
                <td class="tv-table__td tv-table__td--num">
                  <span :class="lib.trend >= 0 ? 'tv-trend tv-trend--up' : 'tv-trend tv-trend--down'">
                    {{ lib.trend >= 0 ? '↑' : '↓' }} {{ lib.trend > 0 ? '+' : '' }}{{ lib.trend }}%
                  </span>
                </td>
                <td class="tv-table__td" @click.stop>
                  <MoreDetailsLink :to="{ name: 'arivu-librarian', params: { name: lib.name } }" />
                </td>
              </tr>
            </tbody>
          </table>
          </div>

          <div class="tv-table-card__footer">
            Showing {{ librarians.length }} of {{ librarians.length }} librarians in {{ talukName }} Taluk
          </div>
        </div>

      </main>
    </div>
  </div>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&display=swap');

*::-webkit-scrollbar        { width: 6px; }
*::-webkit-scrollbar-track  { background: rgba(255,255,255,0.8); border-radius: 50px; }
*::-webkit-scrollbar-thumb  { background: #075e54; border-radius: 50px; }
*::-webkit-scrollbar-thumb:hover { background: #075e54; }
</style>

<style scoped>
.tv-root {
  display: flex; flex-direction: column; height: 100vh; overflow: hidden;
  background: #ece5dd; font-family: 'Noto Sans', sans-serif;
}
.tv-spacer { flex: 1 0 0; min-width: 0; }

/* ── Accessibility Bar ─────────────────────────────────────────────── */
.tv-access-bar {
  background: #075e54; display: flex; align-items: center;
  justify-content: space-between; padding: 0 24px; height: 41px; flex-shrink: 0;
}
.tv-access-bar__left  { display: flex; align-items: center; gap: 12px; }
.tv-access-bar__flag  { font-size: 18px; }
.tv-access-bar__gov   { display: flex; align-items: center; gap: 4px; }
.tv-access-bar__gov-link { color: white; font-size: 14px; font-weight: 500; text-decoration: none; }
.tv-access-bar__gov-link:hover { text-decoration: underline; }
.tv-access-bar__ext-icon { font-size: 12px; line-height: 1; color: white; opacity: 0.7; }
.tv-access-bar__right { display: flex; align-items: center; gap: 24px; }
.tv-access-bar__skip  { color: white; font-size: 14px; font-weight: 500; }
.tv-access-bar__sep   { width: 1px; height: 20px; background: rgba(255,255,255,0.3); }
.tv-access-bar__font-size { display: flex; align-items: center; gap: 8px; color: white; }
.tv-access-bar__font-sm { font-size: 14px; opacity: 0.6; }
.tv-access-bar__font-md { font-size: 14px; }
.tv-access-bar__font-lg { font-size: 16px; }
.tv-access-bar__theme { font-size: 16px; color: white; cursor: pointer; }
.tv-access-bar__more  { display: flex; align-items: center; gap: 8px; color: white; cursor: pointer; }
.tv-access-bar__more-text { font-size: 14px; font-weight: 500; }

/* ── Header ─────────────────────────────────────────────────────────── */
.tv-header {
  background: white; border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center; gap: 48px; padding: 12px 24px; flex-shrink: 0;
}
.tv-header__logo      { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
.tv-header__logo-icon {
  background: #25d366; width: 32px; height: 32px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700;
}
.tv-header__logo-text  { display: flex; flex-direction: column; gap: 1px; }
.tv-header__logo-title { color: #212121; font-size: 15px; font-weight: 600; }
.tv-header__logo-sub   { color: #757575; font-size: 14px; }
.tv-header__nav        { display: flex; align-items: center; gap: 28px; }
.tv-header__nav-link   { color: #757575; font-size: 14px; font-weight: 500; cursor: pointer; }
.tv-header__nav-link:hover { color: #212121; }
.tv-header__admin      { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.tv-header__admin-label { color: #757575; font-size: 14px; white-space: pre; }
.tv-header__avatar {
  background: #075e54; width: 32px; height: 32px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700;
}

/* ── Body ────────────────────────────────────────────────────────────── */
.tv-body { display: flex; flex: 1 1 0; min-height: 0; overflow: hidden; }

/* ── Sidebar ─────────────────────────────────────────────────────────── */
.tv-sidebar {
  background: white; border-right: 1px solid #e5e7eb; width: 240px;
  flex-shrink: 0; display: flex; flex-direction: column; gap: 2px;
  padding: 0 12px 16px; overflow-y: auto; height: 100%; transition: width 0.2s ease;
}
.tv-sidebar--collapsed { width: 56px; padding: 0 6px 16px; }
.tv-sidebar__header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 4px; border-bottom: 1px solid #e5e7eb; margin-bottom: 4px; flex-shrink: 0;
}
.tv-sidebar__header-title { color: #212121; font-size: 14px; font-weight: 500; }
.tv-sidebar__toggle { border: none; background: transparent; cursor: pointer; color: #757575; font-size: 18px; }
.tv-sidebar__toggle:hover { color: #212121; }
.tv-sidebar__item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 8px; cursor: pointer; }
.tv-sidebar__item--active { background: #075e54; }
.tv-sidebar__item--border { border-bottom: 1px solid #c6c6c6; }
.tv-sidebar__item--border:hover:not(.tv-sidebar__item--active) { background: #f9fafb; }
.tv-sidebar__ov-icon { font-size: 18px; line-height: 1; flex-shrink: 0; color: black; }
.tv-sidebar__emoji   { font-size: 16px; width: 21px; text-align: center; flex-shrink: 0; }
.tv-sidebar__label   { color: #757575; font-size: 14px; flex: 1; }
.tv-sidebar__label--dark { color: #212121; font-weight: 500; }
.tv-sidebar__label--white { color: white; font-weight: 600; }
.tv-sidebar__dot     { width: 6px; height: 6px; background: #b7131a; border-radius: 3px; }

/* ── Main ────────────────────────────────────────────────────────────── */
.tv-main {
  flex: 1 1 0; min-width: 0; background: #ece5dd; padding: 20px;
  display: flex; flex-direction: column; gap: 16px; overflow-y: auto;
}

/* ── Title block ─────────────────────────────────────────────────────── */
.tv-title-block { display: flex; flex-direction: column; flex-shrink: 0; }

.tv-title-row {
  background: white; border-bottom: 1px solid #e5e7eb;
  border-radius: 8px 8px 0 0;
  display: flex; align-items: center; gap: 10px; padding: 16px 20px 12px;
}
.tv-title-row__left    { display: flex; flex-direction: column; gap: 4px; }
.tv-general-link { color: #075e54; font-size: 14px; font-weight: 500; text-decoration: underline; text-underline-offset: 3px; }
.tv-general-link:hover { color: #075e54; }
.tv-title-row__heading { color: #212121; font-size: 22px; font-weight: 700; }

.tv-breadcrumb         { display: flex; align-items: center; gap: 6px; }
.tv-breadcrumb__link   { color: #075e54; font-size: 14px; font-weight: 500; text-decoration: none; }
.tv-breadcrumb__link--clickable { cursor: pointer; }
.tv-breadcrumb__link:hover { text-decoration: underline; }
.tv-breadcrumb__sep    { color: #9ca3af; font-size: 14px; }
.tv-breadcrumb__current { color: #212121; font-size: 14px; font-weight: 600; }

.tv-health-badge {
  display: flex; align-items: center; gap: 6px;
  background: #f0fdf4; border: 1px solid #bbf7d0;
  border-radius: 20px; padding: 4px 12px; flex-shrink: 0;
}
.tv-health-badge__dot   { width: 8px; height: 8px; background: #16a34a; border-radius: 50%; flex-shrink: 0; }
.tv-health-badge__label { color: #16a34a; font-size: 14px; font-weight: 600; white-space: nowrap; }

.tv-month-chip {
  display: flex; align-items: center; gap: 4px;
  border: 1px solid #c6c6c6; border-radius: 8px; padding: 6px 8px 6px 12px; cursor: pointer; flex-shrink: 0;
}
.tv-month-chip:hover { background: #f9fafb; }
.tv-month-chip__label { color: #212121; font-size: 14px; }
.tv-month-chip__icon  { font-size: 18px; line-height: 1; color: #212121; }

/* Stats bar */
.tv-stats-bar {
  background: white; border-radius: 0 0 8px 8px; display: flex;
  box-shadow: 0 1px 3px 0 rgba(0,0,0,0.06); overflow-x: auto;
}
.tv-stat {
  flex: 1 0 0; min-width: 120px;
  display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 12px 16px;
}
.tv-stat--border { border-right: 1px solid #e5e7eb; }

.tv-stat__value          { font-size: clamp(14px, 1.5vw, 20px); font-weight: 700; line-height: 1; }
.tv-stat__value--dark    { color: #212121; }
.tv-stat__value--teal    { color: #075e54; }
.tv-stat__value--green   { color: #16a34a; }
.tv-stat__value--red     { color: #b7131a; }
.tv-stat__label { color: #757575; font-size: clamp(11px, 1.2vw, 14px); font-weight: 500; text-align: center; }
.tv-stat__sub   { color: #757575; font-size: clamp(11px, 1.2vw, 14px); text-align: center; }

/* ── Chart card ──────────────────────────────────────────────────────── */
.tv-chart-card {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex; flex-direction: column; flex-shrink: 0;
}
.tv-chart-card__header {
  border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center; padding: 12px 16px; gap: 16px;
}
.tv-chart-card__titles { display: flex; flex-direction: column; gap: 3px; }
.tv-chart-card__title  { color: #212121; font-size: 17px; font-weight: 700; white-space: nowrap; }
.tv-chart-card__trend  { display: flex; align-items: center; gap: 4px; font-size: 14px; }
.tv-chart-card__trend-label { color: #757575; }
.tv-chart-card__trend-up    { color: #16a34a; font-weight: 700; }
.tv-chart-card__trend-sep   { color: #9ca3af; }

.tv-chart-card__controls { display: flex; align-items: center; gap: 16px; flex-shrink: 0; }

/* Toggle */
.tv-toggle {
  display: flex; background: #f3f4f6; border-radius: 20px; padding: 2px;
}
.tv-toggle__btn {
  border: none; background: transparent; border-radius: 18px; padding: 4px 12px;
  font-size: 14px; color: #757575; font-weight: 400; cursor: pointer;
  font-family: 'Noto Sans', sans-serif; transition: all 0.15s;
}
.tv-toggle__btn:not(.tv-toggle__btn--active):hover { background: #f0faf8; }
.tv-toggle__btn--active {
  background: white; box-shadow: 0 1px 2px 0 rgba(0,0,0,0.08);
  color: #075e54; font-weight: 700;
}

/* Period select */
.tv-period-select-wrap {
  position: relative; display: flex; align-items: center;
  border: 1px solid #c6c6c6; border-radius: 8px; padding: 0 8px 0 12px;
  cursor: pointer; flex-shrink: 0;
}
.tv-period-select {
  appearance: none; border: none; background: transparent; outline: none;
  font-size: 14px; color: #212121; font-family: 'Noto Sans', sans-serif;
  cursor: pointer; padding: 6px 20px 6px 0;
}
.tv-period-select-wrap__icon {
  position: absolute; right: 6px; top: 50%; transform: translateY(-50%);
  width: 16px; height: 16px; color: #212121; pointer-events: none;
}

/* Chart canvas */
.tv-chart-canvas {
  height: 240px; padding: 12px 16px 0;
}

/* Chart footer */
.tv-chart-card__footer {
  display: flex; align-items: center; gap: 16px; padding: 8px 16px 12px;
}
.tv-chart-legend { display: flex; align-items: center; gap: 16px; flex-shrink: 0; }
.tv-legend-item  { display: flex; align-items: center; gap: 5px; }
.tv-legend-item__dot   { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
.tv-legend-item__label { color: #757575; font-size: 14px; }
.tv-chart-card__footer-label { color: #757575; font-size: 10px; white-space: nowrap; flex-shrink: 0; }

/* ── Librarians table ────────────────────────────────────────────────── */
.tv-table-card {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex; flex-direction: column; flex-shrink: 0; overflow: hidden;
}
.tv-table-scroll {
  overflow-x: auto; -webkit-overflow-scrolling: touch;
}
.tv-table-card__header {
  border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center; padding: 12px 16px; gap: 12px;
}
.tv-table-card__titles { display: flex; flex-direction: column; gap: 2px; }
.tv-table-card__title  { color: #212121; font-size: 14px; font-weight: 700; }
.tv-table-card__sub    { color: #757575; font-size: 14px; }

.tv-table {
  width: 100%; min-width: 800px; border-collapse: collapse; font-size: 14px;
}
.tv-table__head-row { background: #f9fafb; }
.tv-table__th {
  color: #757575; font-size: 14px; font-weight: 600; text-align: left;
  padding: 8px 12px; border-bottom: 1px solid #e5e7eb; white-space: nowrap;
}
.tv-table__th:first-child { padding-left: 16px; }
.tv-table__th:last-child  { padding-right: 16px; }
.tv-table__th--name { width: 200px; }
.tv-table__th--num  { text-align: center; }

.tv-table__row {
  border-bottom: 1px solid #e5e7eb; cursor: pointer; transition: background 0.1s;
}
.tv-table__row:hover        { background: #f9fafb; }
.tv-table__row--selected    { background: #f0fdf4; border-left: 3px solid #075e54; }

.tv-table__td         { padding: 10px 12px; color: #212121; vertical-align: middle; }
.tv-table__td:first-child { padding-left: 16px; }
.tv-table__td:last-child  { padding-right: 16px; }
.tv-table__td--name   { display: flex; align-items: center; gap: 8px; }
.tv-table__td--gp     { color: #757575; font-size: 14px; }
.tv-table__td--muted  { color: #757575; }
.tv-table__td--num    { text-align: center; }

.tv-avatar {
  width: 30px; height: 30px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 12px; font-weight: 700; flex-shrink: 0;
}
.tv-lib-name { font-weight: 500; color: #212121; }

.tv-badge {
  display: inline-block; padding: 2px 8px; border-radius: 4px;
  font-size: 14px; font-weight: 600; white-space: nowrap;
}

.tv-trend        { font-size: 14px; font-weight: 600; }
.tv-trend--up    { color: #16a34a; }
.tv-trend--down  { color: #b7131a; }

.tv-table-card__footer {
  padding: 10px 16px; color: #757575; font-size: 14px;
  border-top: 1px solid #e5e7eb; flex-shrink: 0;
}
</style>
