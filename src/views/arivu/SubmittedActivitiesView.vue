<script setup lang="ts">
import { ref, computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useArivuUiStore } from '@/stores/arivu-ui'
import SubmittedActivitiesOverTime from '@/components/arivu/SubmittedActivitiesOverTime.vue'
import ActivityDistribution from '@/components/arivu/ActivityDistribution.vue'
import ActivitySubmissionConsistency from '@/components/arivu/ActivitySubmissionConsistency.vue'
import MoreDetailsLink from '@/components/arivu/MoreDetailsLink.vue'
import TimeRangeDropdown from '@/components/arivu/TimeRangeDropdown.vue'

const arivuUi = useArivuUiStore()
const { isSidebarCollapsed } = storeToRefs(arivuUi)

// ── Week filter ────────────────────────────────────────────────────────────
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

const WEEK_OPTIONS = computed(() => WEEK_MONDAYS.value.map(formatWeekLabel))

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

const periodOptions = ['Apr 2026', 'Mar 2026', 'Feb 2026', 'Jan 2026', 'Dec 2025', 'Nov 2025']
const selectedPeriod = ref('Apr 2026')

interface Supervisor {
  initials: string
  avatarBg: string
  name: string
  gramPanchayat: string
  totalActivities: number
  avgPerMonth: number
  avgLastMonth: number
  topAgeGroup: string
  topActivityType: string
  starsLastMonth: number
}

const supervisors: Supervisor[] = [
  // ── High performers ───────────────────────────────────────────────────
  { initials: 'MB',  avatarBg: '#075e54', name: 'Meenakshi Babu',    gramPanchayat: 'Hunsur GP',            totalActivities: 48, avgPerMonth: 8.2, avgLastMonth:  9, topAgeGroup: 'Young Adults (18–25)', topActivityType: 'Reading & Writing',        starsLastMonth: 4 },
  { initials: 'RK',  avatarBg: '#075e54', name: 'Rajesh Kumar',      gramPanchayat: 'Bachahalli GP',        totalActivities: 43, avgPerMonth: 7.4, avgLastMonth:  8, topAgeGroup: 'Children (6–12)',      topActivityType: 'Maths & Science',          starsLastMonth: 4 },
  { initials: 'VS',  avatarBg: '#075e54', name: 'Vijayalakshmi S.',  gramPanchayat: 'Narasimharajapura GP', totalActivities: 39, avgPerMonth: 6.8, avgLastMonth:  7, topAgeGroup: 'Teens (13–17)',        topActivityType: 'Community Building',       starsLastMonth: 3 },
  { initials: 'MN',  avatarBg: '#075e54', name: 'Manjunath N.',      gramPanchayat: 'H.D. Kote GP',         totalActivities: 37, avgPerMonth: 6.4, avgLastMonth:  7, topAgeGroup: 'Adults',              topActivityType: 'Awareness Sessions',       starsLastMonth: 4 },
  { initials: 'GR',  avatarBg: '#075e54', name: 'Gayathri Rao',      gramPanchayat: 'Koppa GP',             totalActivities: 35, avgPerMonth: 6.0, avgLastMonth:  6, topAgeGroup: 'Women',               topActivityType: 'Reading & Writing',        starsLastMonth: 3 },
  { initials: 'SN',  avatarBg: '#075e54', name: 'Srinivas Naik',     gramPanchayat: 'Hullahalli GP',        totalActivities: 33, avgPerMonth: 5.7, avgLastMonth:  6, topAgeGroup: 'Children (6–12)',      topActivityType: 'Special Day Celebrations', starsLastMonth: 3 },
  { initials: 'KD',  avatarBg: '#075e54', name: 'Kavitha Devi',      gramPanchayat: 'Bettadapura GP',       totalActivities: 30, avgPerMonth: 5.2, avgLastMonth:  5, topAgeGroup: 'Young Adults (18–25)', topActivityType: 'Community Building',       starsLastMonth: 3 },
  // ── Medium-high ───────────────────────────────────────────────────────
  { initials: 'KR',  avatarBg: '#16a34a', name: 'Kavitha R.',        gramPanchayat: 'Bannur GP',            totalActivities: 26, avgPerMonth: 4.5, avgLastMonth:  5, topAgeGroup: 'Children (6–12)',      topActivityType: 'Reading & Writing',        starsLastMonth: 3 },
  { initials: 'SM',  avatarBg: '#16a34a', name: 'Suma M.',           gramPanchayat: 'Mysuru GP',            totalActivities: 24, avgPerMonth: 4.1, avgLastMonth:  4, topAgeGroup: 'Teens (13–17)',        topActivityType: 'Community Building',       starsLastMonth: 3 },
  { initials: 'PR',  avatarBg: '#16a34a', name: 'Priya Ramesh',      gramPanchayat: 'Nagavalli GP',         totalActivities: 28, avgPerMonth: 4.8, avgLastMonth:  5, topAgeGroup: 'Teens (13–17)',        topActivityType: 'Maths & Science',          starsLastMonth: 2 },
  { initials: 'RN',  avatarBg: '#16a34a', name: 'Rekha N.',          gramPanchayat: 'Yeslur GP',            totalActivities: 23, avgPerMonth: 4.0, avgLastMonth:  4, topAgeGroup: 'Young Adults (18–25)', topActivityType: 'Maths & Science',          starsLastMonth: 3 },
  { initials: 'VB',  avatarBg: '#16a34a', name: 'Venkatesh Babu',    gramPanchayat: 'Kavalande GP',         totalActivities: 25, avgPerMonth: 4.3, avgLastMonth:  4, topAgeGroup: 'Adults',              topActivityType: 'Awareness Sessions',       starsLastMonth: 2 },
  { initials: 'BK',  avatarBg: '#16a34a', name: 'Basavaraju K.',     gramPanchayat: 'Bilikere GP',          totalActivities: 22, avgPerMonth: 3.8, avgLastMonth:  4, topAgeGroup: 'Adults',              topActivityType: 'Awareness Sessions',       starsLastMonth: 2 },
  { initials: 'LK',  avatarBg: '#16a34a', name: 'Latha Kumar',       gramPanchayat: 'Nanjangud GP',         totalActivities: 22, avgPerMonth: 3.8, avgLastMonth:  4, topAgeGroup: 'Senior Citizens',      topActivityType: 'Reading & Writing',        starsLastMonth: 2 },
  { initials: 'VR',  avatarBg: '#16a34a', name: 'Vasantha Rani',     gramPanchayat: 'Antharasante GP',      totalActivities: 21, avgPerMonth: 3.6, avgLastMonth:  3, topAgeGroup: 'Women',               topActivityType: 'Reading & Writing',        starsLastMonth: 2 },
  { initials: 'PD',  avatarBg: '#16a34a', name: 'Pushpa Devi',       gramPanchayat: 'Kenchanahalli GP',     totalActivities: 20, avgPerMonth: 3.4, avgLastMonth:  4, topAgeGroup: 'Children (6–12)',      topActivityType: 'Special Day Celebrations', starsLastMonth: 3 },
  { initials: 'HM',  avatarBg: '#16a34a', name: 'Hanumesh M.',       gramPanchayat: 'T. Narasipura GP',     totalActivities: 19, avgPerMonth: 3.3, avgLastMonth:  3, topAgeGroup: 'Children (6–12)',      topActivityType: 'Maths & Science',          starsLastMonth: 2 },
  { initials: 'MH',  avatarBg: '#16a34a', name: 'Mahesh H.',         gramPanchayat: 'Hunsur GP',            totalActivities: 19, avgPerMonth: 3.3, avgLastMonth:  3, topAgeGroup: 'Senior Citizens',      topActivityType: 'Community Building',       starsLastMonth: 2 },
  { initials: 'NS',  avatarBg: '#16a34a', name: 'Nirmala S.',        gramPanchayat: 'Bachahalli GP',        totalActivities: 18, avgPerMonth: 3.1, avgLastMonth:  3, topAgeGroup: 'Teens (13–17)',        topActivityType: 'Maths & Science',          starsLastMonth: 2 },
  { initials: 'SV',  avatarBg: '#16a34a', name: 'Savitha V.',        gramPanchayat: 'H.D. Kote GP',         totalActivities: 17, avgPerMonth: 2.9, avgLastMonth:  3, topAgeGroup: 'Young Adults (18–25)', topActivityType: 'Awareness Sessions',       starsLastMonth: 2 },
  { initials: 'SP',  avatarBg: '#16a34a', name: 'Suresh Patil',      gramPanchayat: 'Saragur GP',           totalActivities: 16, avgPerMonth: 2.8, avgLastMonth:  3, topAgeGroup: 'Women',               topActivityType: 'Community Building',       starsLastMonth: 1 },
  { initials: 'GN',  avatarBg: '#16a34a', name: 'Ganesh N.',         gramPanchayat: 'Koppa GP',             totalActivities: 16, avgPerMonth: 2.8, avgLastMonth:  2, topAgeGroup: 'Adults',              topActivityType: 'Reading & Writing',        starsLastMonth: 2 },
  { initials: 'MJ',  avatarBg: '#16a34a', name: 'Manjula J.',        gramPanchayat: 'Bettadapura GP',       totalActivities: 15, avgPerMonth: 2.6, avgLastMonth:  3, topAgeGroup: 'Women',               topActivityType: 'Special Day Celebrations', starsLastMonth: 3 },
  { initials: 'LD',  avatarBg: '#16a34a', name: 'Lokesh D.',         gramPanchayat: 'Hullahalli GP',        totalActivities: 15, avgPerMonth: 2.6, avgLastMonth:  2, topAgeGroup: 'Children (6–12)',      topActivityType: 'Community Building',       starsLastMonth: 2 },
  { initials: 'SR',  avatarBg: '#16a34a', name: 'Sarala Rao',        gramPanchayat: 'Nagavalli GP',         totalActivities: 14, avgPerMonth: 2.4, avgLastMonth:  2, topAgeGroup: 'Teens (13–17)',        topActivityType: 'Maths & Science',          starsLastMonth: 2 },
  { initials: 'VK',  avatarBg: '#16a34a', name: 'Vidya K.',          gramPanchayat: 'Kavalande GP',         totalActivities: 14, avgPerMonth: 2.4, avgLastMonth:  2, topAgeGroup: 'Adults',              topActivityType: 'Awareness Sessions',       starsLastMonth: 2 },
  { initials: 'PG',  avatarBg: '#16a34a', name: 'Praveen G.',        gramPanchayat: 'Nanjangud GP',         totalActivities: 13, avgPerMonth: 2.2, avgLastMonth:  2, topAgeGroup: 'Women',               topActivityType: 'Reading & Writing',        starsLastMonth: 1 },
  { initials: 'HB',  avatarBg: '#16a34a', name: 'Harish B.',         gramPanchayat: 'T. Narasipura GP',     totalActivities: 12, avgPerMonth: 2.1, avgLastMonth:  2, topAgeGroup: 'Senior Citizens',      topActivityType: 'Special Day Celebrations', starsLastMonth: 1 },
  { initials: 'KM',  avatarBg: '#16a34a', name: 'Kamala M.',         gramPanchayat: 'Bannur GP',            totalActivities: 12, avgPerMonth: 2.1, avgLastMonth:  2, topAgeGroup: 'Children (6–12)',      topActivityType: 'Community Building',       starsLastMonth: 2 },
  { initials: 'DH',  avatarBg: '#16a34a', name: 'Deepa Hegde',       gramPanchayat: 'Piriyapatna GP',       totalActivities: 11, avgPerMonth: 1.9, avgLastMonth:  2, topAgeGroup: 'Young Adults (18–25)', topActivityType: 'Maths & Science',          starsLastMonth: 1 },
  { initials: 'NG',  avatarBg: '#16a34a', name: 'Nagesh G.',         gramPanchayat: 'K.R. Nagar GP',        totalActivities: 11, avgPerMonth: 1.9, avgLastMonth:  1, topAgeGroup: 'Adults',              topActivityType: 'Awareness Sessions',       starsLastMonth: 1 },
  { initials: 'RM',  avatarBg: '#16a34a', name: 'Ramesh M.',         gramPanchayat: 'Saragur GP',           totalActivities: 10, avgPerMonth: 1.7, avgLastMonth:  2, topAgeGroup: 'Teens (13–17)',        topActivityType: 'Reading & Writing',        starsLastMonth: 1 },
  { initials: 'UL',  avatarBg: '#16a34a', name: 'Usha Lakshmi',      gramPanchayat: 'Hunsur GP',            totalActivities: 10, avgPerMonth: 1.7, avgLastMonth:  1, topAgeGroup: 'Women',               topActivityType: 'Special Day Celebrations', starsLastMonth: 1 },
  { initials: 'GS',  avatarBg: '#16a34a', name: 'Girish S.',         gramPanchayat: 'Bilikere GP',          totalActivities:  9, avgPerMonth: 1.6, avgLastMonth:  1, topAgeGroup: 'Children (6–12)',      topActivityType: 'Community Building',       starsLastMonth: 1 },
  { initials: 'PL',  avatarBg: '#16a34a', name: 'Pushpalatha',       gramPanchayat: 'Kenchanahalli GP',     totalActivities:  9, avgPerMonth: 1.6, avgLastMonth:  2, topAgeGroup: 'Senior Citizens',      topActivityType: 'Maths & Science',          starsLastMonth: 1 },
  { initials: 'AL',  avatarBg: '#16a34a', name: 'Ashwini L.',        gramPanchayat: 'Antharasante GP',      totalActivities:  9, avgPerMonth: 1.5, avgLastMonth:  1, topAgeGroup: 'Young Adults (18–25)', topActivityType: 'Awareness Sessions',       starsLastMonth: 1 },
  { initials: 'MD',  avatarBg: '#16a34a', name: 'Mohan Das',         gramPanchayat: 'Yeslur GP',            totalActivities:  8, avgPerMonth: 1.4, avgLastMonth:  1, topAgeGroup: 'Adults',              topActivityType: 'Reading & Writing',        starsLastMonth: 1 },
  { initials: 'BR',  avatarBg: '#16a34a', name: 'Bhavana R.',        gramPanchayat: 'Bachahalli GP',        totalActivities:  8, avgPerMonth: 1.4, avgLastMonth:  1, topAgeGroup: 'Women',               topActivityType: 'Special Day Celebrations', starsLastMonth: 1 },
  { initials: 'SS',  avatarBg: '#16a34a', name: 'Santosh S.',        gramPanchayat: 'H.D. Kote GP',         totalActivities:  8, avgPerMonth: 1.4, avgLastMonth:  1, topAgeGroup: 'Children (6–12)',      topActivityType: 'Community Building',       starsLastMonth: 1 },
  { initials: 'MD2', avatarBg: '#16a34a', name: 'Manjula D.',        gramPanchayat: 'Koppa GP',             totalActivities:  7, avgPerMonth: 1.2, avgLastMonth:  1, topAgeGroup: 'Teens (13–17)',        topActivityType: 'Maths & Science',          starsLastMonth: 1 },
  { initials: 'RB',  avatarBg: '#16a34a', name: 'Raghu B.',          gramPanchayat: 'Narasimharajapura GP', totalActivities:  7, avgPerMonth: 1.2, avgLastMonth:  1, topAgeGroup: 'Young Adults (18–25)', topActivityType: 'Awareness Sessions',       starsLastMonth: 1 },
  { initials: 'SG',  avatarBg: '#16a34a', name: 'Swathi G.',         gramPanchayat: 'Nanjangud GP',         totalActivities:  7, avgPerMonth: 1.2, avgLastMonth:  1, topAgeGroup: 'Adults',              topActivityType: 'Reading & Writing',        starsLastMonth: 1 },
  { initials: 'KP',  avatarBg: '#16a34a', name: 'Kavya P.',          gramPanchayat: 'T. Narasipura GP',     totalActivities:  6, avgPerMonth: 1.0, avgLastMonth:  1, topAgeGroup: 'Women',               topActivityType: 'Special Day Celebrations', starsLastMonth: 1 },
  { initials: 'DP',  avatarBg: '#16a34a', name: 'Divya P.',          gramPanchayat: 'Bannur GP',            totalActivities:  6, avgPerMonth: 1.0, avgLastMonth:  1, topAgeGroup: 'Senior Citizens',      topActivityType: 'Community Building',       starsLastMonth: 1 },
  { initials: 'HA',  avatarBg: '#16a34a', name: 'Hemavathi A.',      gramPanchayat: 'Piriyapatna GP',       totalActivities:  6, avgPerMonth: 1.0, avgLastMonth:  0, topAgeGroup: 'Children (6–12)',      topActivityType: 'Maths & Science',          starsLastMonth: 1 },
  { initials: 'NK',  avatarBg: '#16a34a', name: 'Nagaraj K.',        gramPanchayat: 'K.R. Nagar GP',        totalActivities:  6, avgPerMonth: 1.0, avgLastMonth:  1, topAgeGroup: 'Teens (13–17)',        topActivityType: 'Awareness Sessions',       starsLastMonth: 1 },
  { initials: 'PC',  avatarBg: '#16a34a', name: 'Prabha C.',         gramPanchayat: 'Saragur GP',           totalActivities:  6, avgPerMonth: 1.0, avgLastMonth:  0, topAgeGroup: 'Young Adults (18–25)', topActivityType: 'Reading & Writing',        starsLastMonth: 0 },
  { initials: 'AB',  avatarBg: '#16a34a', name: 'Anand B.',          gramPanchayat: 'Hunsur GP',            totalActivities:  5, avgPerMonth: 0.9, avgLastMonth:  1, topAgeGroup: 'Adults',              topActivityType: 'Special Day Celebrations', starsLastMonth: 1 },
  { initials: 'MB3', avatarBg: '#16a34a', name: 'Mahadevan B.',      gramPanchayat: 'Bilikere GP',          totalActivities:  5, avgPerMonth: 0.9, avgLastMonth:  1, topAgeGroup: 'Women',               topActivityType: 'Community Building',       starsLastMonth: 1 },
  { initials: 'SU',  avatarBg: '#16a34a', name: 'Shruthi U.',        gramPanchayat: 'Kenchanahalli GP',     totalActivities:  5, avgPerMonth: 0.9, avgLastMonth:  0, topAgeGroup: 'Children (6–12)',      topActivityType: 'Maths & Science',          starsLastMonth: 0 },
  { initials: 'TN',  avatarBg: '#16a34a', name: 'Thippeswamy N.',    gramPanchayat: 'Antharasante GP',      totalActivities:  5, avgPerMonth: 0.9, avgLastMonth:  0, topAgeGroup: 'Senior Citizens',      topActivityType: 'Awareness Sessions',       starsLastMonth: 1 },
  { initials: 'VN',  avatarBg: '#16a34a', name: 'Vinayaka N.',       gramPanchayat: 'Yeslur GP',            totalActivities:  5, avgPerMonth: 0.9, avgLastMonth:  1, topAgeGroup: 'Teens (13–17)',        topActivityType: 'Reading & Writing',        starsLastMonth: 1 },
  { initials: 'GK',  avatarBg: '#16a34a', name: 'Gururaj K.',        gramPanchayat: 'Bachahalli GP',        totalActivities:  5, avgPerMonth: 0.9, avgLastMonth:  1, topAgeGroup: 'Young Adults (18–25)', topActivityType: 'Community Building',       starsLastMonth: 1 },
  { initials: 'RD',  avatarBg: '#16a34a', name: 'Rohini D.',         gramPanchayat: 'Nagavalli GP',         totalActivities:  4, avgPerMonth: 0.7, avgLastMonth:  0, topAgeGroup: 'Adults',              topActivityType: 'Maths & Science',          starsLastMonth: 0 },
  { initials: 'JS',  avatarBg: '#16a34a', name: 'Jayamma S.',        gramPanchayat: 'H.D. Kote GP',         totalActivities:  4, avgPerMonth: 0.7, avgLastMonth:  1, topAgeGroup: 'Women',               topActivityType: 'Special Day Celebrations', starsLastMonth: 1 },
  { initials: 'KB',  avatarBg: '#16a34a', name: 'Krishna Babu',      gramPanchayat: 'Kavalande GP',         totalActivities:  4, avgPerMonth: 0.7, avgLastMonth:  0, topAgeGroup: 'Senior Citizens',      topActivityType: 'Reading & Writing',        starsLastMonth: 0 },
  { initials: 'SC',  avatarBg: '#16a34a', name: 'Sowmya C.',         gramPanchayat: 'Koppa GP',             totalActivities:  4, avgPerMonth: 0.7, avgLastMonth:  1, topAgeGroup: 'Children (6–12)',      topActivityType: 'Community Building',       starsLastMonth: 1 },
  { initials: 'PK',  avatarBg: '#16a34a', name: 'Parvathi K.',       gramPanchayat: 'Bettadapura GP',       totalActivities:  4, avgPerMonth: 0.7, avgLastMonth:  0, topAgeGroup: 'Teens (13–17)',        topActivityType: 'Awareness Sessions',       starsLastMonth: 0 },
  { initials: 'DN',  avatarBg: '#16a34a', name: 'Dinesh N.',         gramPanchayat: 'Hullahalli GP',        totalActivities:  4, avgPerMonth: 0.7, avgLastMonth:  0, topAgeGroup: 'Young Adults (18–25)', topActivityType: 'Maths & Science',          starsLastMonth: 0 },
  { initials: 'LR',  avatarBg: '#16a34a', name: 'Lalitha Rani',      gramPanchayat: 'Narasimharajapura GP', totalActivities:  3, avgPerMonth: 0.5, avgLastMonth:  0, topAgeGroup: 'Adults',              topActivityType: 'Reading & Writing',        starsLastMonth: 0 },
  { initials: 'BM',  avatarBg: '#16a34a', name: 'Basamma M.',        gramPanchayat: 'T. Narasipura GP',     totalActivities:  3, avgPerMonth: 0.5, avgLastMonth:  1, topAgeGroup: 'Women',               topActivityType: 'Special Day Celebrations', starsLastMonth: 1 },
  { initials: 'RW',  avatarBg: '#16a34a', name: 'Rangaswamy S.',     gramPanchayat: 'Bannur GP',            totalActivities:  3, avgPerMonth: 0.5, avgLastMonth:  0, topAgeGroup: 'Children (6–12)',      topActivityType: 'Community Building',       starsLastMonth: 0 },
  // ── Low performers ────────────────────────────────────────────────────
  { initials: 'AN',  avatarBg: '#9ca3af', name: 'Anitha N.',         gramPanchayat: 'Piriyapatna GP',       totalActivities:  3, avgPerMonth: 0.5, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'RS',  avatarBg: '#9ca3af', name: 'Ravi S.',           gramPanchayat: 'K.R. Nagar GP',        totalActivities:  2, avgPerMonth: 0.3, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'GM',  avatarBg: '#9ca3af', name: 'Geetha M.',         gramPanchayat: 'Mysuru GP',            totalActivities:  2, avgPerMonth: 0.3, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'UK',  avatarBg: '#9ca3af', name: 'Usha K.',           gramPanchayat: 'K.R. Nagar GP',        totalActivities:  2, avgPerMonth: 0.3, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'SK',  avatarBg: '#9ca3af', name: 'Shobha K.',         gramPanchayat: 'Piriyapatna GP',       totalActivities:  2, avgPerMonth: 0.3, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'MK',  avatarBg: '#9ca3af', name: 'Muniraju K.',       gramPanchayat: 'Mysuru GP',            totalActivities:  1, avgPerMonth: 0.2, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'RH',  avatarBg: '#9ca3af', name: 'Roopa H.',          gramPanchayat: 'Antharasante GP',      totalActivities:  1, avgPerMonth: 0.2, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'CP',  avatarBg: '#9ca3af', name: 'Channappa',         gramPanchayat: 'Kenchanahalli GP',     totalActivities:  1, avgPerMonth: 0.2, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'VL',  avatarBg: '#9ca3af', name: 'Vimala L.',         gramPanchayat: 'Hunsur GP',            totalActivities:  1, avgPerMonth: 0.2, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'SB',  avatarBg: '#9ca3af', name: 'Siddappa B.',       gramPanchayat: 'Bilikere GP',          totalActivities:  1, avgPerMonth: 0.2, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'NM',  avatarBg: '#9ca3af', name: 'Nalini M.',         gramPanchayat: 'Yeslur GP',            totalActivities:  1, avgPerMonth: 0.2, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'TS',  avatarBg: '#9ca3af', name: 'Thimmappa S.',      gramPanchayat: 'Bachahalli GP',        totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'KN',  avatarBg: '#9ca3af', name: 'Komala N.',         gramPanchayat: 'Nagavalli GP',         totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'GL',  avatarBg: '#9ca3af', name: 'Govinda L.',        gramPanchayat: 'Kavalande GP',         totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'RG',  avatarBg: '#9ca3af', name: 'Radha G.',          gramPanchayat: 'Nanjangud GP',         totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'BN',  avatarBg: '#9ca3af', name: 'Basavanna N.',      gramPanchayat: 'H.D. Kote GP',         totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'ML',  avatarBg: '#9ca3af', name: 'Mahadevi L.',       gramPanchayat: 'T. Narasipura GP',     totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'SL',  avatarBg: '#9ca3af', name: 'Sunitha L.',        gramPanchayat: 'Koppa GP',             totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'KS',  avatarBg: '#9ca3af', name: 'Kempamma S.',       gramPanchayat: 'Bettadapura GP',       totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'HN',  avatarBg: '#9ca3af', name: 'Honnamma N.',       gramPanchayat: 'Hullahalli GP',        totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'MS',  avatarBg: '#9ca3af', name: 'Malathi S.',        gramPanchayat: 'Piriyapatna GP',       totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'LG',  avatarBg: '#9ca3af', name: 'Lalitha G.',        gramPanchayat: 'Narasimharajapura GP', totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'PB',  avatarBg: '#9ca3af', name: 'Puttamma B.',       gramPanchayat: 'K.R. Nagar GP',        totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'MG',  avatarBg: '#9ca3af', name: 'Mariyamma G.',      gramPanchayat: 'Saragur GP',           totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'GS2', avatarBg: '#9ca3af', name: 'Gangamma S.',       gramPanchayat: 'Bannur GP',            totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'BS',  avatarBg: '#9ca3af', name: 'Bhagamma S.',       gramPanchayat: 'Mysuru GP',            totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'KL',  avatarBg: '#9ca3af', name: 'Kamakshi L.',       gramPanchayat: 'Antharasante GP',      totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
  { initials: 'DS',  avatarBg: '#9ca3af', name: 'Devamma S.',        gramPanchayat: 'Kenchanahalli GP',     totalActivities:  0, avgPerMonth: 0.0, avgLastMonth:  0, topAgeGroup: '—', topActivityType: '—', starsLastMonth: 0 },
]

</script>

<template>
  <div class="sav-root">

    <!-- Accessibility Bar -->
    <div class="sav-access-bar">
      <div class="sav-access-bar__left">
        <span class="sav-access-bar__flag">🇮🇳</span>
        <div class="sav-access-bar__gov">
          <a href="https://www.india.gov.in/" target="_blank" class="sav-access-bar__gov-link">Government of India</a>
          <span class="material-icons sav-access-bar__ext-icon">open_in_new</span>
        </div>
      </div>
      <div class="sav-access-bar__right">
        <span class="sav-access-bar__skip">Skip to Main Content</span>
        <span class="sav-access-bar__sep"></span>
        <div class="sav-access-bar__font-size">
          <span class="sav-access-bar__font-sm">A-</span>
          <span class="sav-access-bar__font-md">A</span>
          <span class="sav-access-bar__font-lg">A+</span>
        </div>
        <span class="sav-access-bar__sep"></span>
        <span class="sav-access-bar__theme">🎨</span>
        <span class="sav-access-bar__sep"></span>
        <div class="sav-access-bar__more">
          <span>♿</span>
          <span class="sav-access-bar__more-text">More</span>
        </div>
      </div>
    </div>

    <!-- Header -->
    <div class="sav-header">
      <RouterLink to="/arivu" class="sav-header__logo" style="text-decoration:none;">
        <div class="sav-header__logo-icon">W</div>
        <div class="sav-header__logo-text">
          <span class="sav-header__logo-title">Arivu Mitra</span>
          <span class="sav-header__logo-sub">Admin Dashboard</span>
        </div>
      </RouterLink>
      <nav class="sav-header__nav">
        <RouterLink to="/arivu" class="sav-header__nav-link" style="text-decoration:none;">Home</RouterLink>
        <span class="sav-header__nav-link">Settings</span>
        <span class="sav-header__nav-link">Contact</span>
        <span class="sav-header__nav-link">Help</span>
      </nav>
      <div class="sav-spacer"></div>
      <div class="sav-header__admin">
        <span class="sav-header__admin-label">State Admin&nbsp;&nbsp;•&nbsp;&nbsp;Karnataka</span>
        <div class="sav-header__avatar">SA</div>
      </div>
    </div>

    <!-- Body -->
    <div class="sav-body">

      <!-- Sidebar -->
      <aside class="sav-sidebar" :class="{ 'sav-sidebar--collapsed': isSidebarCollapsed }">
        <div class="sav-sidebar__header">
          <span v-if="!isSidebarCollapsed" class="sav-sidebar__header-title">MENU</span>
          <button class="sav-sidebar__toggle" @click="arivuUi.toggleSidebar()">
            <span class="material-icons" style="font-size:22px;line-height:1;">{{ isSidebarCollapsed ? 'chevron_right' : 'chevron_left' }}</span>
          </button>
        </div>
        <RouterLink to="/arivu" class="sav-sidebar__item sav-sidebar__item--border" style="text-decoration:none;">
          <span class="material-icons sav-sidebar__ov-icon">grid_view</span>
          <span v-if="!isSidebarCollapsed" class="sav-sidebar__label sav-sidebar__label--dark">Overview</span>
        </RouterLink>
        <template v-for="item in navItems" :key="item.label">
          <RouterLink
            v-if="item.route"
            :to="item.route"
            class="sav-sidebar__item sav-sidebar__item--border"
            :class="{ 'sav-sidebar__item--active': item.label === 'Submitted Activities' }"
            style="text-decoration:none;"
          >
            <span class="sav-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="sav-sidebar__label" :class="{ 'sav-sidebar__label--white': item.label === 'Submitted Activities' }">{{ item.label }}</span>
          </RouterLink>
          <div v-else class="sav-sidebar__item sav-sidebar__item--border">
            <span class="sav-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="sav-sidebar__label">{{ item.label }}</span>
            <span v-if="item.hasDot && !isSidebarCollapsed" class="sav-sidebar__dot"></span>
          </div>
        </template>
      </aside>

      <!-- Main -->
      <main class="sav-main">

        <!-- Page Header -->
        <div class="sav-title-block">
          <div class="sav-title-row">
            <div class="sav-title-row__left">
              <div class="sav-breadcrumb">
                <RouterLink to="/arivu" class="sav-breadcrumb__link">Karnataka</RouterLink>
                <span class="sav-breadcrumb__sep">›</span>
                <span class="sav-breadcrumb__current">Activities Submitted</span>
              </div>
              <span class="sav-title-row__heading">Activities Submitted</span>
            </div>
            <div class="sav-spacer"></div>
            <TimeRangeDropdown v-model="selectedWeek" :options="WEEK_OPTIONS" :frozen-options="frozenWeeks" />
          </div>

          <!-- Stats bar -->
          <div class="sav-stats-bar">
            <div class="sav-stat sav-stat--border">
              <span class="sav-stat__value sav-stat__value--dark">540</span>
              <span class="sav-stat__label">Total Activities Submitted</span>
            </div>
            <div class="sav-stat sav-stat--border">
              <span class="sav-stat__value sav-stat__value--dark">32</span>
              <span class="sav-stat__label">Star Librarians</span>
              <span class="sav-stat__sub">≥ 1 activity in the last week</span>
            </div>
            <div class="sav-stat sav-stat--border">
              <span class="sav-stat__value sav-stat__value--green">36 %</span>
              <span class="sav-stat__label">% Star Librarians</span>
              <span class="sav-stat__sub">of total librarians</span>
            </div>
            <div class="sav-stat sav-stat--border">
              <span class="sav-stat__value sav-stat__value--text">Youth (18–25)</span>
              <span class="sav-stat__label">Top User Group</span>
              <span class="sav-stat__sub">last 30 days</span>
            </div>
            <div class="sav-stat">
              <span class="sav-stat__value sav-stat__value--text">Reading Circle</span>
              <span class="sav-stat__label">Top Activity Type</span>
              <span class="sav-stat__sub">last 30 days</span>
            </div>
          </div>
        </div>

        <!-- Submitted Activities over Time -->
        <SubmittedActivitiesOverTime :trendPct="12" :trendUp="true" />

        <!-- Activity Distribution -->
        <ActivityDistribution />

        <!-- Activity Submission Consistency -->
        <ActivitySubmissionConsistency />

        <!-- Library Supervisors -->
        <div class="sav-table-card">
          <div class="sav-table-card__header">
            <div class="sav-table-card__titles">
              <span class="sav-table-card__title">Library Supervisors</span>
              <span class="sav-table-card__sub">{{ supervisors.length }} librarians in pilot cohort</span>
            </div>
          </div>

          <div class="sav-table-scroll">
          <table class="sav-table">
            <thead>
              <tr class="sav-table__head-row">
                <th class="sav-table__th sav-table__th--name">Name</th>
                <th class="sav-table__th sav-table__th--gp">Gram Panchayat</th>
                <th class="sav-table__th sav-table__th--narrow">Total Activities</th>
                <th class="sav-table__th sav-table__th--narrow">Avg Activities / Month</th>
                <th class="sav-table__th sav-table__th--narrow">Avg Activities Last Month</th>
                <th class="sav-table__th sav-table__th--chip">Top Age Group</th>
                <th class="sav-table__th sav-table__th--chip">Top Activity Type</th>
                <th class="sav-table__th sav-table__th--narrow">Stars (last month)</th>
                <th class="sav-table__th sav-table__th--action">More Details</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="sup in supervisors"
                :key="sup.name"
                class="sav-table__row"
              >
                <td class="sav-table__td sav-table__td--name">
                  <div class="sav-avatar" :style="{ background: sup.avatarBg }">{{ sup.initials }}</div>
                  <span class="sav-sup-name">{{ sup.name }}</span>
                </td>
                <td class="sav-table__td sav-table__td--muted">{{ sup.gramPanchayat }}</td>
                <td class="sav-table__td sav-table__td--center sav-table__td--bold">{{ sup.totalActivities }}</td>
                <td class="sav-table__td sav-table__td--center">{{ Math.round(sup.avgPerMonth) }}</td>
                <td class="sav-table__td sav-table__td--center">{{ sup.avgLastMonth }}</td>
                <td class="sav-table__td">
                  <span v-if="sup.topAgeGroup !== '—'" class="sav-chip sav-chip--blue">{{ sup.topAgeGroup }}</span>
                  <span v-else class="sav-table__td--muted">—</span>
                </td>
                <td class="sav-table__td">
                  <span v-if="sup.topActivityType !== '—'" class="sav-chip sav-chip--teal">{{ sup.topActivityType }}</span>
                  <span v-else class="sav-table__td--muted">—</span>
                </td>
                <td class="sav-table__td sav-table__td--center">{{ sup.starsLastMonth }}</td>
                <td class="sav-table__td sav-table__td--center" @click.stop>
                  <MoreDetailsLink :to="{ name: 'arivu-librarian', params: { name: sup.name } }" />
                </td>
              </tr>
            </tbody>
          </table>
          </div>

          <div class="sav-table-card__footer">
            Showing all {{ supervisors.length }} librarians in pilot cohort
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
.sav-root {
  display: flex; flex-direction: column; height: 100vh; overflow: hidden;
  background: #ece5dd; font-family: 'Noto Sans', sans-serif;
}
.sav-spacer { flex: 1 0 0; min-width: 0; }

.sav-access-bar {
  background: #075e54; display: flex; align-items: center;
  justify-content: space-between; padding: 0 24px; height: 41px; flex-shrink: 0;
}
.sav-access-bar__left  { display: flex; align-items: center; gap: 12px; }
.sav-access-bar__flag  { font-size: 18px; }
.sav-access-bar__gov   { display: flex; align-items: center; gap: 4px; }
.sav-access-bar__gov-link { color: white; font-size: 14px; font-weight: 500; text-decoration: none; }
.sav-access-bar__gov-link:hover { text-decoration: underline; }
.sav-access-bar__ext-icon { font-size: 12px; line-height: 1; color: white; opacity: 0.7; }
.sav-access-bar__right { display: flex; align-items: center; gap: 24px; }
.sav-access-bar__skip  { color: white; font-size: 14px; font-weight: 500; }
.sav-access-bar__sep   { width: 1px; height: 20px; background: rgba(255,255,255,0.3); }
.sav-access-bar__font-size { display: flex; align-items: center; gap: 8px; color: white; }
.sav-access-bar__font-sm { font-size: 12px; opacity: 0.6; }
.sav-access-bar__font-md { font-size: 14px; }
.sav-access-bar__font-lg { font-size: 16px; }
.sav-access-bar__theme { font-size: 16px; cursor: pointer; }
.sav-access-bar__more  { display: flex; align-items: center; gap: 8px; color: white; cursor: pointer; }
.sav-access-bar__more-text { font-size: 14px; font-weight: 500; }

.sav-header {
  background: white; border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center; gap: 48px; padding: 12px 24px; flex-shrink: 0;
}
.sav-header__logo { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
.sav-header__logo-icon {
  background: #25d366; width: 32px; height: 32px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700;
}
.sav-header__logo-text  { display: flex; flex-direction: column; gap: 1px; }
.sav-header__logo-title { color: #212121; font-size: 15px; font-weight: 600; }
.sav-header__logo-sub   { color: #757575; font-size: 14px; }
.sav-header__nav { display: flex; align-items: center; gap: 28px; flex-shrink: 0; }
.sav-header__nav-link { color: #757575; font-size: 14px; font-weight: 500; cursor: pointer; }
.sav-header__nav-link:hover { color: #212121; }
.sav-header__admin { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.sav-header__admin-label { color: #757575; font-size: 14px; white-space: pre; }
.sav-header__avatar {
  background: #075e54; width: 32px; height: 32px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700;
}

.sav-body { display: flex; flex: 1 1 0; min-height: 0; overflow: hidden; }

.sav-sidebar {
  background: white; border-right: 1px solid #e5e7eb; width: 240px;
  flex-shrink: 0; display: flex; flex-direction: column;
  padding: 0 12px 16px; overflow-y: auto; transition: width 0.2s ease;
}
.sav-sidebar--collapsed { width: 56px; padding: 0 6px 16px; }
.sav-sidebar__header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 4px; border-bottom: 1px solid #e5e7eb; margin-bottom: 4px; flex-shrink: 0;
}
.sav-sidebar__header-title { color: #212121; font-size: 14px; font-weight: 500; }
.sav-sidebar__toggle { border: none; background: transparent; cursor: pointer; color: #757575; font-size: 18px; }
.sav-sidebar__toggle:hover { color: #212121; }
.sav-sidebar__item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 8px; cursor: pointer; }
.sav-sidebar__item--border { border-bottom: 1px solid #c6c6c6; }
.sav-sidebar__item--border:hover:not(.sav-sidebar__item--active) { background: #f9fafb; }
.sav-sidebar__item--active { background: #075e54; }
.sav-sidebar__ov-icon { font-size: 18px; line-height: 1; flex-shrink: 0; color: black; }
.sav-sidebar__emoji   { font-size: 16px; width: 21px; text-align: center; flex-shrink: 0; }
.sav-sidebar__label   { color: #757575; font-size: 14px; flex: 1; }
.sav-sidebar__label--white { color: white; font-weight: 600; }
.sav-sidebar__dot     { width: 6px; height: 6px; background: #b7131a; border-radius: 3px; flex-shrink: 0; }

.sav-main {
  flex: 1 1 0; min-width: 0; background: #ece5dd;
  padding: 20px; display: flex; flex-direction: column; gap: 16px; overflow-y: auto;
}

/* ── Title block ──────────────────────────────────────────────────── */
.sav-title-block { display: flex; flex-direction: column; flex-shrink: 0; }

.sav-title-row {
  background: white; border-bottom: 1px solid #e5e7eb;
  border-radius: 8px 8px 0 0;
  display: flex; align-items: flex-end; gap: 10px; padding: 16px 20px 12px;
}
.sav-title-row__left    { display: flex; flex-direction: column; gap: 8px; }
.sav-title-row__heading { color: #212121; font-size: 22px; font-weight: 700; }

.sav-breadcrumb         { display: flex; align-items: center; gap: 6px; }
.sav-breadcrumb__link   { color: #075e54; font-size: 14px; font-weight: 500; text-decoration: none; }
.sav-breadcrumb__link:hover { text-decoration: underline; }
.sav-breadcrumb__sep    { color: #9ca3af; font-size: 14px; }
.sav-breadcrumb__current { color: #212121; font-size: 14px; font-weight: 600; }

/* Period chip + dropdown */
.sav-period-chip {
  position: relative;
  display: flex; align-items: center; gap: 4px;
  border: 1px solid #c6c6c6; border-radius: 8px; padding: 6px 8px 6px 12px;
  cursor: pointer; flex-shrink: 0; user-select: none;
}
.sav-period-chip:hover { background: #f9fafb; }
.sav-period-chip__label { color: #212121; font-size: 14px; }
.sav-period-chip__icon  { font-size: 18px; line-height: 1; color: #212121; }

.sav-period-dropdown {
  position: absolute; top: calc(100% + 4px); right: 0; z-index: 100;
  background: white; border: 1px solid #e5e7eb; border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.12); overflow: hidden; min-width: 148px;
}
.sav-period-dropdown__item {
  padding: 9px 16px; font-size: 14px; color: #212121; cursor: pointer;
}
.sav-period-dropdown__item:hover { background: #f9fafb; }
.sav-period-dropdown__item--active { color: #075e54; font-weight: 600; background: #f0faf8; }

/* Stats bar */
.sav-stats-bar {
  background: white; border-radius: 0 0 8px 8px; display: flex;
  box-shadow: 0 1px 3px 0 rgba(0,0,0,0.06); overflow-x: auto;
}
.sav-stat {
  flex: 1 0 0; min-width: 120px;
  display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 14px 12px;
}
.sav-stat--border { border-right: 1px solid #e5e7eb; }

.sav-stat__value          { font-size: clamp(14px, 1.5vw, 20px); font-weight: 700; line-height: 1.1; text-align: center; }
.sav-stat__value--dark    { color: #212121; }
.sav-stat__value--teal    { color: #075e54; }
.sav-stat__value--green   { color: #16a34a; }
.sav-stat__value--text    { font-size: 15px; color: #075e54; }

.sav-stat__label { color: #757575; font-size: clamp(11px, 1.2vw, 14px); font-weight: 500; text-align: center; }
.sav-stat__sub   { color: #9ca3af; font-size: clamp(11px, 1.2vw, 14px); text-align: center; }

/* ── Supervisors table card ───────────────────────────────────────────── */
.sav-table-card {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex; flex-direction: column; flex-shrink: 0; overflow: hidden;
}
.sav-table-card__header {
  border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center; padding: 12px 16px; gap: 12px;
}
.sav-table-card__titles { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.sav-table-card__title  { color: #212121; font-size: 14px; font-weight: 700; }
.sav-table-card__sub    { color: #757575; font-size: 14px; }

.sav-table-scroll { overflow-x: auto; -webkit-overflow-scrolling: touch; }
.sav-table { width: 100%; min-width: 760px; border-collapse: collapse; font-size: 14px; table-layout: fixed; }
.sav-table__head-row { background: #f9fafb; }
.sav-table__th {
  color: #757575; font-size: 13px; font-weight: 600; text-align: left;
  padding: 8px 6px; border-bottom: 1px solid #e5e7eb; white-space: nowrap; vertical-align: bottom;
}
.sav-table__th--name   { width: 130px; white-space: nowrap; }
.sav-table__th--gp     { width: 110px; }
.sav-table__th--narrow { width: 58px; white-space: normal; line-height: 1.3; text-align: center; }
.sav-table__th--chip   { width: 115px; }
.sav-table__th--action { width: 70px; text-align: center; }

.sav-table__row { border-bottom: 1px solid #e5e7eb; transition: background 0.1s; }
.sav-table__row:hover { background: #f9fafb; }

.sav-table__td         { padding: 9px 6px; color: #212121; vertical-align: middle; text-align: left; }
.sav-table__td--name   { display: flex; align-items: center; gap: 8px; }
.sav-table__td--muted  { color: #757575; font-size: 14px; }
.sav-table__td--center { text-align: center; }
.sav-table__td--bold   { font-weight: 700; }

.sav-avatar {
  width: 30px; height: 30px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 12px; font-weight: 700; flex-shrink: 0;
}
.sav-sup-name { font-weight: 500; color: #212121; }

/* Chips for age group / activity type */
.sav-chip {
  display: inline-block; padding: 2px 8px; border-radius: 4px;
  font-size: 12px; font-weight: 500; white-space: nowrap;
}
.sav-chip--blue { background: #e0f4fd; color: #0369a1; }
.sav-chip--teal { background: #e8f5f2; color: #075e54; }


.sav-table-card__footer {
  padding: 10px 16px; color: #757575; font-size: 14px;
  border-top: 1px solid #e5e7eb; flex-shrink: 0;
}
</style>
