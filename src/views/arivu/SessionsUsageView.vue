<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useArivuUiStore } from '@/stores/arivu-ui'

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
</script>

<template>
  <div class="seu-root">

    <!-- Accessibility Bar -->
    <div class="seu-access-bar">
      <div class="seu-access-bar__left">
        <span class="seu-access-bar__flag">🇮🇳</span>
        <div class="seu-access-bar__gov">
          <a href="https://www.india.gov.in/" target="_blank" class="seu-access-bar__gov-link">Government of India</a>
          <span class="material-icons seu-access-bar__ext-icon">open_in_new</span>
        </div>
      </div>
      <div class="seu-access-bar__right">
        <span class="seu-access-bar__skip">Skip to Main Content</span>
        <span class="seu-access-bar__sep"></span>
        <div class="seu-access-bar__font-size">
          <span class="seu-access-bar__font-sm">A-</span>
          <span class="seu-access-bar__font-md">A</span>
          <span class="seu-access-bar__font-lg">A+</span>
        </div>
        <span class="seu-access-bar__sep"></span>
        <span class="seu-access-bar__theme">🎨</span>
        <span class="seu-access-bar__sep"></span>
        <div class="seu-access-bar__more">
          <span>♿</span>
          <span class="seu-access-bar__more-text">More</span>
        </div>
      </div>
    </div>

    <!-- Header -->
    <div class="seu-header">
      <div class="seu-header__logo">
        <div class="seu-header__logo-icon">W</div>
        <div class="seu-header__logo-text">
          <span class="seu-header__logo-title">Arivu Mitra</span>
          <span class="seu-header__logo-sub">Admin Dashboard</span>
        </div>
      </div>
      <nav class="seu-header__nav">
        <span class="seu-header__nav-link">Home</span>
        <span class="seu-header__nav-link">Settings</span>
        <span class="seu-header__nav-link">Contact</span>
        <span class="seu-header__nav-link">Help</span>
      </nav>
      <div class="seu-spacer"></div>
      <div class="seu-header__admin">
        <span class="seu-header__admin-label">State Admin&nbsp;&nbsp;•&nbsp;&nbsp;Karnataka</span>
        <div class="seu-header__avatar">SA</div>
      </div>
    </div>

    <!-- Body -->
    <div class="seu-body">

      <!-- Sidebar -->
      <aside class="seu-sidebar" :class="{ 'seu-sidebar--collapsed': isSidebarCollapsed }">
        <div class="seu-sidebar__header">
          <span v-if="!isSidebarCollapsed" class="seu-sidebar__header-title">Menu</span>
          <button class="seu-sidebar__toggle" @click="arivuUi.toggleSidebar()">
            <span class="material-icons" style="font-size:22px;line-height:1;">{{ isSidebarCollapsed ? 'chevron_right' : 'chevron_left' }}</span>
          </button>
        </div>
        <RouterLink to="/arivu" class="seu-sidebar__item seu-sidebar__item--border" style="text-decoration:none;">
          <span class="material-icons seu-sidebar__ov-icon">grid_view</span>
          <span v-if="!isSidebarCollapsed" class="seu-sidebar__label">Overview</span>
        </RouterLink>
        <template v-for="item in navItems" :key="item.label">
          <RouterLink
            v-if="item.route"
            :to="item.route"
            class="seu-sidebar__item seu-sidebar__item--border"
            :class="{ 'seu-sidebar__item--active': item.label === 'Sessions & Usage' }"
            style="text-decoration:none;"
          >
            <span class="seu-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="seu-sidebar__label" :class="{ 'seu-sidebar__label--white': item.label === 'Sessions & Usage' }">{{ item.label }}</span>
          </RouterLink>
          <div v-else class="seu-sidebar__item seu-sidebar__item--border">
            <span class="seu-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="seu-sidebar__label">{{ item.label }}</span>
            <span v-if="item.hasDot && !isSidebarCollapsed" class="seu-sidebar__dot"></span>
          </div>
        </template>
      </aside>

      <!-- Main -->
      <main class="seu-main">
        <div class="seu-page-card">
          <div class="seu-page-card__header">
            <div class="seu-breadcrumb">
              <RouterLink to="/arivu" class="seu-breadcrumb__link">Karnataka</RouterLink>
              <span class="seu-breadcrumb__sep">›</span>
              <span class="seu-breadcrumb__current">Sessions & Usage</span>
            </div>
            <span class="seu-page-card__title">Sessions & Usage</span>
          </div>
          <div class="seu-page-card__body">
            <div class="seu-stat-row">
              <div class="seu-stat">
                <span class="seu-stat__value">4,000</span>
                <span class="seu-stat__label">Chat sessions this month</span>
              </div>
              <div class="seu-stat seu-stat--border">
                <span class="seu-stat__value seu-stat__value--green">+12%</span>
                <span class="seu-stat__label">Growth from last month</span>
              </div>
              <div class="seu-stat seu-stat--border">
                <span class="seu-stat__value">12 min</span>
                <span class="seu-stat__label">Avg session duration</span>
              </div>
            </div>
            <div class="seu-placeholder">
              <span class="material-icons seu-placeholder__icon">chat</span>
              <span class="seu-placeholder__text">Detailed session analytics — coming soon</span>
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
.seu-root {
  display: flex; flex-direction: column; height: 100vh; overflow: hidden;
  background: #ece5dd; font-family: 'Noto Sans', sans-serif;
}
.seu-spacer { flex: 1 0 0; min-width: 0; }

.seu-access-bar {
  background: #075e54; display: flex; align-items: center;
  justify-content: space-between; padding: 0 24px; height: 41px; flex-shrink: 0;
}
.seu-access-bar__left  { display: flex; align-items: center; gap: 12px; }
.seu-access-bar__flag  { font-size: 18px; }
.seu-access-bar__gov   { display: flex; align-items: center; gap: 4px; }
.seu-access-bar__gov-link { color: white; font-size: 14px; font-weight: 500; text-decoration: none; }
.seu-access-bar__gov-link:hover { text-decoration: underline; }
.seu-access-bar__ext-icon { font-size: 12px; line-height: 1; color: white; opacity: 0.7; }
.seu-access-bar__right { display: flex; align-items: center; gap: 24px; }
.seu-access-bar__skip  { color: white; font-size: 14px; font-weight: 500; }
.seu-access-bar__sep   { width: 1px; height: 20px; background: rgba(255,255,255,0.3); }
.seu-access-bar__font-size { display: flex; align-items: center; gap: 8px; color: white; }
.seu-access-bar__font-sm { font-size: 12px; opacity: 0.6; }
.seu-access-bar__font-md { font-size: 14px; }
.seu-access-bar__font-lg { font-size: 16px; }
.seu-access-bar__theme { font-size: 16px; cursor: pointer; }
.seu-access-bar__more  { display: flex; align-items: center; gap: 8px; color: white; cursor: pointer; }
.seu-access-bar__more-text { font-size: 14px; font-weight: 500; }

.seu-header {
  background: white; border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center; gap: 48px; padding: 12px 24px; flex-shrink: 0;
}
.seu-header__logo { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
.seu-header__logo-icon {
  background: #25d366; width: 32px; height: 32px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700;
}
.seu-header__logo-text  { display: flex; flex-direction: column; gap: 1px; }
.seu-header__logo-title { color: #212121; font-size: 15px; font-weight: 600; }
.seu-header__logo-sub   { color: #757575; font-size: 14px; }
.seu-header__nav { display: flex; align-items: center; gap: 28px; flex-shrink: 0; }
.seu-header__nav-link { color: #757575; font-size: 14px; font-weight: 500; cursor: pointer; }
.seu-header__nav-link:hover { color: #212121; }
.seu-header__admin { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.seu-header__admin-label { color: #757575; font-size: 14px; white-space: pre; }
.seu-header__avatar {
  background: #075e54; width: 32px; height: 32px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700;
}

.seu-body { display: flex; flex: 1 1 0; min-height: 0; overflow: hidden; }

.seu-sidebar {
  background: white; border-right: 1px solid #e5e7eb; width: 240px;
  flex-shrink: 0; display: flex; flex-direction: column;
  padding: 0 12px 16px; overflow-y: auto; transition: width 0.2s ease;
}
.seu-sidebar--collapsed { width: 56px; padding: 0 6px 16px; }
.seu-sidebar__header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 4px; border-bottom: 1px solid #e5e7eb; margin-bottom: 4px; flex-shrink: 0;
}
.seu-sidebar__header-title { color: #757575; font-size: 14px; font-weight: 600; letter-spacing: 0.6px; text-transform: uppercase; }
.seu-sidebar__toggle { border: none; background: transparent; cursor: pointer; color: #757575; font-size: 18px; }
.seu-sidebar__toggle:hover { color: #212121; }
.seu-sidebar__item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 8px; cursor: pointer; }
.seu-sidebar__item--border { border-bottom: 1px solid #c6c6c6; }
.seu-sidebar__item--border:hover:not(.seu-sidebar__item--active) { background: #f9fafb; }
.seu-sidebar__item--active { background: #075e54; }
.seu-sidebar__ov-icon { font-size: 18px; line-height: 1; flex-shrink: 0; color: black; }
.seu-sidebar__emoji   { font-size: 16px; width: 21px; text-align: center; flex-shrink: 0; }
.seu-sidebar__label   { color: #757575; font-size: 14px; flex: 1; }
.seu-sidebar__label--white { color: white; font-weight: 600; }
.seu-sidebar__dot     { width: 6px; height: 6px; background: #b7131a; border-radius: 3px; flex-shrink: 0; }

.seu-main {
  flex: 1 1 0; min-width: 0; background: #ece5dd;
  padding: 20px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto;
}

.seu-page-card {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex; flex-direction: column; overflow: hidden;
}
.seu-page-card__header {
  border-bottom: 1px solid #e5e7eb;
  display: flex; flex-direction: column; gap: 8px; padding: 16px 20px;
}
.seu-page-card__title { color: #212121; font-size: 22px; font-weight: 700; }
.seu-page-card__body  { padding: 20px; display: flex; flex-direction: column; gap: 24px; }

.seu-breadcrumb { display: flex; align-items: center; gap: 6px; }
.seu-breadcrumb__link { color: #075e54; font-size: 14px; font-weight: 500; text-decoration: none; }
.seu-breadcrumb__link:hover { text-decoration: underline; }
.seu-breadcrumb__sep { color: #9ca3af; font-size: 14px; }
.seu-breadcrumb__current { color: #212121; font-size: 14px; font-weight: 600; }

.seu-stat-row {
  display: flex; background: #f9fafb; border-radius: 8px; overflow: hidden;
  border: 1px solid #e5e7eb;
}
.seu-stat {
  flex: 1; display: flex; flex-direction: column; align-items: center;
  gap: 4px; padding: 16px;
}
.seu-stat--border { border-left: 1px solid #e5e7eb; }
.seu-stat__value { font-size: 24px; font-weight: 700; color: #212121; }
.seu-stat__value--green { color: #16a34a; }
.seu-stat__label { font-size: 14px; color: #757575; text-align: center; }

.seu-placeholder {
  display: flex; flex-direction: column; align-items: center; gap: 12px;
  padding: 48px; color: #9ca3af;
}
.seu-placeholder__icon { font-size: 40px; }
.seu-placeholder__text { font-size: 14px; }
</style>
