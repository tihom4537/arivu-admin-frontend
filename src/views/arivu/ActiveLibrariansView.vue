<script setup lang="ts">
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { Doughnut } from '@/lib/charts'
import TrendIndicator from '@/components/arivu/TrendIndicator.vue'
import LibrarianClassification from '@/components/arivu/LibrarianClassification.vue'
import MoreDetailsLink from '@/components/arivu/MoreDetailsLink.vue'
import TimeRangeDropdown from '@/components/arivu/TimeRangeDropdown.vue'
import { useArivuUiStore } from '@/stores/arivu-ui'

const arivuUi = useArivuUiStore()
const { isSidebarCollapsed } = storeToRefs(arivuUi)

// ── Week filter (shared across all three sections) ─────────────────────────
const CAL_SHORT_MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function formatWeekLabel(monday: Date): string {
  const sunday = new Date(monday)
  sunday.setDate(sunday.getDate() + 6)
  if (monday.getMonth() === sunday.getMonth()) {
    return `${CAL_SHORT_MONTHS[monday.getMonth()]} ${monday.getDate()}–${sunday.getDate()}`
  }
  return `${CAL_SHORT_MONTHS[monday.getMonth()]} ${monday.getDate()}–${CAL_SHORT_MONTHS[sunday.getMonth()]} ${sunday.getDate()}`
}

function getLastMonday(): Date {
  const today = new Date()
  const dow = today.getDay()
  const lastSunday = new Date(today)
  lastSunday.setDate(today.getDate() - (dow === 0 ? 7 : dow))
  const lastMonday = new Date(lastSunday)
  lastMonday.setDate(lastSunday.getDate() - 6)
  return lastMonday
}

const WEEK_MONDAYS = computed(() => {
  const lastMonday = getLastMonday()
  const mondays: Date[] = []
  for (let i = 3; i >= 0; i--) {
    const m = new Date(lastMonday)
    m.setDate(lastMonday.getDate() - i * 7)
    mondays.push(m)
  }
  return mondays
})

const WEEK_OPTIONS = computed(() =>
  WEEK_MONDAYS.value.map(formatWeekLabel)
)

const BOUND_MIN_DATE = new Date(2026, 2, 25)
const frozenWeeks = computed(() =>
  WEEK_OPTIONS.value.filter((_, i) => WEEK_MONDAYS.value[i] < BOUND_MIN_DATE)
)

function parseMondayFromLabel(label: string): Date {
  const m = label.match(/^(\w{3})\s+(\d+)/)
  if (!m) return getLastMonday()
  const monthIdx = CAL_SHORT_MONTHS.indexOf(m[1])
  const day = parseInt(m[2])
  const now = new Date()
  let year = now.getFullYear()
  const candidate = new Date(year, monthIdx, day)
  const sixMonthsAhead = new Date(now)
  sixMonthsAhead.setMonth(now.getMonth() + 6)
  if (candidate > sixMonthsAhead) year--
  return new Date(year, monthIdx, day)
}

const selectedMonday = ref<Date>(WEEK_MONDAYS.value[WEEK_MONDAYS.value.length - 1])

const selectedWeek = computed({
  get: () => formatWeekLabel(selectedMonday.value),
  set: (label: string) => {
    const idx = WEEK_OPTIONS.value.indexOf(label)
    selectedMonday.value = idx !== -1
      ? WEEK_MONDAYS.value[idx]
      : parseMondayFromLabel(label)
  },
})

const prevWeekLabel = computed(() => {
  const prev = new Date(selectedMonday.value)
  prev.setDate(selectedMonday.value.getDate() - 7)
  return formatWeekLabel(prev)
})

const donutData = {
  labels: ['Power Users', 'Active', 'Silent'],
  datasets: [{
    data: [24, 38, 13],
    backgroundColor: ['#075e54', '#f59e0b', '#b7131a'],
    borderWidth: 0,
    hoverOffset: 4,
  }],
}

const donutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '65%',
  plugins: {
    legend: { display: false },
    tooltip: { enabled: false },
  },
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
  // ── Power Users (12) ────────────────────────────────────────────────────
  { initials: 'MB', avatarBg: '#075e54', name: 'Meenakshi Babu',    gramPanchayat: 'Hunsur GP',             classification: 'Power User', lastActive: 'Today',     msgsWeek: 52, avgMsgs: 50, trend:  14 },
  { initials: 'RK', avatarBg: '#075e54', name: 'Rajesh Kumar',      gramPanchayat: 'Bachahalli GP',          classification: 'Power User', lastActive: 'Today',     msgsWeek: 48, avgMsgs: 46, trend:  11 },
  { initials: 'VS', avatarBg: '#075e54', name: 'Vijayalakshmi S.',  gramPanchayat: 'Narasimharajapura GP',   classification: 'Power User', lastActive: 'Today',     msgsWeek: 46, avgMsgs: 44, trend:   9 },
  { initials: 'MN', avatarBg: '#075e54', name: 'Manjunath N.',      gramPanchayat: 'H.D. Kote GP',          classification: 'Power User', lastActive: 'Today',     msgsWeek: 45, avgMsgs: 43, trend:  12 },
  { initials: 'GR', avatarBg: '#075e54', name: 'Gayathri Rao',      gramPanchayat: 'Koppa GP',              classification: 'Power User', lastActive: 'Today',     msgsWeek: 44, avgMsgs: 42, trend:   7 },
  { initials: 'SN', avatarBg: '#075e54', name: 'Srinivas Naik',     gramPanchayat: 'Hullahalli GP',          classification: 'Power User', lastActive: 'Today',     msgsWeek: 43, avgMsgs: 41, trend:   8 },
  { initials: 'KD', avatarBg: '#075e54', name: 'Kavitha Devi',      gramPanchayat: 'Bettadapura GP',         classification: 'Power User', lastActive: 'Yesterday', msgsWeek: 42, avgMsgs: 40, trend:   6 },
  { initials: 'PR', avatarBg: '#075e54', name: 'Priya Ramesh',      gramPanchayat: 'Nagavalli GP',           classification: 'Power User', lastActive: 'Yesterday', msgsWeek: 41, avgMsgs: 39, trend:   7 },
  { initials: 'VB', avatarBg: '#075e54', name: 'Venkatesh Babu',    gramPanchayat: 'Kavalande GP',           classification: 'Power User', lastActive: 'Yesterday', msgsWeek: 40, avgMsgs: 38, trend:   6 },
  { initials: 'LK', avatarBg: '#075e54', name: 'Latha Kumar',       gramPanchayat: 'Nanjangud GP',           classification: 'Power User', lastActive: 'Yesterday', msgsWeek: 39, avgMsgs: 37, trend:   5 },
  { initials: 'HM', avatarBg: '#075e54', name: 'Hanumesh M.',       gramPanchayat: 'T. Narasipura GP',       classification: 'Power User', lastActive: 'Yesterday', msgsWeek: 38, avgMsgs: 36, trend:   8 },
  { initials: 'SP', avatarBg: '#075e54', name: 'Suresh Patil',      gramPanchayat: 'Saragur GP',             classification: 'Power User', lastActive: 'Apr 23',    msgsWeek: 37, avgMsgs: 35, trend:   5 },
  // ── Active (53) ─────────────────────────────────────────────────────────
  { initials: 'KR', avatarBg: '#16a34a', name: 'Kavitha R.',        gramPanchayat: 'Bannur GP',              classification: 'Active', lastActive: 'Today',     msgsWeek: 36, avgMsgs: 34, trend:   4 },
  { initials: 'AN', avatarBg: '#16a34a', name: 'Anitha N.',         gramPanchayat: 'Piriyapatna GP',         classification: 'Active', lastActive: 'Today',     msgsWeek: 34, avgMsgs: 32, trend:   3 },
  { initials: 'RS', avatarBg: '#16a34a', name: 'Ravi S.',           gramPanchayat: 'K.R. Nagar GP',          classification: 'Active', lastActive: 'Today',     msgsWeek: 33, avgMsgs: 31, trend:   2 },
  { initials: 'SM', avatarBg: '#16a34a', name: 'Suma M.',           gramPanchayat: 'Mysuru GP',              classification: 'Active', lastActive: 'Today',     msgsWeek: 32, avgMsgs: 30, trend:   3 },
  { initials: 'RN', avatarBg: '#16a34a', name: 'Rekha N.',          gramPanchayat: 'Yeslur GP',              classification: 'Active', lastActive: 'Today',     msgsWeek: 31, avgMsgs: 29, trend:   2 },
  { initials: 'BK', avatarBg: '#16a34a', name: 'Basavaraju K.',     gramPanchayat: 'Bilikere GP',            classification: 'Active', lastActive: 'Today',     msgsWeek: 30, avgMsgs: 28, trend:   4 },
  { initials: 'VR', avatarBg: '#16a34a', name: 'Vasantha Rani',     gramPanchayat: 'Antharasante GP',        classification: 'Active', lastActive: 'Yesterday', msgsWeek: 29, avgMsgs: 27, trend:   1 },
  { initials: 'PD', avatarBg: '#16a34a', name: 'Pushpa Devi',       gramPanchayat: 'Kenchanahalli GP',       classification: 'Active', lastActive: 'Yesterday', msgsWeek: 28, avgMsgs: 26, trend:   2 },
  { initials: 'MH', avatarBg: '#16a34a', name: 'Mahesh H.',         gramPanchayat: 'Hunsur GP',              classification: 'Active', lastActive: 'Yesterday', msgsWeek: 27, avgMsgs: 25, trend:   1 },
  { initials: 'NS', avatarBg: '#16a34a', name: 'Nirmala S.',        gramPanchayat: 'Bachahalli GP',          classification: 'Active', lastActive: 'Yesterday', msgsWeek: 26, avgMsgs: 24, trend:   0 },
  { initials: 'SV', avatarBg: '#16a34a', name: 'Savitha V.',        gramPanchayat: 'H.D. Kote GP',          classification: 'Active', lastActive: 'Yesterday', msgsWeek: 25, avgMsgs: 24, trend:   1 },
  { initials: 'GN', avatarBg: '#16a34a', name: 'Ganesh N.',         gramPanchayat: 'Koppa GP',               classification: 'Active', lastActive: 'Apr 23',    msgsWeek: 24, avgMsgs: 23, trend:  -1 },
  { initials: 'MJ', avatarBg: '#16a34a', name: 'Manjula J.',        gramPanchayat: 'Bettadapura GP',         classification: 'Active', lastActive: 'Apr 23',    msgsWeek: 23, avgMsgs: 22, trend:  -1 },
  { initials: 'LD', avatarBg: '#16a34a', name: 'Lokesh D.',         gramPanchayat: 'Hullahalli GP',          classification: 'Active', lastActive: 'Apr 23',    msgsWeek: 22, avgMsgs: 21, trend:  -2 },
  { initials: 'SR', avatarBg: '#16a34a', name: 'Sarala Rao',        gramPanchayat: 'Nagavalli GP',           classification: 'Active', lastActive: 'Apr 22',    msgsWeek: 22, avgMsgs: 20, trend:  -1 },
  { initials: 'VK', avatarBg: '#16a34a', name: 'Vidya K.',          gramPanchayat: 'Kavalande GP',           classification: 'Active', lastActive: 'Apr 22',    msgsWeek: 21, avgMsgs: 20, trend:  -2 },
  { initials: 'PG', avatarBg: '#16a34a', name: 'Praveen G.',        gramPanchayat: 'Nanjangud GP',           classification: 'Active', lastActive: 'Apr 22',    msgsWeek: 21, avgMsgs: 19, trend:   0 },
  { initials: 'HB', avatarBg: '#16a34a', name: 'Harish B.',         gramPanchayat: 'T. Narasipura GP',       classification: 'Active', lastActive: 'Apr 22',    msgsWeek: 20, avgMsgs: 19, trend:  -1 },
  { initials: 'KM', avatarBg: '#16a34a', name: 'Kamala M.',         gramPanchayat: 'Bannur GP',              classification: 'Active', lastActive: 'Apr 22',    msgsWeek: 20, avgMsgs: 18, trend:  -2 },
  { initials: 'DH', avatarBg: '#16a34a', name: 'Deepa Hegde',       gramPanchayat: 'Piriyapatna GP',         classification: 'Active', lastActive: 'Apr 21',    msgsWeek: 19, avgMsgs: 18, trend:  -3 },
  { initials: 'NG', avatarBg: '#16a34a', name: 'Nagesh G.',         gramPanchayat: 'K.R. Nagar GP',          classification: 'Active', lastActive: 'Apr 21',    msgsWeek: 19, avgMsgs: 18, trend:  -2 },
  { initials: 'RM', avatarBg: '#16a34a', name: 'Ramesh M.',         gramPanchayat: 'Saragur GP',             classification: 'Active', lastActive: 'Apr 21',    msgsWeek: 18, avgMsgs: 17, trend:  -2 },
  { initials: 'UL', avatarBg: '#16a34a', name: 'Usha Lakshmi',      gramPanchayat: 'Hunsur GP',              classification: 'Active', lastActive: 'Apr 21',    msgsWeek: 18, avgMsgs: 17, trend:  -1 },
  { initials: 'GS', avatarBg: '#16a34a', name: 'Girish S.',         gramPanchayat: 'Bilikere GP',            classification: 'Active', lastActive: 'Apr 20',    msgsWeek: 17, avgMsgs: 16, trend:  -3 },
  { initials: 'PL', avatarBg: '#16a34a', name: 'Pushpalatha',       gramPanchayat: 'Kenchanahalli GP',       classification: 'Active', lastActive: 'Apr 20',    msgsWeek: 17, avgMsgs: 16, trend:  -2 },
  { initials: 'AL', avatarBg: '#16a34a', name: 'Ashwini L.',        gramPanchayat: 'Antharasante GP',        classification: 'Active', lastActive: 'Apr 20',    msgsWeek: 16, avgMsgs: 15, trend:  -3 },
  { initials: 'MD', avatarBg: '#16a34a', name: 'Mohan Das',         gramPanchayat: 'Yeslur GP',              classification: 'Active', lastActive: 'Apr 20',    msgsWeek: 16, avgMsgs: 15, trend:  -4 },
  { initials: 'BR', avatarBg: '#16a34a', name: 'Bhavana R.',        gramPanchayat: 'Bachahalli GP',          classification: 'Active', lastActive: 'Apr 19',    msgsWeek: 15, avgMsgs: 15, trend:  -2 },
  { initials: 'SS', avatarBg: '#16a34a', name: 'Santosh S.',        gramPanchayat: 'H.D. Kote GP',          classification: 'Active', lastActive: 'Apr 19',    msgsWeek: 15, avgMsgs: 14, trend:  -3 },
  { initials: 'MD2',avatarBg: '#16a34a', name: 'Manjula D.',        gramPanchayat: 'Koppa GP',               classification: 'Active', lastActive: 'Apr 19',    msgsWeek: 14, avgMsgs: 14, trend:  -2 },
  { initials: 'RB', avatarBg: '#16a34a', name: 'Raghu B.',          gramPanchayat: 'Narasimharajapura GP',   classification: 'Active', lastActive: 'Apr 19',    msgsWeek: 14, avgMsgs: 13, trend:  -3 },
  { initials: 'SG', avatarBg: '#16a34a', name: 'Swathi G.',         gramPanchayat: 'Nanjangud GP',           classification: 'Active', lastActive: 'Apr 18',    msgsWeek: 13, avgMsgs: 13, trend:  -2 },
  { initials: 'KP', avatarBg: '#16a34a', name: 'Kavya P.',          gramPanchayat: 'T. Narasipura GP',       classification: 'Active', lastActive: 'Apr 18',    msgsWeek: 13, avgMsgs: 12, trend:  -3 },
  { initials: 'DP', avatarBg: '#16a34a', name: 'Divya P.',          gramPanchayat: 'Bannur GP',              classification: 'Active', lastActive: 'Apr 18',    msgsWeek: 12, avgMsgs: 12, trend:  -2 },
  { initials: 'HA', avatarBg: '#16a34a', name: 'Hemavathi A.',      gramPanchayat: 'Piriyapatna GP',         classification: 'Active', lastActive: 'Apr 18',    msgsWeek: 12, avgMsgs: 11, trend:  -3 },
  { initials: 'NK', avatarBg: '#16a34a', name: 'Nagaraj K.',        gramPanchayat: 'K.R. Nagar GP',          classification: 'Active', lastActive: 'Apr 17',    msgsWeek: 11, avgMsgs: 11, trend:  -4 },
  { initials: 'PC', avatarBg: '#16a34a', name: 'Prabha C.',         gramPanchayat: 'Saragur GP',             classification: 'Active', lastActive: 'Apr 17',    msgsWeek: 11, avgMsgs: 11, trend:  -3 },
  { initials: 'AB', avatarBg: '#16a34a', name: 'Anand B.',          gramPanchayat: 'Hunsur GP',              classification: 'Active', lastActive: 'Apr 17',    msgsWeek: 11, avgMsgs: 10, trend:  -4 },
  { initials: 'MB3',avatarBg: '#16a34a', name: 'Mahadevan B.',      gramPanchayat: 'Bilikere GP',            classification: 'Active', lastActive: 'Apr 17',    msgsWeek: 10, avgMsgs: 10, trend:  -3 },
  { initials: 'SU', avatarBg: '#16a34a', name: 'Shruthi U.',        gramPanchayat: 'Kenchanahalli GP',       classification: 'Active', lastActive: 'Apr 16',    msgsWeek: 10, avgMsgs: 10, trend:  -4 },
  { initials: 'TN', avatarBg: '#16a34a', name: 'Thippeswamy N.',    gramPanchayat: 'Antharasante GP',        classification: 'Active', lastActive: 'Apr 16',    msgsWeek: 10, avgMsgs:  9, trend:  -3 },
  { initials: 'VN', avatarBg: '#16a34a', name: 'Vinayaka N.',       gramPanchayat: 'Yeslur GP',              classification: 'Active', lastActive: 'Apr 16',    msgsWeek: 10, avgMsgs:  9, trend:  -5 },
  { initials: 'GK', avatarBg: '#16a34a', name: 'Gururaj K.',        gramPanchayat: 'Bachahalli GP',          classification: 'Active', lastActive: 'Apr 16',    msgsWeek: 10, avgMsgs:  9, trend:  -4 },
  { initials: 'RD', avatarBg: '#16a34a', name: 'Rohini D.',         gramPanchayat: 'Nagavalli GP',           classification: 'Active', lastActive: 'Apr 15',    msgsWeek: 10, avgMsgs:  9, trend:  -5 },
  { initials: 'JS', avatarBg: '#16a34a', name: 'Jayamma S.',        gramPanchayat: 'H.D. Kote GP',          classification: 'Active', lastActive: 'Apr 15',    msgsWeek: 10, avgMsgs:  9, trend:  -4 },
  { initials: 'KB', avatarBg: '#16a34a', name: 'Krishna Babu',      gramPanchayat: 'Kavalande GP',           classification: 'Active', lastActive: 'Apr 15',    msgsWeek: 10, avgMsgs:  9, trend:  -3 },
  { initials: 'SC', avatarBg: '#16a34a', name: 'Sowmya C.',         gramPanchayat: 'Koppa GP',               classification: 'Active', lastActive: 'Apr 15',    msgsWeek: 10, avgMsgs:  9, trend:  -5 },
  { initials: 'PK', avatarBg: '#16a34a', name: 'Parvathi K.',       gramPanchayat: 'Bettadapura GP',         classification: 'Active', lastActive: 'Apr 14',    msgsWeek: 10, avgMsgs:  9, trend:  -6 },
  { initials: 'DN', avatarBg: '#16a34a', name: 'Dinesh N.',         gramPanchayat: 'Hullahalli GP',          classification: 'Active', lastActive: 'Apr 14',    msgsWeek: 10, avgMsgs:  9, trend:  -5 },
  { initials: 'LR', avatarBg: '#16a34a', name: 'Lalitha Rani',      gramPanchayat: 'Narasimharajapura GP',   classification: 'Active', lastActive: 'Apr 14',    msgsWeek: 10, avgMsgs:  9, trend:  -6 },
  { initials: 'BM', avatarBg: '#16a34a', name: 'Basamma M.',        gramPanchayat: 'T. Narasipura GP',       classification: 'Active', lastActive: 'Apr 14',    msgsWeek: 10, avgMsgs:  9, trend:  -4 },
  { initials: 'RW', avatarBg: '#16a34a', name: 'Rangaswamy S.',     gramPanchayat: 'Bannur GP',              classification: 'Active', lastActive: 'Apr 13',    msgsWeek: 10, avgMsgs:  9, trend:  -7 },
  { initials: 'UK', avatarBg: '#16a34a', name: 'Usha K.',           gramPanchayat: 'K.R. Nagar GP',          classification: 'Active', lastActive: 'Apr 13',    msgsWeek: 10, avgMsgs:  9, trend:  -5 },
  // ── Silent (25) ─────────────────────────────────────────────────────────
  { initials: 'SK', avatarBg: '#9ca3af', name: 'Shobha K.',         gramPanchayat: 'Piriyapatna GP',         classification: 'Silent', lastActive: 'Apr 12',    msgsWeek:  4, avgMsgs:  5, trend: -18 },
  { initials: 'GM', avatarBg: '#9ca3af', name: 'Geetha M.',         gramPanchayat: 'Saragur GP',             classification: 'Silent', lastActive: 'Apr 10',    msgsWeek:  3, avgMsgs:  4, trend: -15 },
  { initials: 'MK', avatarBg: '#9ca3af', name: 'Muniraju K.',       gramPanchayat: 'Mysuru GP',              classification: 'Silent', lastActive: 'Apr 8',     msgsWeek:  3, avgMsgs:  4, trend: -12 },
  { initials: 'RH', avatarBg: '#9ca3af', name: 'Roopa H.',          gramPanchayat: 'Antharasante GP',        classification: 'Silent', lastActive: 'Apr 7',     msgsWeek:  2, avgMsgs:  3, trend: -20 },
  { initials: 'CP', avatarBg: '#9ca3af', name: 'Channappa',         gramPanchayat: 'Kenchanahalli GP',       classification: 'Silent', lastActive: 'Apr 6',     msgsWeek:  2, avgMsgs:  3, trend: -22 },
  { initials: 'VL', avatarBg: '#9ca3af', name: 'Vimala L.',         gramPanchayat: 'Hunsur GP',              classification: 'Silent', lastActive: 'Apr 5',     msgsWeek:  2, avgMsgs:  3, trend: -18 },
  { initials: 'SB', avatarBg: '#9ca3af', name: 'Siddappa B.',       gramPanchayat: 'Bilikere GP',            classification: 'Silent', lastActive: 'Apr 4',     msgsWeek:  1, avgMsgs:  2, trend: -25 },
  { initials: 'NM', avatarBg: '#9ca3af', name: 'Nalini M.',         gramPanchayat: 'Yeslur GP',              classification: 'Silent', lastActive: 'Apr 3',     msgsWeek:  1, avgMsgs:  2, trend: -30 },
  { initials: 'TS', avatarBg: '#9ca3af', name: 'Thimmappa S.',      gramPanchayat: 'Bachahalli GP',          classification: 'Silent', lastActive: 'Apr 1',     msgsWeek:  1, avgMsgs:  2, trend: -28 },
  { initials: 'KN', avatarBg: '#9ca3af', name: 'Komala N.',         gramPanchayat: 'Nagavalli GP',           classification: 'Silent', lastActive: 'Mar 30',    msgsWeek:  1, avgMsgs:  2, trend: -25 },
  { initials: 'GL', avatarBg: '#9ca3af', name: 'Govinda L.',        gramPanchayat: 'Kavalande GP',           classification: 'Silent', lastActive: 'Mar 28',    msgsWeek:  1, avgMsgs:  2, trend: -22 },
  { initials: 'RG', avatarBg: '#9ca3af', name: 'Radha G.',          gramPanchayat: 'Nanjangud GP',           classification: 'Silent', lastActive: 'Mar 25',    msgsWeek:  1, avgMsgs:  2, trend: -30 },
  { initials: 'BN', avatarBg: '#9ca3af', name: 'Basavanna N.',      gramPanchayat: 'H.D. Kote GP',          classification: 'Silent', lastActive: 'Mar 22',    msgsWeek:  0, avgMsgs:  1, trend: -35 },
  { initials: 'ML', avatarBg: '#9ca3af', name: 'Mahadevi L.',       gramPanchayat: 'T. Narasipura GP',       classification: 'Silent', lastActive: 'Mar 20',    msgsWeek:  0, avgMsgs:  1, trend: -40 },
  { initials: 'SL', avatarBg: '#9ca3af', name: 'Sunitha L.',        gramPanchayat: 'Koppa GP',               classification: 'Silent', lastActive: 'Mar 18',    msgsWeek:  0, avgMsgs:  1, trend: -35 },
  { initials: 'KS', avatarBg: '#9ca3af', name: 'Kempamma S.',       gramPanchayat: 'Bettadapura GP',         classification: 'Silent', lastActive: 'Mar 15',    msgsWeek:  0, avgMsgs:  1, trend: -45 },
  { initials: 'HN', avatarBg: '#9ca3af', name: 'Honnamma N.',       gramPanchayat: 'Hullahalli GP',          classification: 'Silent', lastActive: 'Mar 12',    msgsWeek:  0, avgMsgs:  1, trend: -38 },
  { initials: 'MS', avatarBg: '#9ca3af', name: 'Malathi S.',        gramPanchayat: 'Piriyapatna GP',         classification: 'Silent', lastActive: 'Mar 10',    msgsWeek:  0, avgMsgs:  1, trend: -42 },
  { initials: 'LG', avatarBg: '#9ca3af', name: 'Lalitha G.',        gramPanchayat: 'Narasimharajapura GP',   classification: 'Silent', lastActive: 'Mar 8',     msgsWeek:  0, avgMsgs:  1, trend: -40 },
  { initials: 'PB', avatarBg: '#9ca3af', name: 'Puttamma B.',       gramPanchayat: 'K.R. Nagar GP',          classification: 'Silent', lastActive: 'Mar 5',     msgsWeek:  0, avgMsgs:  0, trend: -50 },
  { initials: 'MG', avatarBg: '#9ca3af', name: 'Mariyamma G.',      gramPanchayat: 'Saragur GP',             classification: 'Silent', lastActive: 'Mar 3',     msgsWeek:  0, avgMsgs:  0, trend: -48 },
  { initials: 'GS2',avatarBg: '#9ca3af', name: 'Gangamma S.',       gramPanchayat: 'Bannur GP',              classification: 'Silent', lastActive: 'Feb 28',    msgsWeek:  0, avgMsgs:  0, trend: -52 },
  { initials: 'BS', avatarBg: '#9ca3af', name: 'Bhagamma S.',       gramPanchayat: 'Mysuru GP',              classification: 'Silent', lastActive: 'Feb 20',    msgsWeek:  0, avgMsgs:  0, trend: -55 },
  { initials: 'KL', avatarBg: '#9ca3af', name: 'Kamakshi L.',       gramPanchayat: 'Antharasante GP',        classification: 'Silent', lastActive: 'Feb 10',    msgsWeek:  0, avgMsgs:  0, trend: -60 },
  { initials: 'DS', avatarBg: '#9ca3af', name: 'Devamma S.',        gramPanchayat: 'Kenchanahalli GP',       classification: 'Silent', lastActive: 'Jan 30',    msgsWeek:  0, avgMsgs:  0, trend: -65 },
]

function classificationBg(c: Classification): string {
  if (c === 'Power User') return '#d4e7cf'
  if (c === 'Active')     return '#f9e9cc'
  return '#fff1f2'
}
function classificationColor(c: Classification): string {
  if (c === 'Power User') return '#075e54'
  if (c === 'Active')     return '#b77224'
  return '#b7131a'
}
</script>

<template>
  <div class="al-root">

    <!-- Accessibility Bar -->
    <div class="al-access-bar">
      <div class="al-access-bar__left">
        <span class="al-access-bar__flag">🇮🇳</span>
        <div class="al-access-bar__gov">
          <a href="https://www.india.gov.in/" target="_blank" class="al-access-bar__gov-link">Government of India</a>
          <span class="material-icons al-access-bar__ext-icon">open_in_new</span>
        </div>
      </div>
      <div class="al-access-bar__right">
        <span class="al-access-bar__skip">Skip to Main Content</span>
        <span class="al-access-bar__sep"></span>
        <div class="al-access-bar__font-size">
          <span class="al-access-bar__font-sm">A-</span>
          <span class="al-access-bar__font-md">A</span>
          <span class="al-access-bar__font-lg">A+</span>
        </div>
        <span class="al-access-bar__sep"></span>
        <span class="al-access-bar__theme">🎨</span>
        <span class="al-access-bar__sep"></span>
        <div class="al-access-bar__more">
          <span>♿</span>
          <span class="al-access-bar__more-text">More</span>
        </div>
      </div>
    </div>

    <!-- Header -->
    <div class="al-header">
      <RouterLink to="/arivu" class="al-header__logo" style="text-decoration:none;">
        <div class="al-header__logo-icon">W</div>
        <div class="al-header__logo-text">
          <span class="al-header__logo-title">Arivu Mitra</span>
          <span class="al-header__logo-sub">Admin Dashboard</span>
        </div>
      </RouterLink>
      <nav class="al-header__nav">
        <RouterLink to="/arivu" class="al-header__nav-link" style="text-decoration:none;">Home</RouterLink>
        <span class="al-header__nav-link">Settings</span>
        <span class="al-header__nav-link">Contact</span>
        <span class="al-header__nav-link">Help</span>
      </nav>
      <div class="al-spacer"></div>
      <div class="al-header__admin">
        <span class="al-header__admin-label">State Admin&nbsp;&nbsp;•&nbsp;&nbsp;Karnataka</span>
        <div class="al-header__avatar">SA</div>
      </div>
    </div>

    <!-- Body -->
    <div class="al-body">

      <!-- Sidebar -->
      <aside class="al-sidebar" :class="{ 'al-sidebar--collapsed': isSidebarCollapsed }">
        <div class="al-sidebar__header">
          <span v-if="!isSidebarCollapsed" class="al-sidebar__header-title">MENU</span>
          <button class="al-sidebar__toggle" @click="arivuUi.toggleSidebar()">
            <span class="material-icons" style="font-size:22px;line-height:1;">{{ isSidebarCollapsed ? 'chevron_right' : 'chevron_left' }}</span>
          </button>
        </div>
        <RouterLink to="/arivu" class="al-sidebar__item al-sidebar__item--border" style="text-decoration:none;">
          <span class="material-icons al-sidebar__ov-icon">grid_view</span>
          <span v-if="!isSidebarCollapsed" class="al-sidebar__label al-sidebar__label--dark">Overview</span>
        </RouterLink>
        <template v-for="item in navItems" :key="item.label">
          <RouterLink
            v-if="item.route"
            :to="item.route"
            class="al-sidebar__item al-sidebar__item--border"
            :class="{ 'al-sidebar__item--active': item.label === 'Librarian Activity' }"
            style="text-decoration:none;"
          >
            <span class="al-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="al-sidebar__label" :class="{ 'al-sidebar__label--white': item.label === 'Librarian Activity' }">{{ item.label }}</span>
          </RouterLink>
          <div v-else class="al-sidebar__item al-sidebar__item--border">
            <span class="al-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="al-sidebar__label">{{ item.label }}</span>
            <span v-if="item.hasDot && !isSidebarCollapsed" class="al-sidebar__dot"></span>
          </div>
        </template>
      </aside>

      <!-- Main -->
      <main class="al-main">

        <!-- Page header -->
        <div class="al-title-block">
          <div class="al-title-row">
            <div class="al-title-row__left">
              <div class="al-breadcrumb">
                <RouterLink to="/arivu" class="al-breadcrumb__link">Karnataka</RouterLink>
                <span class="al-breadcrumb__sep">›</span>
                <span class="al-breadcrumb__current">Active Librarians</span>
              </div>

              <RouterLink to="/arivu/active-librarians/state" class="al-drilldown-link">
                View by State › District › Taluk
              </RouterLink>

              <span class="al-title-row__heading">Active Librarians</span>

              <div class="al-legend-time-row">
                <div class="al-class-legend">
                  <div class="al-class-legend__item">
                    <span class="al-class-legend__dot" style="background:#b7131a;"></span>
                    <span class="al-class-legend__label" style="color:#b7131a;">Silent</span>
                    <span class="al-class-legend__desc">(≤2 msgs/wk)</span>
                  </div>
                  <div class="al-class-legend__item">
                    <span class="al-class-legend__dot" style="background:#f59e0b;"></span>
                    <span class="al-class-legend__label" style="color:#b77224;">Active</span>
                    <span class="al-class-legend__desc">(3–9 msgs/wk)</span>
                  </div>
                  <div class="al-class-legend__item">
                    <span class="al-class-legend__dot" style="background:#075e54;"></span>
                    <span class="al-class-legend__label" style="color:#075e54;">Power</span>
                    <span class="al-class-legend__desc">(10+ msgs/wk)</span>
                  </div>
                </div>
                <div class="al-spacer"></div>
                <TimeRangeDropdown v-model="selectedWeek" :options="WEEK_OPTIONS" :frozen-options="frozenWeeks" />
              </div>
            </div>
          </div>

          <!-- Two-column stats panel -->
          <div class="al-stats-panel">

            <!-- Left: messaging metrics -->
            <div class="al-stats-left">
              <div class="al-metric">
                <span class="al-metric__label">Avg messages / week per librarian</span>
                <span class="al-metric__value">18</span>
              </div>
              <div class="al-metric-divider"></div>
              <div class="al-metric">
                <span class="al-metric__label">Avg messages per librarian ({{ selectedWeek }})</span>
                <span class="al-metric__value">22</span>
                <TrendIndicator :percentage="14" direction="up" :label="`vs ${prevWeekLabel}`" />
              </div>
            </div>

            <!-- Right: donut chart -->
            <div class="al-stats-right">
              <div class="al-donut-area">
                <div class="al-donut-wrap">
                  <Doughnut :data="donutData" :options="donutOptions" />
                </div>
                <div class="al-donut-legend">
                  <div class="al-legend-item">
                    <span class="al-legend-dot" style="background:#b7131a;"></span>
                    <div class="al-legend-text">
                      <span class="al-legend-pct">14%</span>
                      <span class="al-legend-name">Silent</span>
                      <span class="al-legend-count">13 librarians</span>
                    </div>
                  </div>
                  <div class="al-legend-item">
                    <span class="al-legend-dot" style="background:#f59e0b;"></span>
                    <div class="al-legend-text">
                      <span class="al-legend-pct">42%</span>
                      <span class="al-legend-name">Active</span>
                      <span class="al-legend-count">38 librarians</span>
                    </div>
                  </div>
                  <div class="al-legend-item">
                    <span class="al-legend-dot" style="background:#075e54;"></span>
                    <div class="al-legend-text">
                      <span class="al-legend-pct">27%</span>
                      <span class="al-legend-name">Power Users</span>
                      <span class="al-legend-count">24 librarians</span>
                    </div>
                  </div>
                </div>
              </div>
              <div class="al-donut-totals">
                Total librarians: 90&nbsp;&nbsp;|&nbsp;&nbsp;Power: 24&nbsp;&nbsp;|&nbsp;&nbsp;Active: 38&nbsp;&nbsp;|&nbsp;&nbsp;Silent: 13
              </div>
            </div>

          </div>
        </div>

        <!-- Librarian Classification -->
        <LibrarianClassification
          context="All Librarians"
          v-model:selected-week="selectedWeek"
          :week-options="WEEK_OPTIONS"
        />

        <!-- Librarians table -->
        <div class="al-table-card">
          <div class="al-table-card__header">
            <div class="al-table-card__titles">
              <span class="al-table-card__title">Library Supervisors</span>
              <span class="al-table-card__sub">Pilot cohort — 90 enrolled librarians</span>
            </div>
            <div class="al-spacer"></div>
            <TimeRangeDropdown v-model="selectedWeek" :options="WEEK_OPTIONS" :frozen-options="frozenWeeks" />
          </div>

          <table class="al-table">
            <thead>
              <tr class="al-table__head-row">
                <th class="al-table__th al-table__th--name">Name</th>
                <th class="al-table__th">Gram Panchayat</th>
                <th class="al-table__th al-table__th--num">No. of messages<br><span class="al-table__th-sub">({{ selectedWeek }})</span></th>
                <th class="al-table__th">Classification</th>
                <th class="al-table__th">Last active</th>
                <th class="al-table__th al-table__th--num">Trend<br><span class="al-table__th-sub">compared to {{ prevWeekLabel }}</span></th>
                <th class="al-table__th">More Details</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="lib in librarians"
                :key="lib.name"
                class="al-table__row"
                :class="{ 'al-table__row--selected': selectedLibrarian === lib.name }"
                @click="selectedLibrarian = lib.name"
              >
                <td class="al-table__td al-table__td--name">
                  <div class="al-avatar" :style="{ background: lib.avatarBg }">{{ lib.initials }}</div>
                  <span class="al-lib-name">{{ lib.name }}</span>
                </td>
                <td class="al-table__td al-table__td--gp">{{ lib.gramPanchayat }}</td>
                <td class="al-table__td al-table__td--num">{{ lib.msgsWeek }}</td>
                <td class="al-table__td">
                  <span
                    class="al-badge"
                    :style="{
                      background: classificationBg(lib.classification),
                      color: classificationColor(lib.classification),
                    }"
                  >{{ lib.classification }}</span>
                </td>
                <td class="al-table__td al-table__td--muted">{{ lib.lastActive }}</td>
                <td class="al-table__td al-table__td--num">
                  <span :class="lib.trend >= 0 ? 'al-trend al-trend--up' : 'al-trend al-trend--down'">
                    {{ lib.trend >= 0 ? '↑' : '↓' }} {{ lib.trend > 0 ? '+' : '' }}{{ lib.trend }}%
                  </span>
                </td>
                <td class="al-table__td" @click.stop>
                  <MoreDetailsLink :to="{ name: 'arivu-librarian', params: { name: lib.name } }" />
                </td>
              </tr>
            </tbody>
          </table>

          <div class="al-table-card__footer">
            Showing all {{ librarians.length }} librarians in the pilot cohort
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
.al-root {
  display: flex; flex-direction: column; height: 100vh; overflow: hidden;
  background: #ece5dd; font-family: 'Noto Sans', sans-serif;
}
.al-spacer { flex: 1 0 0; min-width: 0; }

/* ── Accessibility Bar ────────────────────────────────────────────── */
.al-access-bar {
  background: #075e54; display: flex; align-items: center;
  justify-content: space-between; padding: 0 24px; height: 41px; flex-shrink: 0;
}
.al-access-bar__left  { display: flex; align-items: center; gap: 12px; }
.al-access-bar__flag  { font-size: 18px; }
.al-access-bar__gov   { display: flex; align-items: center; gap: 4px; }
.al-access-bar__gov-link { color: white; font-size: 14px; font-weight: 500; text-decoration: none; }
.al-access-bar__gov-link:hover { text-decoration: underline; }
.al-access-bar__ext-icon { font-size: 12px; line-height: 1; color: white; opacity: 0.7; }
.al-access-bar__right { display: flex; align-items: center; gap: 24px; }
.al-access-bar__skip  { color: white; font-size: 14px; font-weight: 500; }
.al-access-bar__sep   { width: 1px; height: 20px; background: rgba(255,255,255,0.3); }
.al-access-bar__font-size { display: flex; align-items: center; gap: 8px; color: white; }
.al-access-bar__font-sm { font-size: 12px; opacity: 0.6; }
.al-access-bar__font-md { font-size: 14px; }
.al-access-bar__font-lg { font-size: 16px; }
.al-access-bar__theme { font-size: 16px; color: white; cursor: pointer; }
.al-access-bar__more  { display: flex; align-items: center; gap: 8px; color: white; cursor: pointer; }
.al-access-bar__more-text { font-size: 14px; font-weight: 500; }

/* ── Header ──────────────────────────────────────────────────────── */
.al-header {
  background: white; border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center; gap: 48px; padding: 12px 24px; flex-shrink: 0;
}
.al-header__logo      { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
.al-header__logo-icon {
  background: #25d366; width: 32px; height: 32px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700;
}
.al-header__logo-text  { display: flex; flex-direction: column; gap: 1px; }
.al-header__logo-title { color: #212121; font-size: 15px; font-weight: 600; }
.al-header__logo-sub   { color: #757575; font-size: 14px; }
.al-header__nav        { display: flex; align-items: center; gap: 28px; }
.al-header__nav-link   { color: #757575; font-size: 14px; font-weight: 500; cursor: pointer; }
.al-header__nav-link:hover { color: #212121; }
.al-header__admin      { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.al-header__admin-label { color: #757575; font-size: 14px; white-space: pre; }
.al-header__avatar {
  background: #075e54; width: 32px; height: 32px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700;
}

/* ── Body ─────────────────────────────────────────────────────────── */
.al-body { display: flex; flex: 1 1 0; min-height: 0; overflow: hidden; }

/* ── Sidebar ──────────────────────────────────────────────────────── */
.al-sidebar {
  background: white; border-right: 1px solid #e5e7eb; width: 240px;
  flex-shrink: 0; display: flex; flex-direction: column; gap: 2px;
  padding: 0 12px 16px; overflow-y: auto; height: 100%; transition: width 0.2s ease;
}
.al-sidebar--collapsed { width: 56px; padding: 0 6px 16px; }
.al-sidebar__header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 4px; border-bottom: 1px solid #e5e7eb; margin-bottom: 4px; flex-shrink: 0;
}
.al-sidebar__header-title { color: #212121; font-size: 14px; font-weight: 500; }
.al-sidebar__toggle { border: none; background: transparent; cursor: pointer; color: #757575; font-size: 18px; }
.al-sidebar__toggle:hover { color: #212121; }
.al-sidebar__item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 8px; cursor: pointer; }
.al-sidebar__item--border { border-bottom: 1px solid #c6c6c6; }
.al-sidebar__item--border:hover { background: #f9fafb; }
.al-sidebar__ov-icon { font-size: 18px; line-height: 1; flex-shrink: 0; color: black; }
.al-sidebar__emoji   { font-size: 16px; width: 21px; text-align: center; flex-shrink: 0; }
.al-sidebar__label   { color: #757575; font-size: 14px; flex: 1; }
.al-sidebar__label--dark { color: #212121; font-weight: 500; }
.al-sidebar__label--white { color: white; font-weight: 600; }
.al-sidebar__dot     { width: 6px; height: 6px; background: #b7131a; border-radius: 3px; }

/* ── Main ─────────────────────────────────────────────────────────── */
.al-main {
  flex: 1 1 0; min-width: 0; background: #ece5dd; padding: 20px;
  display: flex; flex-direction: column; gap: 16px; overflow-y: auto;
}

/* ── Title block ──────────────────────────────────────────────────── */
.al-title-block { display: flex; flex-direction: column; flex-shrink: 0; }

.al-title-row {
  background: white; border-bottom: 1px solid #e5e7eb;
  border-radius: 8px 8px 0 0;
  display: flex; align-items: flex-start; gap: 10px; padding: 16px 20px 12px;
}
.al-title-row__left    { display: flex; flex-direction: column; gap: 8px; flex: 1; }
.al-title-row__heading { color: #212121; font-size: 22px; font-weight: 700; }

.al-legend-time-row {
  display: flex; align-items: center; gap: 12px;
}
.al-time-range {
  display: flex; align-items: center; gap: 8px; flex-shrink: 0;
}
.al-time-range__label {
  font-size: 14px; font-weight: 600; color: #212121; white-space: nowrap;
}

.al-breadcrumb         { display: flex; align-items: center; gap: 6px; }
.al-breadcrumb__link   { color: #075e54; font-size: 14px; font-weight: 500; text-decoration: none; }
.al-breadcrumb__link:hover { text-decoration: underline; }
.al-breadcrumb__sep    { color: #9ca3af; font-size: 14px; }
.al-breadcrumb__current { color: #212121; font-size: 14px; font-weight: 600; }

.al-drilldown-link {
  color: #075e54; font-size: 14px; font-weight: 500;
  text-decoration: underline; text-underline-offset: 3px;
}
.al-drilldown-link:hover { color: #075e54; }

.al-health-badge {
  display: flex; align-items: center; gap: 6px;
  background: #f0fdf4; border: 1px solid #bbf7d0;
  border-radius: 20px; padding: 4px 12px; flex-shrink: 0;
}
.al-health-badge__dot   { width: 8px; height: 8px; background: #16a34a; border-radius: 50%; flex-shrink: 0; }
.al-health-badge__label { color: #16a34a; font-size: 14px; font-weight: 600; white-space: nowrap; }

/* ── Classification legend ──────────────────────────────────────────── */
.al-class-legend {
  display: flex; align-items: center; gap: 24px; flex-wrap: wrap; margin-top: 4px;
}
.al-class-legend__item {
  display: flex; align-items: center; gap: 7px; font-size: 14px;
}
.al-class-legend__dot   { width: 14px; height: 14px; border-radius: 50%; flex-shrink: 0; }
.al-class-legend__label { font-weight: 600; }
.al-class-legend__desc  { color: #757575; }

/* Two-column stats panel */
.al-stats-panel {
  background: white; border-radius: 0 0 8px 8px;
  box-shadow: 0 1px 3px 0 rgba(0,0,0,0.06);
  display: flex; flex-wrap: wrap; min-height: 140px;
}

/* Left column */
.al-stats-left {
  flex: 0 0 38%; min-width: 280px; border-right: 1px solid #e5e7eb; border-bottom: 1px solid #e5e7eb;
  display: flex; flex-direction: column; justify-content: center;
  gap: 0; padding: 20px 24px;
}
.al-metric { display: flex; flex-direction: column; gap: 4px; }
.al-metric__label { color: #757575; font-size: 14px; font-weight: 500; }
.al-metric__value { color: #212121; font-size: 28px; font-weight: 700; line-height: 1.1; }
.al-metric-divider { height: 1px; background: #e5e7eb; margin: 14px 0; }

/* Right column */
.al-stats-right {
  flex: 1 1 0; min-width: 280px;
  display: flex; flex-direction: column; padding: 16px 20px 12px;
}
.al-donut-area {
  display: flex; align-items: center; gap: 20px; flex: 1 1 0;
}
.al-donut-wrap { width: 110px; height: 110px; flex-shrink: 0; }
.al-donut-legend {
  display: flex; flex-direction: column; gap: 10px; flex: 1 1 0;
}
.al-legend-item {
  display: flex; align-items: center; gap: 10px;
}
.al-legend-dot {
  width: 12px; height: 12px; border-radius: 50%; flex-shrink: 0;
}
.al-legend-text {
  display: flex; align-items: baseline; gap: 8px; flex-wrap: wrap;
}
.al-legend-pct   { font-size: 20px; font-weight: 700; color: #212121; line-height: 1; }
.al-legend-name  { font-size: 14px; font-weight: 600; color: #212121; }
.al-legend-count { font-size: 14px; color: #757575; }
.al-donut-totals {
  font-size: 13px; color: #757575; font-weight: 500;
  border-top: 1px solid #e5e7eb; margin-top: 10px; padding-top: 8px;
}

/* ── Table card ───────────────────────────────────────────────────── */
.al-table-card {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex; flex-direction: column; flex-shrink: 0; overflow: hidden;
}
.al-table-card__header {
  border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center; padding: 12px 16px; gap: 12px;
}
.al-table-card__titles { display: flex; flex-direction: column; gap: 2px; }
.al-table-card__title  { color: #212121; font-size: 14px; font-weight: 700; }
.al-table-card__sub    { color: #757575; font-size: 14px; }

.al-table { width: 100%; border-collapse: collapse; font-size: 14px; }
.al-table__head-row { background: #f9fafb; }
.al-table__th {
  color: #757575; font-size: 14px; font-weight: 600; text-align: left;
  padding: 8px 12px; border-bottom: 1px solid #e5e7eb; white-space: nowrap;
}
.al-table__th:first-child { padding-left: 16px; }
.al-table__th:last-child  { padding-right: 16px; }
.al-table__th--name { width: 200px; }
.al-table__th--num  { text-align: center; }
.al-table__th-sub   { font-size: 12px; font-weight: 400; color: #9ca3af; }

.al-table__row {
  border-bottom: 1px solid #e5e7eb; cursor: pointer; transition: background 0.1s;
}
.al-table__row:hover        { background: #f9fafb; }
.al-table__row--selected    { background: #f0fdf4; border-left: 3px solid #075e54; }

.al-table__td         { padding: 10px 12px; color: #212121; vertical-align: middle; }
.al-table__td:first-child { padding-left: 16px; }
.al-table__td:last-child  { padding-right: 16px; }
.al-table__td--name   { display: flex; align-items: center; gap: 8px; }
.al-table__td--gp     { color: #757575; font-size: 14px; }
.al-table__td--muted  { color: #757575; }
.al-table__td--num    { text-align: center; }

.al-avatar {
  width: 30px; height: 30px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 12px; font-weight: 700; flex-shrink: 0;
}
.al-lib-name { font-weight: 500; color: #212121; }

.al-badge {
  display: inline-block; padding: 2px 8px; border-radius: 4px;
  font-size: 14px; font-weight: 600; white-space: nowrap;
}

.al-trend        { font-size: 14px; font-weight: 600; }
.al-trend--up    { color: #16a34a; }
.al-trend--down  { color: #b7131a; }

.al-table-card__footer {
  padding: 10px 16px; color: #757575; font-size: 14px;
  border-top: 1px solid #e5e7eb; flex-shrink: 0;
}
</style>
