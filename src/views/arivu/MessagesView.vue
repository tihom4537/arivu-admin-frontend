<script setup lang="ts">
import { ref, computed } from 'vue'
import TimeRangeDropdown from '@/components/arivu/TimeRangeDropdown.vue'
import type { ChartDataset } from 'chart.js'
import { storeToRefs } from 'pinia'
import LineChart from '@/components/charts/LineChart.vue'
import TrendIndicator from '@/components/arivu/TrendIndicator.vue'
import MoreDetailsLink from '@/components/arivu/MoreDetailsLink.vue'
import { useArivuUiStore } from '@/stores/arivu-ui'

const arivuUi = useArivuUiStore()
const { isSidebarCollapsed } = storeToRefs(arivuUi)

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

// ── Shared period filter ───────────────────────────────────────────────────
type Period = 'this-week' | 'last-week' | '1-month' | '3-months' | '1-year' | 'custom'
type Metric = 'total' | 'avg'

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

const period       = ref<Period>('this-week')
const selectedPeriodLabel = computed({
  get: () => PERIOD_LABELS[period.value],
  set: (label: string) => { period.value = LABEL_TO_PERIOD[label] ?? 'this-week' },
})
const activeMetric = ref<Metric>('total')
const dateFrom     = ref('')
const dateTo       = ref('')

const DATE_BOUND_MIN = '2026-03-25'
const DATE_BOUND_MAX = new Date().toISOString().slice(0, 10)
const FROZEN_PERIOD_OPTIONS = ['3 months', '1 year']

const isLongRange = computed(() => {
  if (period.value === '3-months' || period.value === '1-year') return true
  if (period.value === 'custom' && dateFrom.value && dateTo.value) {
    const diff = (new Date(dateTo.value).getTime() - new Date(dateFrom.value).getTime()) / 86400000
    return diff > 30
  }
  return false
})

// ── This-week dynamic date label ───────────────────────────────────────────
function computeThisWeekRange(): string {
  const today = new Date()
  const dow = today.getDay()
  const monday = new Date(today)
  monday.setDate(today.getDate() - (dow === 0 ? 6 : dow - 1))
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  const m = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
  return `${m[monday.getMonth()]} ${monday.getDate()} – ${m[sunday.getMonth()]} ${sunday.getDate()}`
}
const thisWeekRange = computeThisWeekRange()

// ── Trend compare label for table column subheading ────────────────────────
const trendCompareLabel = computed(() => {
  const map: Record<Period, string> = {
    'this-week':  'last week',
    'last-week':  'week before',
    '1-month':    'last month',
    '3-months':   'last 3 months',
    '1-year':     'last year',
    'custom':     'previous period',
  }
  return map[period.value]
})

// ── Chart mock data ────────────────────────────────────────────────────────
type DataBlock = { labels: string[]; total: number[]; avg: number[] }
const MONTH_NAMES = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

const SHORT: Record<string, DataBlock> = {
  'this-week': {
    labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    total:  [18200, 21400, 19800, 23100, 20700, 13400, 11900],
    avg:    [202,   238,   220,   257,   230,   149,   132  ],
  },
  'last-week': {
    labels: ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
    total:  [17500, 20100, 21300, 19400, 22500, 12800, 10700],
    avg:    [194,   223,   237,   216,   250,   142,   119  ],
  },
  '1-month': {
    labels: ['Apr 1–7','Apr 8–14','Apr 15–21','Apr 22–28'],
    total:  [128450, 133200, 141800, 138500],
    avg:    [1427,   1480,   1576,   1539  ],
  },
  'custom': {
    labels: ['Week 1','Week 2','Week 3','Week 4'],
    total:  [128450, 133200, 141800, 138500],
    avg:    [1427,   1480,   1576,   1539  ],
  },
}

const LONG: Record<string, DataBlock> = {
  '3-months': {
    labels: ['Jan W1','Jan W2','Jan W3','Jan W4','Feb W1','Feb W2','Feb W3','Feb W4','Mar W1','Mar W2','Mar W3','Mar W4'],
    total:  [252000,264600,283500,277200,288000,298800,286200,306000,301500,315000,324000,313200],
    avg:    [2800,  2940,  3150,  3080,  3200,  3320,  3180,  3400,  3350,  3500,  3600,  3480 ],
  },
  '1-year': {
    labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
    total:  [990000,1098000,1215000,1179000,1242000,1296000,1260000,1332000,1287000,1350000,1395000,1440000],
    avg:    [11000, 12200,  13500,  13100,  13800,  14400,  14000,  14800,  14300,  15000,  15500,  16000 ],
  },
}

function buildMonthlyMock(from: Date, to: Date): DataBlock {
  const labels: string[] = []
  const cur = new Date(from.getFullYear(), from.getMonth(), 1)
  while (cur <= to) {
    labels.push(`${MONTH_NAMES[cur.getMonth()]} '${String(cur.getFullYear()).slice(2)}`)
    cur.setMonth(cur.getMonth() + 1)
  }
  const n = labels.length
  return {
    labels,
    total: Array.from({ length: n }, (_, i) => 990000 + i * 45000),
    avg:   Array.from({ length: n }, (_, i) => 11000  + i * 500),
  }
}

const customLongData = computed((): DataBlock => {
  if (!dateFrom.value || !dateTo.value) {
    return { labels: ['W1','W2','W3','W4','W5','W6'], total: [252000,264600,283500,277200,288000,298800], avg: [2800,2940,3150,3080,3200,3320] }
  }
  const from = new Date(dateFrom.value)
  const to   = new Date(dateTo.value)
  const diff = (to.getTime() - from.getTime()) / 86400000
  if (diff <= 90) {
    return { labels: ['W1','W2','W3','W4','W5','W6'], total: [252000,264600,283500,277200,288000,298800], avg: [2800,2940,3150,3080,3200,3320] }
  }
  return buildMonthlyMock(from, to)
})

const shortData  = computed(() => SHORT[period.value] ?? SHORT['this-week'])
const longData   = computed(() => period.value === 'custom' ? customLongData.value : (LONG[period.value] ?? customLongData.value))
const activeData = computed(() => isLongRange.value ? longData.value : shortData.value)
const lineLabels = computed(() => activeData.value.labels)

const lineDatasets = computed<ChartDataset<'line', number[]>[]>(() => [{
  label: activeMetric.value === 'total' ? 'Total Messages' : 'Avg. Messages / Librarian',
  data:  activeMetric.value === 'total' ? activeData.value.total : activeData.value.avg,
  borderColor: '#075e54',
  backgroundColor: 'rgba(7,94,84,0.08)',
  borderWidth: 3,
  pointBackgroundColor: '#075e54',
  pointRadius: 4,
  pointHoverRadius: 6,
  tension: 0.3,
}])

const yAxisLabel = computed(() => activeMetric.value === 'total' ? 'No. of messages' : 'Avg. msgs / librarian')

// ── Library Supervisors ────────────────────────────────────────────────────
interface Supervisor {
  initials: string
  avatarBg: string
  name: string
  gramPanchayat: string
  totalMsgs: number
  avgMsgsWeek: number
  msgsThisWeek: number
  highestWeek: number
  trend: number
}

const supervisors: Supervisor[] = [
  // Power Users (12)
  { initials: 'MB',  avatarBg: '#075e54', name: 'Meenakshi Babu',    gramPanchayat: 'Hunsur GP',            totalMsgs: 8420, avgMsgsWeek: 520, msgsThisWeek: 498, highestWeek: 610, trend:  14 },
  { initials: 'RK',  avatarBg: '#075e54', name: 'Rajesh Kumar',      gramPanchayat: 'Bachahalli GP',        totalMsgs: 7810, avgMsgsWeek: 486, msgsThisWeek: 512, highestWeek: 572, trend:  11 },
  { initials: 'VS',  avatarBg: '#075e54', name: 'Vijayalakshmi S.',  gramPanchayat: 'Narasimharajapura GP', totalMsgs: 7380, avgMsgsWeek: 462, msgsThisWeek: 441, highestWeek: 538, trend:   9 },
  { initials: 'MN',  avatarBg: '#075e54', name: 'Manjunath N.',      gramPanchayat: 'H.D. Kote GP',        totalMsgs: 7260, avgMsgsWeek: 450, msgsThisWeek: 468, highestWeek: 525, trend:  12 },
  { initials: 'GR',  avatarBg: '#075e54', name: 'Gayathri Rao',      gramPanchayat: 'Koppa GP',             totalMsgs: 7110, avgMsgsWeek: 440, msgsThisWeek: 425, highestWeek: 512, trend:   7 },
  { initials: 'SN',  avatarBg: '#075e54', name: 'Srinivas Naik',     gramPanchayat: 'Hullahalli GP',        totalMsgs: 6950, avgMsgsWeek: 430, msgsThisWeek: 447, highestWeek: 498, trend:   8 },
  { initials: 'KD',  avatarBg: '#075e54', name: 'Kavitha Devi',      gramPanchayat: 'Bettadapura GP',       totalMsgs: 6820, avgMsgsWeek: 420, msgsThisWeek: 398, highestWeek: 485, trend:   6 },
  { initials: 'PR',  avatarBg: '#075e54', name: 'Priya Ramesh',      gramPanchayat: 'Nagavalli GP',         totalMsgs: 6640, avgMsgsWeek: 410, msgsThisWeek: 422, highestWeek: 476, trend:   7 },
  { initials: 'VB',  avatarBg: '#075e54', name: 'Venkatesh Babu',    gramPanchayat: 'Kavalande GP',         totalMsgs: 6480, avgMsgsWeek: 400, msgsThisWeek: 385, highestWeek: 462, trend:   6 },
  { initials: 'LK',  avatarBg: '#075e54', name: 'Latha Kumar',       gramPanchayat: 'Nanjangud GP',         totalMsgs: 6310, avgMsgsWeek: 390, msgsThisWeek: 403, highestWeek: 451, trend:   5 },
  { initials: 'HM',  avatarBg: '#075e54', name: 'Hanumesh M.',       gramPanchayat: 'T. Narasipura GP',     totalMsgs: 6140, avgMsgsWeek: 380, msgsThisWeek: 391, highestWeek: 442, trend:   8 },
  { initials: 'SP',  avatarBg: '#075e54', name: 'Suresh Patil',      gramPanchayat: 'Saragur GP',           totalMsgs: 5990, avgMsgsWeek: 370, msgsThisWeek: 358, highestWeek: 430, trend:   5 },
  // Active (53)
  { initials: 'KR',  avatarBg: '#16a34a', name: 'Kavitha R.',        gramPanchayat: 'Bannur GP',            totalMsgs: 4680, avgMsgsWeek: 290, msgsThisWeek: 312, highestWeek: 340, trend:   4 },
  { initials: 'AN',  avatarBg: '#16a34a', name: 'Anitha N.',         gramPanchayat: 'Piriyapatna GP',       totalMsgs: 4410, avgMsgsWeek: 270, msgsThisWeek: 258, highestWeek: 315, trend:   3 },
  { initials: 'RS',  avatarBg: '#16a34a', name: 'Ravi S.',           gramPanchayat: 'K.R. Nagar GP',        totalMsgs: 4160, avgMsgsWeek: 256, msgsThisWeek: 243, highestWeek: 298, trend:   2 },
  { initials: 'SM',  avatarBg: '#16a34a', name: 'Suma M.',           gramPanchayat: 'Mysuru GP',            totalMsgs: 3920, avgMsgsWeek: 242, msgsThisWeek: 265, highestWeek: 282, trend:   3 },
  { initials: 'RN',  avatarBg: '#16a34a', name: 'Rekha N.',          gramPanchayat: 'Yeslur GP',            totalMsgs: 3700, avgMsgsWeek: 228, msgsThisWeek: 215, highestWeek: 266, trend:   2 },
  { initials: 'BK',  avatarBg: '#16a34a', name: 'Basavaraju K.',     gramPanchayat: 'Bilikere GP',          totalMsgs: 3490, avgMsgsWeek: 215, msgsThisWeek: 228, highestWeek: 252, trend:   4 },
  { initials: 'VR',  avatarBg: '#16a34a', name: 'Vasantha Rani',     gramPanchayat: 'Antharasante GP',      totalMsgs: 3290, avgMsgsWeek: 203, msgsThisWeek: 196, highestWeek: 238, trend:   1 },
  { initials: 'PD',  avatarBg: '#16a34a', name: 'Pushpa Devi',       gramPanchayat: 'Kenchanahalli GP',     totalMsgs: 3100, avgMsgsWeek: 191, msgsThisWeek: 204, highestWeek: 224, trend:   2 },
  { initials: 'MH',  avatarBg: '#16a34a', name: 'Mahesh H.',         gramPanchayat: 'Hunsur GP',            totalMsgs: 2920, avgMsgsWeek: 180, msgsThisWeek: 175, highestWeek: 211, trend:   1 },
  { initials: 'NS',  avatarBg: '#16a34a', name: 'Nirmala S.',        gramPanchayat: 'Bachahalli GP',        totalMsgs: 2750, avgMsgsWeek: 169, msgsThisWeek: 161, highestWeek: 198, trend:   0 },
  { initials: 'SV',  avatarBg: '#16a34a', name: 'Savitha V.',        gramPanchayat: 'H.D. Kote GP',        totalMsgs: 2590, avgMsgsWeek: 159, msgsThisWeek: 168, highestWeek: 186, trend:   1 },
  { initials: 'GN',  avatarBg: '#16a34a', name: 'Ganesh N.',         gramPanchayat: 'Koppa GP',             totalMsgs: 2440, avgMsgsWeek: 150, msgsThisWeek: 142, highestWeek: 175, trend:  -1 },
  { initials: 'MJ',  avatarBg: '#16a34a', name: 'Manjula J.',        gramPanchayat: 'Bettadapura GP',       totalMsgs: 2300, avgMsgsWeek: 141, msgsThisWeek: 155, highestWeek: 165, trend:  -1 },
  { initials: 'LD',  avatarBg: '#16a34a', name: 'Lokesh D.',         gramPanchayat: 'Hullahalli GP',        totalMsgs: 2165, avgMsgsWeek: 133, msgsThisWeek: 128, highestWeek: 155, trend:  -2 },
  { initials: 'SR',  avatarBg: '#16a34a', name: 'Sarala Rao',        gramPanchayat: 'Nagavalli GP',         totalMsgs: 2040, avgMsgsWeek: 125, msgsThisWeek: 119, highestWeek: 146, trend:  -1 },
  { initials: 'VK',  avatarBg: '#16a34a', name: 'Vidya K.',          gramPanchayat: 'Kavalande GP',         totalMsgs: 1920, avgMsgsWeek: 118, msgsThisWeek: 124, highestWeek: 138, trend:  -2 },
  { initials: 'PG',  avatarBg: '#16a34a', name: 'Praveen G.',        gramPanchayat: 'Nanjangud GP',         totalMsgs: 1810, avgMsgsWeek: 111, msgsThisWeek: 107, highestWeek: 130, trend:   0 },
  { initials: 'HB',  avatarBg: '#16a34a', name: 'Harish B.',         gramPanchayat: 'T. Narasipura GP',     totalMsgs: 1700, avgMsgsWeek: 104, msgsThisWeek:  99, highestWeek: 122, trend:  -1 },
  { initials: 'KM',  avatarBg: '#16a34a', name: 'Kamala M.',         gramPanchayat: 'Bannur GP',            totalMsgs: 1600, avgMsgsWeek:  98, msgsThisWeek: 105, highestWeek: 115, trend:  -2 },
  { initials: 'DH',  avatarBg: '#16a34a', name: 'Deepa Hegde',       gramPanchayat: 'Piriyapatna GP',       totalMsgs: 1505, avgMsgsWeek:  92, msgsThisWeek:  88, highestWeek: 108, trend:  -3 },
  { initials: 'NG',  avatarBg: '#16a34a', name: 'Nagesh G.',         gramPanchayat: 'K.R. Nagar GP',        totalMsgs: 1415, avgMsgsWeek:  87, msgsThisWeek:  84, highestWeek: 102, trend:  -2 },
  { initials: 'RM',  avatarBg: '#16a34a', name: 'Ramesh M.',         gramPanchayat: 'Saragur GP',           totalMsgs: 1330, avgMsgsWeek:  82, msgsThisWeek:  79, highestWeek:  96, trend:  -2 },
  { initials: 'UL',  avatarBg: '#16a34a', name: 'Usha Lakshmi',      gramPanchayat: 'Hunsur GP',            totalMsgs: 1250, avgMsgsWeek:  77, msgsThisWeek:  74, highestWeek:  90, trend:  -1 },
  { initials: 'GS',  avatarBg: '#16a34a', name: 'Girish S.',         gramPanchayat: 'Bilikere GP',          totalMsgs: 1174, avgMsgsWeek:  72, msgsThisWeek:  69, highestWeek:  84, trend:  -3 },
  { initials: 'PL',  avatarBg: '#16a34a', name: 'Pushpalatha',       gramPanchayat: 'Kenchanahalli GP',     totalMsgs: 1102, avgMsgsWeek:  68, msgsThisWeek:  65, highestWeek:  79, trend:  -2 },
  { initials: 'AL',  avatarBg: '#16a34a', name: 'Ashwini L.',        gramPanchayat: 'Antharasante GP',      totalMsgs: 1034, avgMsgsWeek:  63, msgsThisWeek:  61, highestWeek:  74, trend:  -3 },
  { initials: 'MD',  avatarBg: '#16a34a', name: 'Mohan Das',         gramPanchayat: 'Yeslur GP',            totalMsgs:  970, avgMsgsWeek:  59, msgsThisWeek:  57, highestWeek:  70, trend:  -4 },
  { initials: 'BR',  avatarBg: '#16a34a', name: 'Bhavana R.',        gramPanchayat: 'Bachahalli GP',        totalMsgs:  910, avgMsgsWeek:  56, msgsThisWeek:  54, highestWeek:  65, trend:  -2 },
  { initials: 'SS',  avatarBg: '#16a34a', name: 'Santosh S.',        gramPanchayat: 'H.D. Kote GP',        totalMsgs:  853, avgMsgsWeek:  52, msgsThisWeek:  49, highestWeek:  61, trend:  -3 },
  { initials: 'MD2', avatarBg: '#16a34a', name: 'Manjula D.',        gramPanchayat: 'Koppa GP',             totalMsgs:  800, avgMsgsWeek:  49, msgsThisWeek:  47, highestWeek:  57, trend:  -2 },
  { initials: 'RB',  avatarBg: '#16a34a', name: 'Raghu B.',          gramPanchayat: 'Narasimharajapura GP', totalMsgs:  750, avgMsgsWeek:  46, msgsThisWeek:  44, highestWeek:  54, trend:  -3 },
  { initials: 'SG',  avatarBg: '#16a34a', name: 'Swathi G.',         gramPanchayat: 'Nanjangud GP',         totalMsgs:  703, avgMsgsWeek:  43, msgsThisWeek:  41, highestWeek:  50, trend:  -2 },
  { initials: 'KP',  avatarBg: '#16a34a', name: 'Kavya P.',          gramPanchayat: 'T. Narasipura GP',     totalMsgs:  659, avgMsgsWeek:  40, msgsThisWeek:  38, highestWeek:  47, trend:  -3 },
  { initials: 'DP',  avatarBg: '#16a34a', name: 'Divya P.',          gramPanchayat: 'Bannur GP',            totalMsgs:  618, avgMsgsWeek:  38, msgsThisWeek:  36, highestWeek:  44, trend:  -2 },
  { initials: 'HA',  avatarBg: '#16a34a', name: 'Hemavathi A.',      gramPanchayat: 'Piriyapatna GP',       totalMsgs:  580, avgMsgsWeek:  36, msgsThisWeek:  35, highestWeek:  42, trend:  -3 },
  { initials: 'NK',  avatarBg: '#16a34a', name: 'Nagaraj K.',        gramPanchayat: 'K.R. Nagar GP',        totalMsgs:  544, avgMsgsWeek:  33, msgsThisWeek:  32, highestWeek:  39, trend:  -4 },
  { initials: 'PC',  avatarBg: '#16a34a', name: 'Prabha C.',         gramPanchayat: 'Saragur GP',           totalMsgs:  510, avgMsgsWeek:  31, msgsThisWeek:  30, highestWeek:  36, trend:  -3 },
  { initials: 'AB',  avatarBg: '#16a34a', name: 'Anand B.',          gramPanchayat: 'Hunsur GP',            totalMsgs:  478, avgMsgsWeek:  29, msgsThisWeek:  28, highestWeek:  34, trend:  -4 },
  { initials: 'MB3', avatarBg: '#16a34a', name: 'Mahadevan B.',      gramPanchayat: 'Bilikere GP',          totalMsgs:  448, avgMsgsWeek:  27, msgsThisWeek:  26, highestWeek:  32, trend:  -3 },
  { initials: 'SU',  avatarBg: '#16a34a', name: 'Shruthi U.',        gramPanchayat: 'Kenchanahalli GP',     totalMsgs:  420, avgMsgsWeek:  26, msgsThisWeek:  25, highestWeek:  30, trend:  -4 },
  { initials: 'TN',  avatarBg: '#16a34a', name: 'Thippeswamy N.',    gramPanchayat: 'Antharasante GP',      totalMsgs:  394, avgMsgsWeek:  24, msgsThisWeek:  23, highestWeek:  28, trend:  -3 },
  { initials: 'VN',  avatarBg: '#16a34a', name: 'Vinayaka N.',       gramPanchayat: 'Yeslur GP',            totalMsgs:  369, avgMsgsWeek:  23, msgsThisWeek:  22, highestWeek:  27, trend:  -5 },
  { initials: 'GK',  avatarBg: '#16a34a', name: 'Gururaj K.',        gramPanchayat: 'Bachahalli GP',        totalMsgs:  346, avgMsgsWeek:  21, msgsThisWeek:  20, highestWeek:  25, trend:  -4 },
  { initials: 'RD',  avatarBg: '#16a34a', name: 'Rohini D.',         gramPanchayat: 'Nagavalli GP',         totalMsgs:  324, avgMsgsWeek:  20, msgsThisWeek:  19, highestWeek:  23, trend:  -5 },
  { initials: 'JS',  avatarBg: '#16a34a', name: 'Jayamma S.',        gramPanchayat: 'H.D. Kote GP',        totalMsgs:  304, avgMsgsWeek:  19, msgsThisWeek:  18, highestWeek:  22, trend:  -4 },
  { initials: 'KB',  avatarBg: '#16a34a', name: 'Krishna Babu',      gramPanchayat: 'Kavalande GP',         totalMsgs:  285, avgMsgsWeek:  18, msgsThisWeek:  17, highestWeek:  21, trend:  -3 },
  { initials: 'SC',  avatarBg: '#16a34a', name: 'Sowmya C.',         gramPanchayat: 'Koppa GP',             totalMsgs:  267, avgMsgsWeek:  16, msgsThisWeek:  15, highestWeek:  19, trend:  -5 },
  { initials: 'PK',  avatarBg: '#16a34a', name: 'Parvathi K.',       gramPanchayat: 'Bettadapura GP',       totalMsgs:  250, avgMsgsWeek:  15, msgsThisWeek:  14, highestWeek:  18, trend:  -6 },
  { initials: 'DN',  avatarBg: '#16a34a', name: 'Dinesh N.',         gramPanchayat: 'Hullahalli GP',        totalMsgs:  234, avgMsgsWeek:  14, msgsThisWeek:  13, highestWeek:  17, trend:  -5 },
  { initials: 'LR',  avatarBg: '#16a34a', name: 'Lalitha Rani',      gramPanchayat: 'Narasimharajapura GP', totalMsgs:  219, avgMsgsWeek:  13, msgsThisWeek:  12, highestWeek:  16, trend:  -6 },
  { initials: 'BM',  avatarBg: '#16a34a', name: 'Basamma M.',        gramPanchayat: 'T. Narasipura GP',     totalMsgs:  205, avgMsgsWeek:  13, msgsThisWeek:  13, highestWeek:  15, trend:  -4 },
  { initials: 'RW',  avatarBg: '#16a34a', name: 'Rangaswamy S.',     gramPanchayat: 'Bannur GP',            totalMsgs:  192, avgMsgsWeek:  12, msgsThisWeek:  11, highestWeek:  14, trend:  -7 },
  { initials: 'UK',  avatarBg: '#16a34a', name: 'Usha K.',           gramPanchayat: 'K.R. Nagar GP',        totalMsgs:  180, avgMsgsWeek:  11, msgsThisWeek:  10, highestWeek:  13, trend:  -5 },
  // Silent (25)
  { initials: 'SK',  avatarBg: '#9ca3af', name: 'Shobha K.',         gramPanchayat: 'Piriyapatna GP',       totalMsgs:  120, avgMsgsWeek:   8, msgsThisWeek:   5, highestWeek:  14, trend: -18 },
  { initials: 'GM',  avatarBg: '#9ca3af', name: 'Geetha M.',         gramPanchayat: 'Saragur GP',           totalMsgs:   95, avgMsgsWeek:   6, msgsThisWeek:   4, highestWeek:  11, trend: -15 },
  { initials: 'MK',  avatarBg: '#9ca3af', name: 'Muniraju K.',       gramPanchayat: 'Mysuru GP',            totalMsgs:   80, avgMsgsWeek:   5, msgsThisWeek:   3, highestWeek:   9, trend: -12 },
  { initials: 'RH',  avatarBg: '#9ca3af', name: 'Roopa H.',          gramPanchayat: 'Antharasante GP',      totalMsgs:   65, avgMsgsWeek:   4, msgsThisWeek:   2, highestWeek:   8, trend: -20 },
  { initials: 'CP',  avatarBg: '#9ca3af', name: 'Channappa',         gramPanchayat: 'Kenchanahalli GP',     totalMsgs:   52, avgMsgsWeek:   3, msgsThisWeek:   2, highestWeek:   7, trend: -22 },
  { initials: 'VL',  avatarBg: '#9ca3af', name: 'Vimala L.',         gramPanchayat: 'Hunsur GP',            totalMsgs:   42, avgMsgsWeek:   3, msgsThisWeek:   2, highestWeek:   6, trend: -18 },
  { initials: 'SB',  avatarBg: '#9ca3af', name: 'Siddappa B.',       gramPanchayat: 'Bilikere GP',          totalMsgs:   34, avgMsgsWeek:   2, msgsThisWeek:   1, highestWeek:   5, trend: -25 },
  { initials: 'NM',  avatarBg: '#9ca3af', name: 'Nalini M.',         gramPanchayat: 'Yeslur GP',            totalMsgs:   27, avgMsgsWeek:   2, msgsThisWeek:   1, highestWeek:   4, trend: -30 },
  { initials: 'TS',  avatarBg: '#9ca3af', name: 'Thimmappa S.',      gramPanchayat: 'Bachahalli GP',        totalMsgs:   21, avgMsgsWeek:   1, msgsThisWeek:   1, highestWeek:   4, trend: -28 },
  { initials: 'KN',  avatarBg: '#9ca3af', name: 'Komala N.',         gramPanchayat: 'Nagavalli GP',         totalMsgs:   16, avgMsgsWeek:   1, msgsThisWeek:   0, highestWeek:   3, trend: -25 },
  { initials: 'GL',  avatarBg: '#9ca3af', name: 'Govinda L.',        gramPanchayat: 'Kavalande GP',         totalMsgs:   12, avgMsgsWeek:   1, msgsThisWeek:   1, highestWeek:   3, trend: -22 },
  { initials: 'RG',  avatarBg: '#9ca3af', name: 'Radha G.',          gramPanchayat: 'Nanjangud GP',         totalMsgs:    9, avgMsgsWeek:   1, msgsThisWeek:   0, highestWeek:   2, trend: -30 },
  { initials: 'BN',  avatarBg: '#9ca3af', name: 'Basavanna N.',      gramPanchayat: 'H.D. Kote GP',        totalMsgs:    6, avgMsgsWeek:   0, msgsThisWeek:   0, highestWeek:   2, trend: -35 },
  { initials: 'ML',  avatarBg: '#9ca3af', name: 'Mahadevi L.',       gramPanchayat: 'T. Narasipura GP',     totalMsgs:    5, avgMsgsWeek:   0, msgsThisWeek:   0, highestWeek:   2, trend: -40 },
  { initials: 'SL',  avatarBg: '#9ca3af', name: 'Sunitha L.',        gramPanchayat: 'Koppa GP',             totalMsgs:    4, avgMsgsWeek:   0, msgsThisWeek:   0, highestWeek:   1, trend: -35 },
  { initials: 'KS',  avatarBg: '#9ca3af', name: 'Kempamma S.',       gramPanchayat: 'Bettadapura GP',       totalMsgs:    3, avgMsgsWeek:   0, msgsThisWeek:   0, highestWeek:   1, trend: -45 },
  { initials: 'HN',  avatarBg: '#9ca3af', name: 'Honnamma N.',       gramPanchayat: 'Hullahalli GP',        totalMsgs:    2, avgMsgsWeek:   0, msgsThisWeek:   0, highestWeek:   1, trend: -38 },
  { initials: 'MS',  avatarBg: '#9ca3af', name: 'Malathi S.',        gramPanchayat: 'Piriyapatna GP',       totalMsgs:    2, avgMsgsWeek:   0, msgsThisWeek:   0, highestWeek:   1, trend: -42 },
  { initials: 'LG',  avatarBg: '#9ca3af', name: 'Lalitha G.',        gramPanchayat: 'Narasimharajapura GP', totalMsgs:    1, avgMsgsWeek:   0, msgsThisWeek:   0, highestWeek:   1, trend: -40 },
  { initials: 'PB',  avatarBg: '#9ca3af', name: 'Puttamma B.',       gramPanchayat: 'K.R. Nagar GP',        totalMsgs:    1, avgMsgsWeek:   0, msgsThisWeek:   0, highestWeek:   1, trend: -50 },
  { initials: 'MG',  avatarBg: '#9ca3af', name: 'Mariyamma G.',      gramPanchayat: 'Saragur GP',           totalMsgs:    0, avgMsgsWeek:   0, msgsThisWeek:   0, highestWeek:   0, trend: -48 },
  { initials: 'GS2', avatarBg: '#9ca3af', name: 'Gangamma S.',       gramPanchayat: 'Bannur GP',            totalMsgs:    0, avgMsgsWeek:   0, msgsThisWeek:   0, highestWeek:   0, trend: -52 },
  { initials: 'BS',  avatarBg: '#9ca3af', name: 'Bhagamma S.',       gramPanchayat: 'Mysuru GP',            totalMsgs:    0, avgMsgsWeek:   0, msgsThisWeek:   0, highestWeek:   0, trend: -55 },
  { initials: 'KL',  avatarBg: '#9ca3af', name: 'Kamakshi L.',       gramPanchayat: 'Antharasante GP',      totalMsgs:    0, avgMsgsWeek:   0, msgsThisWeek:   0, highestWeek:   0, trend: -60 },
  { initials: 'DS',  avatarBg: '#9ca3af', name: 'Devamma S.',        gramPanchayat: 'Kenchanahalli GP',     totalMsgs:    0, avgMsgsWeek:   0, msgsThisWeek:   0, highestWeek:   0, trend: -65 },
]
</script>

<template>
  <div class="mv-root">

    <!-- Accessibility Bar -->
    <div class="mv-access-bar">
      <div class="mv-access-bar__left">
        <span class="mv-access-bar__flag">🇮🇳</span>
        <div class="mv-access-bar__gov">
          <a href="https://www.india.gov.in/" target="_blank" class="mv-access-bar__gov-link">Government of India</a>
          <span class="material-icons mv-access-bar__ext-icon">open_in_new</span>
        </div>
      </div>
      <div class="mv-access-bar__right">
        <span class="mv-access-bar__skip">Skip to Main Content</span>
        <span class="mv-access-bar__sep"></span>
        <div class="mv-access-bar__font-size">
          <span style="font-size:12px;opacity:0.7;color:white;">A-</span>
          <span style="font-size:14px;color:white;">A</span>
          <span style="font-size:16px;color:white;">A+</span>
        </div>
        <span class="mv-access-bar__sep"></span>
        <span style="font-size:16px;cursor:pointer;">🎨</span>
        <span class="mv-access-bar__sep"></span>
        <div style="display:flex;align-items:center;gap:6px;cursor:pointer;color:white;">
          <span>♿</span>
          <span style="font-size:12px;font-weight:500;">More</span>
        </div>
      </div>
    </div>

    <!-- Header -->
    <div class="mv-header">
      <RouterLink to="/arivu" class="mv-header__logo" style="text-decoration:none;">
        <div class="mv-header__logo-icon">W</div>
        <div class="mv-header__logo-text">
          <span class="mv-header__logo-title">Arivu Mitra</span>
          <span class="mv-header__logo-sub">Admin Dashboard</span>
        </div>
      </RouterLink>
      <nav class="mv-header__nav">
        <RouterLink to="/arivu" class="mv-header__nav-link" style="text-decoration:none;">Home</RouterLink>
        <span class="mv-header__nav-link">Settings</span>
        <span class="mv-header__nav-link">Contact</span>
        <span class="mv-header__nav-link">Help</span>
      </nav>
      <div class="mv-spacer"></div>
      <div class="mv-header__admin">
        <span class="mv-header__admin-label">State Admin&nbsp;&nbsp;•&nbsp;&nbsp;Karnataka</span>
        <div class="mv-header__avatar">SA</div>
      </div>
    </div>

    <!-- Body -->
    <div class="mv-body">

      <!-- Sidebar -->
      <aside class="mv-sidebar" :class="{ 'mv-sidebar--collapsed': isSidebarCollapsed }">
        <div class="mv-sidebar__menu-header">
          <span v-if="!isSidebarCollapsed" class="mv-sidebar__menu-label">MENU</span>
          <button class="mv-sidebar__toggle" @click="arivuUi.toggleSidebar()">
            <span class="material-icons" style="font-size:22px;line-height:1;">{{ isSidebarCollapsed ? 'chevron_right' : 'chevron_left' }}</span>
          </button>
        </div>
        <RouterLink to="/arivu" class="mv-sidebar__item mv-sidebar__item--border" style="text-decoration:none;" :title="isSidebarCollapsed ? 'Overview' : undefined">
          <span class="material-icons mv-sidebar__ov-icon">grid_view</span>
          <span v-if="!isSidebarCollapsed" class="mv-sidebar__label mv-sidebar__label--dark">Overview</span>
        </RouterLink>
        <template v-for="item in navItems" :key="item.label">
          <RouterLink
            v-if="item.route"
            :to="item.route"
            class="mv-sidebar__item mv-sidebar__item--border"
            style="text-decoration:none;"
            :title="isSidebarCollapsed ? item.label : undefined"
          >
            <span class="mv-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="mv-sidebar__label">{{ item.label }}</span>
          </RouterLink>
          <div v-else class="mv-sidebar__item mv-sidebar__item--border" :title="isSidebarCollapsed ? item.label : undefined">
            <span class="mv-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="mv-sidebar__label">{{ item.label }}</span>
            <span v-if="item.hasDot && !isSidebarCollapsed" class="mv-sidebar__dot"></span>
          </div>
        </template>
      </aside>

      <!-- Main -->
      <main class="mv-main">

        <!-- ── Page Header ────────────────────────────────────────────── -->
        <div class="mv-title-block">
          <div class="mv-title-row">
            <div class="mv-title-row__left">
              <div class="mv-breadcrumb">
                <RouterLink to="/arivu" class="mv-breadcrumb__link">Karnataka</RouterLink>
                <span class="mv-breadcrumb__sep">›</span>
                <span class="mv-breadcrumb__current">Number of Messages</span>
              </div>
              <span class="mv-title-row__heading">Number of Messages</span>
            </div>
          </div>

          <!-- Stats bar -->
          <div class="mv-stats-bar">
            <div class="mv-stat mv-stat--border">
              <span class="mv-stat__value">1,847,320</span>
              <span class="mv-stat__label">Total Messages (all time)</span>
            </div>
            <div class="mv-stat mv-stat--border">
              <span class="mv-stat__value">35,500</span>
              <span class="mv-stat__label">Avg. msgs / week</span>
            </div>
            <div class="mv-stat mv-stat--border">
              <span class="mv-stat__value">128,500</span>
              <span class="mv-stat__label">Msgs this week ({{ thisWeekRange }})</span>
              <TrendIndicator :percentage="8" direction="up" label="vs last 7 days" />
            </div>
            <div class="mv-stat mv-stat--border">
              <span class="mv-stat__value">5,071</span>
              <span class="mv-stat__label">Avg. msgs / day</span>
            </div>
            <div class="mv-stat mv-stat--border">
              <span class="mv-stat__value">5,200</span>
              <span class="mv-stat__label">Avg. msgs today</span>
              <TrendIndicator :percentage="3" direction="up" label="vs yesterday" />
            </div>
            <div class="mv-stat mv-stat--border">
              <span class="mv-stat__value mv-stat__value--teal">20,525</span>
              <span class="mv-stat__label">Avg. msgs / librarian</span>
            </div>
            <div class="mv-stat">
              <span class="mv-stat__value mv-stat__value--teal">395</span>
              <span class="mv-stat__label">Avg. msgs / librarian / week</span>
            </div>
          </div>
        </div>

        <!-- ── Messages Over Time ─────────────────────────────────────── -->
        <div class="mv-chart-card">
          <div class="mv-chart-header">
            <div class="mv-chart-header__meta">
              <span class="mv-chart-title">
                {{ activeMetric === 'total' ? 'Total Messages' : 'Avg. Messages / Librarian' }}
              </span>
              <TrendIndicator :percentage="8" direction="up" label="vs last month" />
            </div>
            <div class="mv-controls-top">
              <div class="mv-toggle">
                <button class="mv-toggle__btn" :class="{ 'mv-toggle__btn--active': activeMetric === 'total' }" @click="activeMetric = 'total'">Total Messages</button>
                <button class="mv-toggle__btn" :class="{ 'mv-toggle__btn--active': activeMetric === 'avg' }" @click="activeMetric = 'avg'">Avg. Messages / Librarian</button>
              </div>
              <div class="mv-period-col">
                <TimeRangeDropdown v-model="selectedPeriodLabel" :options="PERIOD_OPTIONS" :show-custom="false" :frozen-options="FROZEN_PERIOD_OPTIONS" />
                <div v-if="period === 'custom'" class="mv-date-row">
                  <input type="date" v-model="dateFrom" class="mv-date-input" :min="DATE_BOUND_MIN" :max="dateTo || DATE_BOUND_MAX" />
                  <span class="mv-date-dash">—</span>
                  <input type="date" v-model="dateTo"   class="mv-date-input" :min="dateFrom || DATE_BOUND_MIN" :max="DATE_BOUND_MAX" />
                </div>
              </div>
            </div>
          </div>

          <div class="mv-canvas">
            <div class="mv-chart-row">
              <div class="mv-y-axis">
                <div class="mv-y-arrowhead"></div>
                <div class="mv-y-line"></div>
                <span class="mv-y-text">{{ yAxisLabel }}</span>
              </div>
              <div class="mv-chart-col">
                <LineChart :labels="lineLabels" :datasets="lineDatasets" :height="280" />
              </div>
            </div>
            <div class="mv-x-axis">
              <span class="mv-x-text">Time</span>
              <div class="mv-x-line"></div>
              <div class="mv-x-arrowhead"></div>
            </div>
          </div>
        </div>

        <!-- ── Library Supervisors ────────────────────────────────────── -->
        <div class="mv-table-card">
          <div class="mv-table-card__header">
            <div class="mv-table-card__titles">
              <span class="mv-table-card__title">Library Supervisors</span>
              <span class="mv-table-card__sub">{{ supervisors.length }} librarians in pilot cohort</span>
            </div>
          </div>

          <div class="mv-table-scroll">
            <table class="mv-table">
              <thead>
                <tr class="mv-table__head-row">
                  <th class="mv-table__th mv-table__th--name">Name</th>
                  <th class="mv-table__th mv-table__th--gp">Gram Panchayat</th>
                  <th class="mv-table__th mv-table__th--num">Total Messages</th>
                  <th class="mv-table__th mv-table__th--num">Avg msgs / week</th>
                  <th class="mv-table__th mv-table__th--num">Messages this week</th>
                  <th class="mv-table__th mv-table__th--num">Highest msgs in a week</th>
                  <th class="mv-table__th mv-table__th--num">
                    Trend
                    <div class="mv-table__th-sub">compared to {{ trendCompareLabel }}</div>
                  </th>
                  <th class="mv-table__th mv-table__th--action">More Details</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="sup in supervisors" :key="sup.name" class="mv-table__row">
                  <td class="mv-table__td mv-table__td--name">
                    <div class="mv-avatar" :style="{ background: sup.avatarBg }">{{ sup.initials }}</div>
                    <span class="mv-sup-name">{{ sup.name }}</span>
                  </td>
                  <td class="mv-table__td mv-table__td--muted">{{ sup.gramPanchayat }}</td>
                  <td class="mv-table__td mv-table__td--center mv-table__td--bold">{{ sup.totalMsgs.toLocaleString() }}</td>
                  <td class="mv-table__td mv-table__td--center">{{ sup.avgMsgsWeek }}</td>
                  <td class="mv-table__td mv-table__td--center">{{ sup.msgsThisWeek }}</td>
                  <td class="mv-table__td mv-table__td--center">{{ sup.highestWeek }}</td>
                  <td class="mv-table__td mv-table__td--center">
                    <span :class="sup.trend >= 0 ? 'mv-trend mv-trend--up' : 'mv-trend mv-trend--down'">
                      {{ sup.trend >= 0 ? '↑' : '↓' }}&nbsp;{{ sup.trend > 0 ? '+' : '' }}{{ sup.trend }}%
                    </span>
                  </td>
                  <td class="mv-table__td mv-table__td--center" @click.stop>
                    <MoreDetailsLink :to="{ name: 'arivu-librarian', params: { name: sup.name } }" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="mv-table-card__footer">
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
.mv-root {
  display: flex; flex-direction: column; height: 100vh; overflow: hidden;
  background: #ece5dd; font-family: 'Noto Sans', sans-serif;
}
.mv-spacer { flex: 1 0 0; min-width: 0; }

/* ── Accessibility bar ──────────────────────────────────────────────── */
.mv-access-bar {
  background: #075e54; display: flex; align-items: center;
  justify-content: space-between; padding: 0 24px; height: 41px; flex-shrink: 0; color: white;
}
.mv-access-bar__left  { display: flex; align-items: center; gap: 12px; }
.mv-access-bar__flag  { font-size: 18px; }
.mv-access-bar__gov   { display: flex; align-items: center; gap: 4px; }
.mv-access-bar__gov-link { color: white; font-size: 14px; font-weight: 500; text-decoration: none; }
.mv-access-bar__gov-link:hover { text-decoration: underline; }
.mv-access-bar__ext-icon { font-size: 12px; line-height: 1; color: white; opacity: 0.7; }
.mv-access-bar__right { display: flex; align-items: center; gap: 24px; color: white; }
.mv-access-bar__skip  { font-size: 14px; font-weight: 500; }
.mv-access-bar__sep   { width: 1px; height: 20px; background: rgba(255,255,255,0.3); }
.mv-access-bar__font-size { display: flex; align-items: center; gap: 8px; }

/* ── Header ──────────────────────────────────────────────────────────── */
.mv-header {
  background: white; border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center; gap: 48px; padding: 12px 24px; flex-shrink: 0;
}
.mv-header__logo { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
.mv-header__logo-icon {
  background: #25d366; width: 32px; height: 32px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700;
}
.mv-header__logo-text  { display: flex; flex-direction: column; gap: 1px; }
.mv-header__logo-title { color: #212121; font-size: 15px; font-weight: 600; }
.mv-header__logo-sub   { color: #757575; font-size: 14px; }
.mv-header__nav { display: flex; align-items: center; gap: 28px; }
.mv-header__nav-link { color: #757575; font-size: 14px; font-weight: 500; cursor: pointer; }
.mv-header__nav-link:hover { color: #212121; }
.mv-header__admin { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.mv-header__admin-label { color: #757575; font-size: 14px; }
.mv-header__avatar {
  background: #075e54; width: 32px; height: 32px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700;
}

/* ── Body ─────────────────────────────────────────────────────────────── */
.mv-body { display: flex; flex: 1 1 0; min-height: 0; overflow: hidden; }

/* ── Sidebar ──────────────────────────────────────────────────────────── */
.mv-sidebar {
  background: white; border-right: 1px solid #e5e7eb;
  width: 240px; flex-shrink: 0; display: flex; flex-direction: column;
  padding: 16px 12px; overflow-y: auto; gap: 2px; transition: width 0.2s ease;
}
.mv-sidebar--collapsed { width: 60px; padding: 16px 8px; }
.mv-sidebar__menu-header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 0 4px 12px 4px; margin-bottom: 4px; border-bottom: 1px solid #e5e7eb;
}
.mv-sidebar--collapsed .mv-sidebar__menu-header { justify-content: center; }
.mv-sidebar__menu-label { color: #212121; font-size: 14px; font-weight: 500; }
.mv-sidebar__toggle { background: none; border: none; cursor: pointer; padding: 2px; color: #757575; }
.mv-sidebar__toggle:hover { color: #212121; }
.mv-sidebar__item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 8px; cursor: pointer; }
.mv-sidebar--collapsed .mv-sidebar__item { justify-content: center; padding: 10px 8px; }
.mv-sidebar__item--border { border-bottom: 1px solid #c6c6c6; }
.mv-sidebar__item--border:hover { background: #f9fafb; }
.mv-sidebar__ov-icon { font-size: 18px; line-height: 1; flex-shrink: 0; color: #212121; }
.mv-sidebar__emoji   { font-size: 16px; width: 21px; text-align: center; flex-shrink: 0; }
.mv-sidebar__label   { color: #757575; font-size: 14px; flex: 1; }
.mv-sidebar__label--dark { color: #212121; font-weight: 500; }
.mv-sidebar__dot { width: 6px; height: 6px; background: #b7131a; border-radius: 3px; flex-shrink: 0; margin-left: auto; }

/* ── Main ─────────────────────────────────────────────────────────────── */
.mv-main {
  flex: 1 1 0; min-width: 0; background: #ece5dd; padding: 20px;
  display: flex; flex-direction: column; gap: 16px; overflow-y: auto;
}

/* ── Page Header (title block) ────────────────────────────────────────── */
.mv-title-block { display: flex; flex-direction: column; flex-shrink: 0; }

.mv-title-row {
  background: white; border-bottom: 1px solid #e5e7eb; border-radius: 8px 8px 0 0;
  display: flex; align-items: flex-end; gap: 10px; padding: 16px 20px 12px;
}
.mv-title-row__left { display: flex; flex-direction: column; gap: 8px; }
.mv-title-row__heading { color: #212121; font-size: 22px; font-weight: 700; }

.mv-breadcrumb { display: flex; align-items: center; gap: 6px; }
.mv-breadcrumb__link { color: #075e54; font-size: 14px; font-weight: 500; text-decoration: none; }
.mv-breadcrumb__link:hover { text-decoration: underline; }
.mv-breadcrumb__sep     { color: #9ca3af; font-size: 14px; }
.mv-breadcrumb__current { color: #212121; font-size: 14px; font-weight: 600; }

/* ── Stats bar ─────────────────────────────────────────────────────────── */
.mv-stats-bar {
  background: white; border-radius: 0 0 8px 8px;
  box-shadow: 0 1px 3px 0 rgba(0,0,0,0.06); display: flex; overflow-x: auto;
}
.mv-stat {
  flex: 1 0 0; min-width: 120px;
  display: flex; flex-direction: column; align-items: center; gap: 2px; padding: 14px 12px;
}
.mv-stat--border { border-right: 1px solid #e5e7eb; }
.mv-stat__label { color: #757575; font-size: clamp(11px, 1.2vw, 14px); font-weight: 500; text-align: center; line-height: 1.3; }
.mv-stat__value { font-size: clamp(14px, 1.5vw, 20px); font-weight: 700; line-height: 1.1; color: #212121; text-align: center; }
.mv-stat__value--teal { color: #075e54; }

/* ── Shared: Showing Time Range control ────────────────────────────────── */
.mv-time-range { display: flex; align-items: center; gap: 8px; flex-shrink: 0; }
.mv-time-range__label { font-size: 14px; font-weight: 600; color: #212121; white-space: nowrap; }

/* ── Period select (shared across header, chart, table) ────────────────── */
.mv-period-col { display: flex; flex-direction: column; align-items: flex-start; gap: 8px; }
.mv-period-wrap {
  position: relative; display: flex; align-items: center;
  border: 1px solid #c6c6c6; border-radius: 8px; padding: 0 8px 0 10px; flex-shrink: 0;
}
.mv-period-select {
  appearance: none; border: none; background: transparent; outline: none;
  font-size: 14px; color: #212121; font-family: inherit; cursor: pointer; padding: 5px 20px 5px 0;
}
.mv-period-caret {
  position: absolute; right: 4px; top: 50%; transform: translateY(-50%);
  width: 16px; height: 16px; color: #212121; pointer-events: none;
}
.mv-date-row { display: flex; align-items: center; gap: 8px; }
.mv-date-input {
  border: 1px solid #c6c6c6; border-radius: 8px; padding: 5px 10px;
  font-size: 14px; color: #212121; font-family: inherit; outline: none; cursor: pointer;
}
.mv-date-input:focus { border-color: #075e54; }
.mv-date-dash { color: #9ca3af; font-size: 14px; }

/* ── Chart card ─────────────────────────────────────────────────────────── */
.mv-chart-card {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px rgba(0,0,0,0.07);
  display: flex; flex-direction: column; flex-shrink: 0;
}
.mv-chart-header {
  border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: flex-start; gap: 40px; padding: 14px 16px; flex-wrap: wrap;
}
.mv-chart-header__meta { display: flex; flex-direction: column; gap: 4px; }
.mv-chart-title { color: #212121; font-size: 17px; font-weight: 700; }
.mv-controls-top { display: flex; align-items: flex-start; gap: 24px; flex-wrap: wrap; }

/* ── Toggle ─────────────────────────────────────────────────────────────── */
.mv-toggle {
  display: flex; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; flex-shrink: 0;
}
.mv-toggle__btn {
  border: none; background: white; padding: 6px 14px;
  font-size: 14px; font-family: inherit; cursor: pointer; color: #757575; white-space: nowrap;
  transition: background 0.15s;
}
.mv-toggle__btn:not(:last-child) { border-right: 1px solid #e5e7eb; }
.mv-toggle__btn--active { background: #075e54; color: white; font-weight: 600; }
.mv-toggle__btn:not(.mv-toggle__btn--active):hover { background: #f0faf8; }

/* ── Chart canvas ────────────────────────────────────────────────────────── */
.mv-canvas { padding: 12px 16px 0; display: flex; flex-direction: column; }
.mv-chart-row { display: flex; align-items: stretch; gap: 4px; }
.mv-y-axis { display: flex; flex-direction: column; align-items: center; width: 24px; flex-shrink: 0; }
.mv-y-arrowhead { width: 0; height: 0; border-left: 5px solid transparent; border-right: 5px solid transparent; border-bottom: 8px solid #212121; flex-shrink: 0; }
.mv-y-line { flex: 1; width: 1.5px; background: #212121; }
.mv-y-text { font-size: 12px; font-weight: 500; color: #212121; writing-mode: vertical-rl; transform: rotate(180deg); white-space: nowrap; flex-shrink: 0; padding-bottom: 4px; }
.mv-chart-col { flex: 1; min-width: 0; }
.mv-x-axis { display: flex; align-items: center; gap: 6px; padding-left: 28px; padding-top: 4px; padding-bottom: 8px; }
.mv-x-text { font-size: 12px; font-weight: 500; color: #212121; flex-shrink: 0; }
.mv-x-line { flex: 1; height: 1.5px; background: #212121; }
.mv-x-arrowhead { width: 0; height: 0; border-top: 5px solid transparent; border-bottom: 5px solid transparent; border-left: 8px solid #212121; flex-shrink: 0; }

/* ── Supervisors table card ──────────────────────────────────────────────── */
.mv-table-card {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex; flex-direction: column; flex-shrink: 0; overflow: hidden;
}
.mv-table-card__header {
  border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center; padding: 12px 16px; gap: 12px;
}
.mv-table-card__titles { display: flex; flex-direction: column; gap: 2px; }
.mv-table-card__title  { color: #212121; font-size: 14px; font-weight: 700; }
.mv-table-card__sub    { color: #757575; font-size: 14px; }

.mv-table-scroll { overflow-x: auto; }
.mv-table { width: 100%; min-width: 860px; border-collapse: collapse; font-size: 14px; table-layout: fixed; }
.mv-table__head-row { background: #f9fafb; }
.mv-table__th {
  color: #757575; font-size: 14px; font-weight: 600; text-align: left;
  padding: 8px 12px; border-bottom: 1px solid #e5e7eb; white-space: nowrap; vertical-align: bottom;
}
.mv-table__th--name   { width: 160px; }
.mv-table__th--gp     { width: 150px; }
.mv-table__th--num    { width: 110px; text-align: center; white-space: normal; line-height: 1.3; }
.mv-table__th--action { width: 100px; text-align: center; }
.mv-table__th-sub     { font-size: 12px; font-weight: 400; color: #9ca3af; margin-top: 2px; }

.mv-table__row { border-bottom: 1px solid #e5e7eb; transition: background 0.1s; }
.mv-table__row:hover { background: #f9fafb; }

.mv-table__td         { padding: 10px 12px; color: #212121; vertical-align: middle; }
.mv-table__td--name   { display: flex; align-items: center; gap: 8px; }
.mv-table__td--muted  { color: #757575; font-size: 14px; }
.mv-table__td--center { text-align: center; }
.mv-table__td--bold   { font-weight: 700; }

.mv-avatar {
  width: 30px; height: 30px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 12px; font-weight: 700; flex-shrink: 0;
}
.mv-sup-name { font-weight: 500; color: #212121; }

.mv-trend        { font-size: 14px; font-weight: 600; }
.mv-trend--up    { color: #16a34a; }
.mv-trend--down  { color: #b7131a; }

.mv-table-card__footer {
  padding: 10px 16px; color: #757575; font-size: 14px;
  border-top: 1px solid #e5e7eb; flex-shrink: 0;
}
</style>
