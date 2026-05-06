<script setup lang="ts">
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import KarnatakaMap, { type DistrictStat } from '@/components/arivu/KarnatakaMap.vue'
import ActivityOverTime from '@/components/arivu/ActivityOverTime.vue'
import LibrarianClassification from '@/components/arivu/LibrarianClassification.vue'
import { useArivuUiStore } from '@/stores/arivu-ui'

const router = useRouter()
const activeMetricTab = ref<'power' | 'silent'>('power')
const arivuUi = useArivuUiStore()
const { isSidebarCollapsed } = storeToRefs(arivuUi)

const districtData: Record<string, DistrictStat> = {
  'Bengaluru Urban':  { total: 320, active: 218, inactive: 102, growth: 8  },  // 68% healthy
  'Mysuru':           { total: 280, active: 192, inactive:  88, growth: 6  },  // 69% healthy
  'Dakshina Kannada': { total: 200, active: 146, inactive:  54, growth: 11 },  // 73% healthy
  'Tumakuru':         { total: 240, active: 158, inactive:  82, growth: 5  },  // 66% healthy
  'Kalaburagi':       { total: 260, active: 164, inactive:  96, growth: 3  },  // 63% healthy
  'Hassan':           { total: 210, active: 142, inactive:  68, growth: 7  },  // 68% healthy
  'Udupi':            { total: 180, active: 135, inactive:  45, growth: 9  },  // 75% healthy
  'Belagavi':         { total: 300, active: 156, inactive: 144, growth: 4  },  // 52% moderate
  'Dharwad':          { total: 220, active: 145, inactive:  75, growth: 6  },  // 66% healthy
  'Haveri':           { total: 190, active: 118, inactive:  72, growth: 3  },  // 62% healthy
  'Raichur':          { total: 240, active:  96, inactive: 144, growth: 12 },  // 40% moderate
  'Ballari':          { total: 230, active: 104, inactive: 126, growth: 2  },  // 45% moderate
  'Bidar':            { total: 190, active:  96, inactive:  94, growth: 5  },  // 51% moderate
  'Vijayapura':       { total: 210, active:  93, inactive: 117, growth: -1 },  // 44% moderate
  'Shivamogga':       { total: 200, active:  54, inactive: 146, growth: -3 },  // 27% low
  'Yadgir':           { total: 160, active:  43, inactive: 117, growth: -5 },  // 27% low
  'Gadag':            { total: 150, active:  49, inactive: 101, growth: 1  },  // 33% moderate
  'Chitradurga':      { total: 210, active: 106, inactive: 104, growth: 4  },  // 50% moderate
  'Davanagere':       { total: 220, active: 116, inactive: 104, growth: 3  },  // 53% moderate
  'Uttara Kannada':   { total: 180, active:  99, inactive:  81, growth: 2  },  // 55% moderate
  'Chikkamagaluru':   { total: 170, active:  68, inactive: 102, growth: 6  },  // 40% moderate
  'Koppal':           { total: 190, active:  87, inactive: 103, growth: 2  },  // 46% moderate
  'Bagalkot':         { total: 200, active:  91, inactive: 109, growth: 3  },  // 46% moderate
  'Mandya':           { total: 210, active: 132, inactive:  78, growth: 7  },  // 63% healthy
  'Kolar':            { total: 190, active:  96, inactive:  94, growth: 4  },  // 51% moderate
  'Ramanagara':       { total: 170, active:  49, inactive: 121, growth: 1  },  // 29% low
  'Kodagu':           { total: 150, active:  43, inactive: 107, growth: 2  },  // 29% low
  'Bengaluru Rural':  { total: 210, active: 132, inactive:  78, growth: 5  },  // 63% healthy
  'Chamarajanagar':   { total: 160, active:  43, inactive: 117, growth: -2 },  // 27% low
}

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

const powerUsers = [
  { rank: 1,  name: 'Meena Sharma', district: 'Bengaluru Urban', msgs: 847 },
  { rank: 2,  name: 'Rajesh Kumar',  district: 'Mysuru',          msgs: 623 },
  { rank: 3,  name: 'Priya Devi',    district: 'Belagavi',        msgs: 589 },
  { rank: 4,  name: 'Anand Nair',    district: 'Dharwad',         msgs: 512 },
  { rank: 5,  name: 'Lakshmi B.',    district: 'Mangaluru',       msgs: 487 },
  { rank: 6,  name: 'Suresh Patil',  district: 'Hubli',           msgs: 453 },
  { rank: 7,  name: 'Kavitha R.',    district: 'Shimoga',         msgs: 421 },
  { rank: 8,  name: 'Mohan Das',     district: 'Tumkur',          msgs: 398 },
  { rank: 9,  name: 'Deepa Hegde',   district: 'Bellary',         msgs: 367 },
  { rank: 10, name: 'Ramesh G.',     district: 'Kalaburagi',      msgs: 342 },
  { rank: 11, name: 'Sunita Rao',    district: 'Davangere',       msgs: 318 },
  { rank: 12, name: 'Vijay K.',      district: 'Udupi',           msgs: 295 },
  { rank: 13, name: 'Karthik M.',    district: 'Bidar',           msgs: 271 },
  { rank: 14, name: 'Anitha S.',     district: 'Vijayapura',      msgs: 248 },
  { rank: 15, name: 'Ravi Naik',     district: 'Bagalkot',        msgs: 225 },
  { rank: 16, name: 'Suma Gowda',    district: 'Raichur',         msgs: 204 },
  { rank: 17, name: 'Harish P.',     district: 'Gadag',           msgs: 187 },
  { rank: 18, name: 'Nirmala T.',    district: 'Koppal',          msgs: 169 },
  { rank: 19, name: 'Basavraj K.',   district: 'Chitradurga',     msgs: 152 },
  { rank: 20, name: 'Manjula D.',    district: 'Hassan',          msgs: 138 },
]

const bottomUsers = [
  { rank: 1,  name: 'Geetha M.',    district: 'Yadgir',          msgs: 4  },
  { rank: 2,  name: 'Basava Raj',   district: 'Raichur',         msgs: 8  },
  { rank: 3,  name: 'Shobha K.',    district: 'Shivamogga',      msgs: 11 },
  { rank: 4,  name: 'Ravi Nayak',   district: 'Chamarajanagar',  msgs: 14 },
  { rank: 5,  name: 'Parvathi S.',  district: 'Kodagu',          msgs: 17 },
  { rank: 6,  name: 'Murugan R.',   district: 'Ramanagara',      msgs: 19 },
  { rank: 7,  name: 'Suma Hegde',   district: 'Vijayapura',      msgs: 22 },
  { rank: 8,  name: 'Irfan M.',     district: 'Ballari',         msgs: 25 },
  { rank: 9,  name: 'Kiran D.',     district: 'Koppal',          msgs: 28 },
  { rank: 10, name: 'Anitha R.',    district: 'Gadag',           msgs: 31 },
  { rank: 11, name: 'Deepak S.',    district: 'Bagalkot',        msgs: 34 },
  { rank: 12, name: 'Meera P.',     district: 'Haveri',          msgs: 37 },
  { rank: 13, name: 'Vinod K.',     district: 'Bidar',           msgs: 39 },
  { rank: 14, name: 'Nalini G.',    district: 'Chitradurga',     msgs: 42 },
  { rank: 15, name: 'Ramesh B.',    district: 'Kalaburagi',      msgs: 44 },
  { rank: 16, name: 'Geeta N.',     district: 'Uttara Kannada',  msgs: 46 },
  { rank: 17, name: 'Suresh M.',    district: 'Chikkamagaluru',  msgs: 48 },
  { rank: 18, name: 'Lakshmi T.',   district: 'Davanagere',      msgs: 51 },
  { rank: 19, name: 'Ravi P.',      district: 'Mandya',          msgs: 53 },
  { rank: 20, name: 'Priya D.',     district: 'Belagavi',        msgs: 55 },
]

const displayedUsers = computed(() => activeMetricTab.value === 'power' ? powerUsers : bottomUsers)
const listLabel = computed(() => activeMetricTab.value === 'power' ? 'TOP 20' : 'BOTTOM 20')


</script>

<template>
  <div class="als-root">

    <!-- ── Accessibility Bar ─────────────────────────────────────── -->
    <div class="als-access-bar">
      <div class="als-access-bar__left">
        <span class="als-access-bar__flag">🇮🇳</span>
        <div class="als-access-bar__gov">
          <a href="https://www.india.gov.in/" target="_blank" class="als-access-bar__gov-link">
            Government of India
          </a>
          <span class="material-icons als-access-bar__ext-icon">open_in_new</span>
        </div>
      </div>
      <div class="als-access-bar__right">
        <span class="als-access-bar__skip">Skip to Main Content</span>
        <span class="als-access-bar__sep"></span>
        <div class="als-access-bar__font-size">
          <span class="als-access-bar__font-sm">A-</span>
          <span class="als-access-bar__font-md">A</span>
          <span class="als-access-bar__font-lg">A+</span>
        </div>
        <span class="als-access-bar__sep"></span>
        <span class="als-access-bar__theme">🎨</span>
        <span class="als-access-bar__sep"></span>
        <div class="als-access-bar__more">
          <span>♿</span>
          <span class="als-access-bar__more-text">More</span>
        </div>
      </div>
    </div>

    <!-- ── App Header Bar ────────────────────────────────────────── -->
    <div class="als-header">
      <!-- Logo -->
      <RouterLink to="/arivu" class="als-header__logo" style="text-decoration:none;">
        <div class="als-header__logo-icon">W</div>
        <div class="als-header__logo-text">
          <span class="als-header__logo-title">Arivu Mitra</span>
          <span class="als-header__logo-sub">Admin Dashboard</span>
        </div>
      </RouterLink>
      <!-- Nav links -->
      <nav class="als-header__nav">
        <RouterLink to="/arivu" class="als-header__nav-link" style="text-decoration:none;">Home</RouterLink>
        <span class="als-header__nav-link">Settings</span>
        <span class="als-header__nav-link">Contact</span>
        <span class="als-header__nav-link">Help</span>
      </nav>
      <div class="als-spacer"></div>
      <!-- Admin info -->
      <div class="als-header__admin">
        <span class="als-header__admin-label">State Admin&nbsp;&nbsp;•&nbsp;&nbsp;Karnataka</span>
        <div class="als-header__avatar">SA</div>
      </div>
    </div>

    <!-- ── Body ─────────────────────────────────────────────────── -->
    <div class="als-body">

      <!-- Sidebar -->
      <aside class="als-sidebar" :class="{ 'als-sidebar--collapsed': isSidebarCollapsed }">
        <!-- Sidebar header with toggle -->
        <div class="als-sidebar__header">
          <span v-if="!isSidebarCollapsed" class="als-sidebar__header-title">MENU</span>
          <button class="als-sidebar__toggle" :title="isSidebarCollapsed ? 'Expand' : 'Collapse'" @click="arivuUi.toggleSidebar()">
            <span class="material-icons" style="font-size:22px;line-height:1;">{{ isSidebarCollapsed ? 'chevron_right' : 'chevron_left' }}</span>
          </button>
        </div>
        <RouterLink to="/arivu" class="als-sidebar__item als-sidebar__item--border" style="text-decoration:none;">
          <span class="material-icons als-sidebar__ov-icon">grid_view</span>
          <span v-if="!isSidebarCollapsed" class="als-sidebar__label als-sidebar__label--dark">Overview</span>
        </RouterLink>
        <template v-for="item in navItems" :key="item.label">
          <RouterLink
            v-if="item.route"
            :to="item.route"
            class="als-sidebar__item als-sidebar__item--border"
            :class="{ 'als-sidebar__item--active': item.label === 'Librarian Activity' }"
            style="text-decoration:none;"
          >
            <span class="als-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="als-sidebar__label" :class="{ 'als-sidebar__label--white': item.label === 'Librarian Activity' }">{{ item.label }}</span>
          </RouterLink>
          <div v-else class="als-sidebar__item als-sidebar__item--border">
            <span class="als-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="als-sidebar__label">{{ item.label }}</span>
            <span v-if="item.hasDot && !isSidebarCollapsed" class="als-sidebar__dot"></span>
          </div>
        </template>
      </aside>

      <!-- Main content -->
      <main class="als-main">

        <!-- Title + Stats -->
        <div class="als-title-block">
          <!-- Title row -->
          <div class="als-title-row">
            <div class="als-title-row__left">
              <span class="als-title-row__breadcrumb">Karnataka</span>
              <RouterLink to="/arivu/active-librarians" class="als-general-link">View General</RouterLink>
              <span class="als-title-row__heading">Active Librarians</span>
            </div>
            <div class="als-spacer"></div>
            <div class="als-month-chip">
              <span class="als-month-chip__label">April 2026</span>
              <span class="material-icons als-month-chip__icon">expand_more</span>
            </div>
          </div>
          <!-- Stats bar -->
          <div class="als-stats-bar">
            <div class="als-stat als-stat--border">
              <span class="als-stat__value als-stat__value--dark">6,000</span>
              <span class="als-stat__label">Total Enrolled</span>
              <span class="als-stat__sub">librarians</span>
            </div>
            <div class="als-stat als-stat--border">
              <span class="als-stat__value als-stat__value--green">3,247</span>
              <span class="als-stat__label">Active Librarians</span>
            </div>
            <div class="als-stat als-stat--border">
              <span class="als-stat__value als-stat__value--emerald">54 %</span>
              <span class="als-stat__sub">Active Usage</span>
            </div>
            <div class="als-stat als-stat--border">
              <span class="als-stat__value als-stat__value--dark">1,891</span>
              <span class="als-stat__label">Silent Users</span>
            </div>
            <div class="als-stat als-stat--border">
              <span class="als-stat__value als-stat__value--red">46 %</span>
              <span class="als-stat__sub">Inactive Librarians</span>
            </div>
            <div class="als-stat als-stat--border">
              <span class="als-stat__value als-stat__value--dark">38</span>
              <span class="als-stat__label">Avg Msgs/Week</span>
              <span class="als-stat__sub">per librarian</span>
            </div>
            <div class="als-stat">
              <span class="als-stat__value als-stat__value--green">412</span>
              <span class="als-stat__label">Power Users</span>
            </div>
          </div>
        </div>

        <!-- Lower: filter panel + charts -->
        <div class="als-lower">

          <!-- Filter panel -->
          <div class="als-filter-panel">
            <!-- Header -->
            <div class="als-filter-panel__header">
              <span class="als-filter-panel__title">Librarians</span>
            </div>
            <!-- Toggle -->
            <div class="als-filter-panel__toggle-row">
              <div class="als-toggle">
                <button
                  class="als-toggle__btn"
                  :class="activeMetricTab === 'power' ? 'als-toggle__btn--active' : ''"
                  @click="activeMetricTab = 'power'"
                >Power Users</button>
                <button
                  class="als-toggle__btn"
                  :class="activeMetricTab === 'silent' ? 'als-toggle__btn--active' : ''"
                  @click="activeMetricTab = 'silent'"
                >Silent Users</button>
              </div>
            </div>
            <!-- List label -->
            <div
              class="als-filter-panel__list-label"
              :class="activeMetricTab === 'power' ? 'als-filter-panel__list-label--top' : 'als-filter-panel__list-label--bottom'"
            >{{ listLabel }}</div>
            <!-- List -->
            <div class="als-filter-panel__list">
              <div
                v-for="(user, idx) in displayedUsers"
                :key="user.rank"
                class="als-filter-row"
                :class="idx < displayedUsers.length - 1 ? 'als-filter-row--border' : ''"
              >
                <div class="als-filter-row__rank" :class="activeMetricTab === 'power' ? 'als-filter-row__rank--top' : 'als-filter-row__rank--bottom'">{{ user.rank }}</div>
                <div class="als-filter-row__info">
                  <span class="als-filter-row__name" @click="router.push({ name: 'arivu-librarian', params: { name: user.name } })">{{ user.name }}</span>
                  <span class="als-filter-row__district">{{ user.district }}</span>
                </div>
                <div class="als-filter-row__msgs" :class="activeMetricTab === 'power' ? 'als-filter-row__msgs--top' : 'als-filter-row__msgs--bottom'">{{ user.msgs }}</div>
              </div>
            </div>
            <div class="als-filter-panel__divider"></div>
          </div>

          <!-- Right: chart + map -->
          <div class="als-right-col">

            <!-- Activity Over Time -->
            <ActivityOverTime context="Karnataka" :trendPct="14" :trendUp="true" />
            <LibrarianClassification context="Karnataka" />

            <!-- Karnataka Distribution Map -->
            <div class="als-map-card">
              <div class="als-map-card__header">
                <div class="als-map-card__titles">
                  <span class="als-map-card__title">Karnataka Distribution</span>
                  <span class="als-map-card__sub">Active librarian % by district</span>
                </div>
                <div class="als-spacer"></div>
                <div class="als-map-card__legend">
                  <div class="als-legend-item">
                    <span class="als-legend-item__dot als-legend-item__dot--green"></span>
                    <span class="als-legend-item__label">Healthy &gt;60%</span>
                  </div>
                  <div class="als-legend-item">
                    <span class="als-legend-item__dot als-legend-item__dot--amber"></span>
                    <span class="als-legend-item__label">Moderate 30–60%</span>
                  </div>
                  <div class="als-legend-item">
                    <span class="als-legend-item__dot als-legend-item__dot--red"></span>
                    <span class="als-legend-item__label">Low &lt;30%</span>
                  </div>
                </div>
              </div>
              <div class="als-map-canvas">
                <KarnatakaMap :data="districtData" stroke-color="rgba(0,0,0,0.12)" />
              </div>
            </div>

          </div><!-- /als-right-col -->
        </div><!-- /als-lower -->
      </main>

    </div><!-- /als-body -->
  </div><!-- /als-root -->
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&display=swap');

/* ── Custom scrollbar (Figma node 85:3128) ───────────────────────────── */
*::-webkit-scrollbar {
  width: 6px;
}
*::-webkit-scrollbar-track {
  background: rgba(255, 255, 255, 0.8);
  border-radius: 50px;
}
*::-webkit-scrollbar-thumb {
  background: #075e54;
  border-radius: 50px;
}
*::-webkit-scrollbar-thumb:hover {
  background: #075e54;
}
</style>

<style scoped>
/* ── Root ────────────────────────────────────────────────────────────── */
.als-root {
  display: flex;
  flex-direction: column;
  height: 100vh;
  overflow: hidden;
  background: #ece5dd;
  font-family: 'Noto Sans', sans-serif;
}

.als-spacer { flex: 1 0 0; min-width: 0; }

/* ── Accessibility Bar ───────────────────────────────────────────────── */
.als-access-bar {
  background: #075e54;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 41px;
  flex-shrink: 0;
}
.als-access-bar__left { display: flex; align-items: center; gap: 12px; }
.als-access-bar__flag { font-size: 18px; }
.als-access-bar__gov  { display: flex; align-items: center; gap: 4px; }
.als-access-bar__gov-link {
  color: white;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  white-space: nowrap;
}
.als-access-bar__gov-link:hover { text-decoration: underline; }
.als-access-bar__ext-icon { font-size: 12px; line-height: 1; color: white; opacity: 0.7; }

.als-access-bar__right { display: flex; align-items: center; gap: 24px; }
.als-access-bar__skip  { color: white; font-size: 14px; font-weight: 500; }
.als-access-bar__sep   { width: 1px; height: 20px; background: rgba(255,255,255,0.3); }
.als-access-bar__font-size { display: flex; align-items: center; gap: 8px; color: white; }
.als-access-bar__font-sm { font-size: 14px; opacity: 0.6; }
.als-access-bar__font-md { font-size: 14px; }
.als-access-bar__font-lg { font-size: 16px; }
.als-access-bar__theme   { font-size: 16px; color: white; cursor: pointer; }
.als-access-bar__more    { display: flex; align-items: center; gap: 8px; color: white; cursor: pointer; }
.als-access-bar__more-text { font-size: 14px; font-weight: 500; }

/* ── Header ──────────────────────────────────────────────────────────── */
.als-header {
  background: white;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  gap: 48px;
  padding: 12px 24px;
  flex-shrink: 0;
}

.als-header__logo { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
.als-header__logo-icon {
  background: #25d366;
  width: 32px; height: 32px;
  border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  color: white;
  font-size: 14px;
  font-weight: 700;
  flex-shrink: 0;
}
.als-header__logo-text  { display: flex; flex-direction: column; gap: 1px; }
.als-header__logo-title { color: #212121; font-size: 15px; font-weight: 600; }
.als-header__logo-sub   { color: #757575; font-size: 14px; }

.als-header__nav { display: flex; align-items: center; gap: 28px; flex-shrink: 0; }
.als-header__nav-link { color: #757575; font-size: 14px; font-weight: 500; cursor: pointer; }
.als-header__nav-link:hover { color: #212121; }

.als-header__admin { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.als-header__admin-label { color: #757575; font-size: 14px; white-space: pre; }
.als-header__avatar {
  background: #075e54;
  width: 32px; height: 32px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: white;
  font-size: 14px;
  font-weight: 700;
  flex-shrink: 0;
}

/* ── Body ────────────────────────────────────────────────────────────── */
.als-body {
  display: flex;
  flex: 1 1 0;
  min-height: 0;
  overflow: hidden;
}

/* ── Sidebar ─────────────────────────────────────────────────────────── */
.als-sidebar {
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
.als-sidebar--collapsed {
  width: 56px;
  padding: 0 6px 16px;
}
.als-sidebar__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 4px 10px;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 4px;
  flex-shrink: 0;
}
.als-sidebar__header-title {
  color: #212121;
  font-size: 14px;
  font-weight: 500;
}
.als-sidebar__toggle {
  border: none;
  background: transparent;
  cursor: pointer;
  color: #757575;
  font-size: 18px;
  line-height: 1;
  flex-shrink: 0;
}
.als-sidebar__toggle:hover { color: #212121; }

.als-sidebar__item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  cursor: pointer;
}
.als-sidebar__item--active { background: #075e54; }
.als-sidebar__item--border { border-bottom: 1px solid #c6c6c6; }
.als-sidebar__item--border:hover:not(.als-sidebar__item--active) { background: #f9fafb; }

.als-sidebar__ov-icon { font-size: 18px; line-height: 1; flex-shrink: 0; color: black; }
.als-sidebar__emoji   { font-size: 16px; width: 21px; text-align: center; flex-shrink: 0; }
.als-sidebar__label   { color: #757575; font-size: 14px; flex: 1 1 0; }
.als-sidebar__label--dark { color: #212121; font-weight: 500; }
.als-sidebar__label--white { color: white; font-weight: 600; }
.als-sidebar__dot     { width: 6px; height: 6px; background: #b7131a; border-radius: 3px; flex-shrink: 0; }

/* ── Main content ────────────────────────────────────────────────────── */
.als-main {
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
.als-title-block { display: flex; flex-direction: column; flex-shrink: 0; }

.als-title-row {
  background: white;
  border-bottom: 1px solid #e5e7eb;
  border-radius: 8px 8px 0 0;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 20px 12px;
}
.als-title-row__left { display: flex; flex-direction: column; gap: 4px; }
.als-title-row__breadcrumb { color: #075e54; font-size: 16px; font-weight: 500; }
.als-general-link { color: #075e54; font-size: 14px; font-weight: 500; text-decoration: underline; text-underline-offset: 3px; }
.als-general-link:hover { color: #075e54; }
.als-title-row__heading    { color: #212121; font-size: 22px; font-weight: 700; }

.als-month-chip {
  display: flex;
  align-items: center;
  gap: 4px;
  border: 1px solid #c6c6c6;
  border-radius: 8px;
  padding: 6px 8px 6px 12px;
  cursor: pointer;
  flex-shrink: 0;
}
.als-month-chip:hover { background: #f9fafb; }
.als-month-chip__label { color: #212121; font-size: 14px; }
.als-month-chip__icon  { font-size: 18px; line-height: 1; color: #212121; }

/* Stats bar */
.als-stats-bar {
  background: white;
  border-radius: 0 0 8px 8px;
  display: flex;
  box-shadow: 0 1px 3px 0 rgba(0,0,0,0.06);
  overflow-x: auto;
}
.als-stat {
  flex: 1 0 0;
  min-width: 120px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 12px 16px;
}
.als-stat--border { border-right: 1px solid #e5e7eb; }

.als-stat__value          { font-size: clamp(14px, 1.5vw, 20px); font-weight: 700; line-height: 1; }
.als-stat__value--dark    { color: #212121; }
.als-stat__value--green   { color: #075e54; }
.als-stat__value--emerald { color: #16a34a; }
.als-stat__value--red     { color: #b7131a; }
.als-stat__label { color: #757575; font-size: clamp(11px, 1.2vw, 14px); font-weight: 500; }
.als-stat__sub   { color: #757575; font-size: clamp(11px, 1.2vw, 14px); }

/* ── Lower section ───────────────────────────────────────────────────── */
.als-lower {
  display: flex;
  gap: 16px;
  flex-shrink: 0;
}

/* ── Filter panel ────────────────────────────────────────────────────── */
.als-filter-panel {
  background: white;
  border-right: 1px solid #e5e7eb;
  border-radius: 8px;
  width: 270px;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}
.als-filter-panel__list {
  flex: 1 1 0;
  min-height: 0;
  overflow-y: auto;
}
.als-filter-panel__header {
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  padding: 12px 8px 12px 12px;
  flex-shrink: 0;
}
.als-filter-panel__title    { flex: 1; color: #212121; font-size: 14px; font-weight: 700; }

.als-filter-panel__toggle-row {
  border-bottom: 1px solid #e5e7eb;
  padding: 12px 8px 12px 12px;
  flex-shrink: 0;
}
.als-filter-panel__list-label {
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 1px;
  padding: 8px 12px 4px;
  flex-shrink: 0;
}
.als-filter-panel__list-label--top    { color: #16a34a; }
.als-filter-panel__list-label--bottom { color: #b7131a; }
.als-filter-panel__divider {
  height: 1px;
  background: #e5e7eb;
  margin-top: auto;
  flex-shrink: 0;
}

/* Toggle */
.als-toggle {
  display: flex;
  background: #f3f4f6;
  border-radius: 20px;
  padding: 2px;
  flex: 1;
}
.als-toggle__btn {
  flex: 1;
  border: none;
  background: transparent;
  border-radius: 18px;
  padding: 4px 8px;
  font-size: 14px;
  color: #757575;
  font-weight: 400;
  cursor: pointer;
  font-family: 'Noto Sans', sans-serif;
  transition: all 0.15s;
}
.als-toggle__btn:not(.als-toggle__btn--active):hover { background: #f0faf8; }
.als-toggle__btn--active {
  background: white;
  box-shadow: 0 1px 2px 0 rgba(0,0,0,0.08);
  color: #075e54;
  font-weight: 700;
}

/* Filter rows */
.als-filter-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
}
.als-filter-row--border { border-bottom: 1px solid #e5e7eb; }
.als-filter-row__rank {
  font-size: 14px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 3px;
  flex-shrink: 0;
}
.als-filter-row__rank--top    { background: #f0fdf4; color: #16a34a; }
.als-filter-row__rank--bottom { background: #fef2f2; color: #b7131a; }
.als-filter-row__info {
  display: flex;
  flex-direction: column;
  gap: 1px;
  flex: 1;
  min-width: 0;
}
.als-filter-row__name {
  color: #212121; font-size: 14px; font-weight: 500;
  overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
  cursor: pointer;
}
.als-filter-row__name:hover { color: #075e54; text-decoration: underline; text-underline-offset: 2px; }
.als-filter-row__district { color: #757575; font-size: 12px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.als-filter-row__msgs {
  font-size: 14px;
  font-weight: 700;
  padding: 2px 6px;
  border-radius: 4px;
  flex-shrink: 0;
}
.als-filter-row__msgs--top    { background: #e8f5f2; color: #075e54; }
.als-filter-row__msgs--bottom { background: #fef2f2; color: #b7131a; }

/* ── Right column ────────────────────────────────────────────────────── */
.als-right-col {
  display: flex;
  flex-direction: column;
  gap: 16px;
  flex: 1 1 0;
  min-width: 0;
}

/* ── Chart card ──────────────────────────────────────────────────────── */
.als-chart-card {
  background: white;
  border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex;
  flex-direction: column;
  flex-shrink: 0;
}
.als-chart-card__header {
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  padding: 12px 16px;
  gap: 16px;
}
.als-chart-card__titles { display: flex; flex-direction: column; gap: 3px; }
.als-chart-card__title  { color: #212121; font-size: 17px; font-weight: 700; white-space: nowrap; }
.als-chart-card__trend  { display: flex; align-items: center; gap: 4px; font-size: 14px; }
.als-chart-card__trend-label { color: #757575; }
.als-chart-card__trend-up    { color: #16a34a; font-weight: 700; }

.als-chart-card__controls {
  display: flex;
  align-items: center;
  gap: 40px;
  flex-shrink: 0;
}

/* Period buttons */
.als-period-btns { display: flex; align-items: center; gap: 4px; }
.als-period-btn {
  border: 1px solid #e5e7eb;
  background: white;
  border-radius: 20px;
  padding: 4px 10px;
  font-size: 14px;
  color: #757575;
  cursor: pointer;
  font-family: 'Noto Sans', sans-serif;
  transition: all 0.15s;
}
.als-period-btn--active {
  background: #075e54;
  border-color: #075e54;
  color: white;
  font-weight: 700;
}

/* Chart canvas */
.als-chart-canvas {
  background: #fafbfc;
  position: relative;
  height: 280px;
  border-radius: 6px;
  overflow: hidden;
}
.als-chart-canvas__grid-line {
  position: absolute;
  left: 52px;
  right: 0;
  height: 1px;
  background: rgba(229,231,235,0.5);
}
.als-chart-canvas__y-labels {
  position: absolute;
  left: 4px;
  top: 22px;
  width: 44px;
  display: flex;
  flex-direction: column;
  gap: 30px;
  color: #757575;
  font-size: 10px;
  text-align: right;
}
.als-chart-canvas__bars {
  position: absolute;
  left: 64px;
  bottom: 28px;
  display: flex;
  align-items: flex-end;
  gap: 40px;
}

.als-bar-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  width: 44px;
}
.als-bar-col__val { color: #212121; font-size: 10px; font-weight: 500; }
.als-bar-col__bar { background: #075e54; width: 24px; flex-shrink: 0; }
.als-bar-col__day { color: #757575; font-size: 10px; }

.als-chart-card__footer {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 8px 16px 10px;
}
.als-chart-card__footer-line  { flex: 1; height: 1px; background: #e5e7eb; }
.als-chart-card__footer-label { color: #757575; font-size: 10px; white-space: nowrap; flex-shrink: 0; }

/* ── Map card ────────────────────────────────────────────────────────── */
.als-map-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  height: 560px;
  flex-shrink: 0;
}
.als-map-card__header {
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  padding: 12px 16px;
  flex-shrink: 0;
}
.als-map-card__titles { display: flex; flex-direction: column; gap: 3px; }
.als-map-card__title  { color: #212121; font-size: 17px; font-weight: 700; white-space: nowrap; }
.als-map-card__sub    { color: #757575; font-size: 14px; }
.als-map-card__legend { display: flex; align-items: center; gap: 20px; flex-shrink: 0; }

.als-legend-item { display: flex; align-items: center; gap: 5px; }
.als-legend-item__dot {
  width: 8px; height: 8px;
  border-radius: 2px;
  flex-shrink: 0;
}
.als-legend-item__dot--green { background: #16a34a; }
.als-legend-item__dot--amber { background: #f59e0b; }
.als-legend-item__dot--red   { background: #b7131a; }
.als-legend-item__label { color: #757575; font-size: 14px; }

/* Map canvas — flex container for KarnatakaMap */
.als-map-canvas {
  flex: 1 1 0;
  min-height: 0;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}


</style>
