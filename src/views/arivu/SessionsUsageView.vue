<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { storeToRefs } from 'pinia'
import TrendIndicator from '@/components/arivu/TrendIndicator.vue'
import ChatSessionsOverTime from '@/components/arivu/ChatSessionsOverTime.vue'
import FeatureWiseUsage from '@/components/arivu/FeatureWiseUsage.vue'
import LibrarianDistribution from '@/components/arivu/LibrarianDistribution.vue'
import MoreDetailsLink from '@/components/arivu/MoreDetailsLink.vue'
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

const selectedPeriod = ref('Apr 2026')
const periodOptions = ['Apr 2026', 'Mar 2026', 'Feb 2026', 'Jan 2026', 'Dec 2025', 'Nov 2025']
const showPeriodDropdown = ref(false)

function selectPeriod(option: string) {
  selectedPeriod.value = option
  showPeriodDropdown.value = false
}

function onDocClick(e: MouseEvent) {
  if (!(e.target as HTMLElement).closest('.cs-week-chip')) showPeriodDropdown.value = false
}
onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick))

interface Supervisor {
  initials: string
  avatarBg: string
  name: string
  gramPanchayat: string
  totalDuration: string
  sessionsThisWeek: number
  medianSessionsPerWeek: number
  avgSessionDuration: string
  featuresThisMonth: number
}

const supervisors: Supervisor[] = [
  // ── High performers ───────────────────────────────────────────────────
  { initials: 'MB',  avatarBg: '#075e54', name: 'Meenakshi Babu',    gramPanchayat: 'Hunsur GP',            totalDuration: '6h 40m', sessionsThisWeek: 12, medianSessionsPerWeek: 11.2, avgSessionDuration: '33 min', featuresThisMonth: 7 },
  { initials: 'RK',  avatarBg: '#075e54', name: 'Rajesh Kumar',      gramPanchayat: 'Bachahalli GP',        totalDuration: '6h 00m', sessionsThisWeek: 11, medianSessionsPerWeek: 10.4, avgSessionDuration: '33 min', featuresThisMonth: 7 },
  { initials: 'VS',  avatarBg: '#075e54', name: 'Vijayalakshmi S.',  gramPanchayat: 'Narasimharajapura GP', totalDuration: '5h 20m', sessionsThisWeek: 10, medianSessionsPerWeek: 9.6,  avgSessionDuration: '32 min', featuresThisMonth: 6 },
  { initials: 'MN',  avatarBg: '#075e54', name: 'Manjunath N.',      gramPanchayat: 'H.D. Kote GP',         totalDuration: '4h 50m', sessionsThisWeek:  9, medianSessionsPerWeek: 9.0,  avgSessionDuration: '32 min', featuresThisMonth: 6 },
  { initials: 'GR',  avatarBg: '#075e54', name: 'Gayathri Rao',      gramPanchayat: 'Koppa GP',             totalDuration: '4h 40m', sessionsThisWeek:  9, medianSessionsPerWeek: 8.4,  avgSessionDuration: '31 min', featuresThisMonth: 6 },
  { initials: 'SN',  avatarBg: '#075e54', name: 'Srinivas Naik',     gramPanchayat: 'Hullahalli GP',        totalDuration: '4h 20m', sessionsThisWeek:  8, medianSessionsPerWeek: 8.0,  avgSessionDuration: '33 min', featuresThisMonth: 5 },
  { initials: 'KD',  avatarBg: '#075e54', name: 'Kavitha Devi',      gramPanchayat: 'Bettadapura GP',       totalDuration: '4h 00m', sessionsThisWeek:  8, medianSessionsPerWeek: 7.2,  avgSessionDuration: '30 min', featuresThisMonth: 5 },
  // ── Medium performers ─────────────────────────────────────────────────
  { initials: 'KR',  avatarBg: '#16a34a', name: 'Kavitha R.',        gramPanchayat: 'Bannur GP',            totalDuration: '3h 30m', sessionsThisWeek:  7, medianSessionsPerWeek: 6.4,  avgSessionDuration: '30 min', featuresThisMonth: 5 },
  { initials: 'SM',  avatarBg: '#16a34a', name: 'Suma M.',           gramPanchayat: 'Mysuru GP',            totalDuration: '3h 10m', sessionsThisWeek:  6, medianSessionsPerWeek: 6.0,  avgSessionDuration: '32 min', featuresThisMonth: 5 },
  { initials: 'PR',  avatarBg: '#16a34a', name: 'Priya Ramesh',      gramPanchayat: 'Nagavalli GP',         totalDuration: '3h 20m', sessionsThisWeek:  7, medianSessionsPerWeek: 6.2,  avgSessionDuration: '29 min', featuresThisMonth: 5 },
  { initials: 'RN',  avatarBg: '#16a34a', name: 'Rekha N.',          gramPanchayat: 'Yeslur GP',            totalDuration: '3h 00m', sessionsThisWeek:  6, medianSessionsPerWeek: 5.6,  avgSessionDuration: '30 min', featuresThisMonth: 4 },
  { initials: 'VB',  avatarBg: '#16a34a', name: 'Venkatesh Babu',    gramPanchayat: 'Kavalande GP',         totalDuration: '2h 50m', sessionsThisWeek:  6, medianSessionsPerWeek: 5.6,  avgSessionDuration: '29 min', featuresThisMonth: 4 },
  { initials: 'BK',  avatarBg: '#16a34a', name: 'Basavaraju K.',     gramPanchayat: 'Bilikere GP',          totalDuration: '2h 40m', sessionsThisWeek:  5, medianSessionsPerWeek: 5.2,  avgSessionDuration: '32 min', featuresThisMonth: 4 },
  { initials: 'LK',  avatarBg: '#16a34a', name: 'Latha Kumar',       gramPanchayat: 'Nanjangud GP',         totalDuration: '2h 40m', sessionsThisWeek:  5, medianSessionsPerWeek: 5.2,  avgSessionDuration: '32 min', featuresThisMonth: 4 },
  { initials: 'VR',  avatarBg: '#16a34a', name: 'Vasantha Rani',     gramPanchayat: 'Antharasante GP',      totalDuration: '2h 30m', sessionsThisWeek:  5, medianSessionsPerWeek: 4.8,  avgSessionDuration: '30 min', featuresThisMonth: 4 },
  { initials: 'PD',  avatarBg: '#16a34a', name: 'Pushpa Devi',       gramPanchayat: 'Kenchanahalli GP',     totalDuration: '2h 20m', sessionsThisWeek:  5, medianSessionsPerWeek: 4.8,  avgSessionDuration: '28 min', featuresThisMonth: 4 },
  { initials: 'HM',  avatarBg: '#16a34a', name: 'Hanumesh M.',       gramPanchayat: 'T. Narasipura GP',     totalDuration: '2h 10m', sessionsThisWeek:  4, medianSessionsPerWeek: 4.4,  avgSessionDuration: '33 min', featuresThisMonth: 4 },
  { initials: 'MH',  avatarBg: '#16a34a', name: 'Mahesh H.',         gramPanchayat: 'Hunsur GP',            totalDuration: '2h 10m', sessionsThisWeek:  4, medianSessionsPerWeek: 4.4,  avgSessionDuration: '33 min', featuresThisMonth: 3 },
  { initials: 'NS',  avatarBg: '#16a34a', name: 'Nirmala S.',        gramPanchayat: 'Bachahalli GP',        totalDuration: '2h 00m', sessionsThisWeek:  4, medianSessionsPerWeek: 4.0,  avgSessionDuration: '30 min', featuresThisMonth: 3 },
  { initials: 'SV',  avatarBg: '#16a34a', name: 'Savitha V.',        gramPanchayat: 'H.D. Kote GP',         totalDuration: '1h 50m', sessionsThisWeek:  4, medianSessionsPerWeek: 3.6,  avgSessionDuration: '28 min', featuresThisMonth: 3 },
  { initials: 'SP',  avatarBg: '#16a34a', name: 'Suresh Patil',      gramPanchayat: 'Saragur GP',           totalDuration: '1h 50m', sessionsThisWeek:  4, medianSessionsPerWeek: 3.6,  avgSessionDuration: '28 min', featuresThisMonth: 3 },
  { initials: 'GN',  avatarBg: '#16a34a', name: 'Ganesh N.',         gramPanchayat: 'Koppa GP',             totalDuration: '1h 40m', sessionsThisWeek:  3, medianSessionsPerWeek: 3.6,  avgSessionDuration: '33 min', featuresThisMonth: 3 },
  { initials: 'MJ',  avatarBg: '#16a34a', name: 'Manjula J.',        gramPanchayat: 'Bettadapura GP',       totalDuration: '1h 30m', sessionsThisWeek:  3, medianSessionsPerWeek: 3.2,  avgSessionDuration: '30 min', featuresThisMonth: 3 },
  { initials: 'LD',  avatarBg: '#16a34a', name: 'Lokesh D.',         gramPanchayat: 'Hullahalli GP',        totalDuration: '1h 30m', sessionsThisWeek:  3, medianSessionsPerWeek: 3.2,  avgSessionDuration: '30 min', featuresThisMonth: 3 },
  { initials: 'SR',  avatarBg: '#16a34a', name: 'Sarala Rao',        gramPanchayat: 'Nagavalli GP',         totalDuration: '1h 20m', sessionsThisWeek:  3, medianSessionsPerWeek: 3.2,  avgSessionDuration: '27 min', featuresThisMonth: 3 },
  { initials: 'VK',  avatarBg: '#16a34a', name: 'Vidya K.',          gramPanchayat: 'Kavalande GP',         totalDuration: '1h 20m', sessionsThisWeek:  3, medianSessionsPerWeek: 3.2,  avgSessionDuration: '27 min', featuresThisMonth: 2 },
  { initials: 'PG',  avatarBg: '#16a34a', name: 'Praveen G.',        gramPanchayat: 'Nanjangud GP',         totalDuration: '1h 10m', sessionsThisWeek:  3, medianSessionsPerWeek: 2.8,  avgSessionDuration: '24 min', featuresThisMonth: 2 },
  { initials: 'HB',  avatarBg: '#16a34a', name: 'Harish B.',         gramPanchayat: 'T. Narasipura GP',     totalDuration: '1h 10m', sessionsThisWeek:  3, medianSessionsPerWeek: 2.8,  avgSessionDuration: '24 min', featuresThisMonth: 2 },
  { initials: 'KM',  avatarBg: '#16a34a', name: 'Kamala M.',         gramPanchayat: 'Bannur GP',            totalDuration: '1h 00m', sessionsThisWeek:  2, medianSessionsPerWeek: 2.8,  avgSessionDuration: '30 min', featuresThisMonth: 2 },
  { initials: 'DH',  avatarBg: '#16a34a', name: 'Deepa Hegde',       gramPanchayat: 'Piriyapatna GP',       totalDuration: '1h 00m', sessionsThisWeek:  2, medianSessionsPerWeek: 2.4,  avgSessionDuration: '30 min', featuresThisMonth: 2 },
  { initials: 'NG',  avatarBg: '#16a34a', name: 'Nagesh G.',         gramPanchayat: 'K.R. Nagar GP',        totalDuration: '0h 50m', sessionsThisWeek:  2, medianSessionsPerWeek: 2.4,  avgSessionDuration: '25 min', featuresThisMonth: 2 },
  { initials: 'RM',  avatarBg: '#16a34a', name: 'Ramesh M.',         gramPanchayat: 'Saragur GP',           totalDuration: '0h 50m', sessionsThisWeek:  2, medianSessionsPerWeek: 2.4,  avgSessionDuration: '25 min', featuresThisMonth: 2 },
  { initials: 'UL',  avatarBg: '#16a34a', name: 'Usha Lakshmi',      gramPanchayat: 'Hunsur GP',            totalDuration: '0h 50m', sessionsThisWeek:  2, medianSessionsPerWeek: 2.0,  avgSessionDuration: '25 min', featuresThisMonth: 2 },
  { initials: 'GS',  avatarBg: '#16a34a', name: 'Girish S.',         gramPanchayat: 'Bilikere GP',          totalDuration: '0h 40m', sessionsThisWeek:  2, medianSessionsPerWeek: 2.0,  avgSessionDuration: '20 min', featuresThisMonth: 2 },
  { initials: 'PL',  avatarBg: '#16a34a', name: 'Pushpalatha',       gramPanchayat: 'Kenchanahalli GP',     totalDuration: '0h 40m', sessionsThisWeek:  2, medianSessionsPerWeek: 2.0,  avgSessionDuration: '20 min', featuresThisMonth: 2 },
  { initials: 'AL',  avatarBg: '#16a34a', name: 'Ashwini L.',        gramPanchayat: 'Antharasante GP',      totalDuration: '0h 40m', sessionsThisWeek:  2, medianSessionsPerWeek: 2.0,  avgSessionDuration: '20 min', featuresThisMonth: 2 },
  { initials: 'MD',  avatarBg: '#16a34a', name: 'Mohan Das',         gramPanchayat: 'Yeslur GP',            totalDuration: '0h 40m', sessionsThisWeek:  2, medianSessionsPerWeek: 1.6,  avgSessionDuration: '20 min', featuresThisMonth: 2 },
  { initials: 'BR',  avatarBg: '#16a34a', name: 'Bhavana R.',        gramPanchayat: 'Bachahalli GP',        totalDuration: '0h 30m', sessionsThisWeek:  1, medianSessionsPerWeek: 1.6,  avgSessionDuration: '30 min', featuresThisMonth: 2 },
  { initials: 'SS',  avatarBg: '#16a34a', name: 'Santosh S.',        gramPanchayat: 'H.D. Kote GP',         totalDuration: '0h 30m', sessionsThisWeek:  1, medianSessionsPerWeek: 1.6,  avgSessionDuration: '30 min', featuresThisMonth: 2 },
  { initials: 'MD2', avatarBg: '#16a34a', name: 'Manjula D.',        gramPanchayat: 'Koppa GP',             totalDuration: '0h 30m', sessionsThisWeek:  1, medianSessionsPerWeek: 1.6,  avgSessionDuration: '30 min', featuresThisMonth: 1 },
  { initials: 'RB',  avatarBg: '#16a34a', name: 'Raghu B.',          gramPanchayat: 'Narasimharajapura GP', totalDuration: '0h 30m', sessionsThisWeek:  1, medianSessionsPerWeek: 1.6,  avgSessionDuration: '30 min', featuresThisMonth: 1 },
  { initials: 'SG',  avatarBg: '#16a34a', name: 'Swathi G.',         gramPanchayat: 'Nanjangud GP',         totalDuration: '0h 30m', sessionsThisWeek:  1, medianSessionsPerWeek: 1.2,  avgSessionDuration: '30 min', featuresThisMonth: 1 },
  { initials: 'KP',  avatarBg: '#16a34a', name: 'Kavya P.',          gramPanchayat: 'T. Narasipura GP',     totalDuration: '0h 25m', sessionsThisWeek:  1, medianSessionsPerWeek: 1.2,  avgSessionDuration: '25 min', featuresThisMonth: 1 },
  { initials: 'DP',  avatarBg: '#16a34a', name: 'Divya P.',          gramPanchayat: 'Bannur GP',            totalDuration: '0h 25m', sessionsThisWeek:  1, medianSessionsPerWeek: 1.2,  avgSessionDuration: '25 min', featuresThisMonth: 1 },
  { initials: 'HA',  avatarBg: '#16a34a', name: 'Hemavathi A.',      gramPanchayat: 'Piriyapatna GP',       totalDuration: '0h 25m', sessionsThisWeek:  1, medianSessionsPerWeek: 1.2,  avgSessionDuration: '25 min', featuresThisMonth: 1 },
  { initials: 'NK',  avatarBg: '#16a34a', name: 'Nagaraj K.',        gramPanchayat: 'K.R. Nagar GP',        totalDuration: '0h 25m', sessionsThisWeek:  1, medianSessionsPerWeek: 1.2,  avgSessionDuration: '25 min', featuresThisMonth: 1 },
  { initials: 'PC',  avatarBg: '#16a34a', name: 'Prabha C.',         gramPanchayat: 'Saragur GP',           totalDuration: '0h 20m', sessionsThisWeek:  1, medianSessionsPerWeek: 1.2,  avgSessionDuration: '20 min', featuresThisMonth: 1 },
  { initials: 'AB',  avatarBg: '#16a34a', name: 'Anand B.',          gramPanchayat: 'Hunsur GP',            totalDuration: '0h 20m', sessionsThisWeek:  1, medianSessionsPerWeek: 1.2,  avgSessionDuration: '20 min', featuresThisMonth: 1 },
  { initials: 'MB3', avatarBg: '#16a34a', name: 'Mahadevan B.',      gramPanchayat: 'Bilikere GP',          totalDuration: '0h 20m', sessionsThisWeek:  1, medianSessionsPerWeek: 0.8,  avgSessionDuration: '20 min', featuresThisMonth: 1 },
  { initials: 'SU',  avatarBg: '#16a34a', name: 'Shruthi U.',        gramPanchayat: 'Kenchanahalli GP',     totalDuration: '0h 20m', sessionsThisWeek:  1, medianSessionsPerWeek: 0.8,  avgSessionDuration: '20 min', featuresThisMonth: 1 },
  { initials: 'TN',  avatarBg: '#16a34a', name: 'Thippeswamy N.',    gramPanchayat: 'Antharasante GP',      totalDuration: '0h 20m', sessionsThisWeek:  1, medianSessionsPerWeek: 0.8,  avgSessionDuration: '20 min', featuresThisMonth: 1 },
  { initials: 'VN',  avatarBg: '#16a34a', name: 'Vinayaka N.',       gramPanchayat: 'Yeslur GP',            totalDuration: '0h 20m', sessionsThisWeek:  1, medianSessionsPerWeek: 0.8,  avgSessionDuration: '20 min', featuresThisMonth: 1 },
  { initials: 'GK',  avatarBg: '#16a34a', name: 'Gururaj K.',        gramPanchayat: 'Bachahalli GP',        totalDuration: '0h 20m', sessionsThisWeek:  1, medianSessionsPerWeek: 0.8,  avgSessionDuration: '20 min', featuresThisMonth: 1 },
  { initials: 'RD',  avatarBg: '#16a34a', name: 'Rohini D.',         gramPanchayat: 'Nagavalli GP',         totalDuration: '0h 15m', sessionsThisWeek:  1, medianSessionsPerWeek: 0.8,  avgSessionDuration: '15 min', featuresThisMonth: 1 },
  { initials: 'JS',  avatarBg: '#16a34a', name: 'Jayamma S.',        gramPanchayat: 'H.D. Kote GP',         totalDuration: '0h 15m', sessionsThisWeek:  1, medianSessionsPerWeek: 0.8,  avgSessionDuration: '15 min', featuresThisMonth: 1 },
  { initials: 'KB',  avatarBg: '#16a34a', name: 'Krishna Babu',      gramPanchayat: 'Kavalande GP',         totalDuration: '0h 15m', sessionsThisWeek:  1, medianSessionsPerWeek: 0.8,  avgSessionDuration: '15 min', featuresThisMonth: 1 },
  { initials: 'SC',  avatarBg: '#16a34a', name: 'Sowmya C.',         gramPanchayat: 'Koppa GP',             totalDuration: '0h 15m', sessionsThisWeek:  1, medianSessionsPerWeek: 0.4,  avgSessionDuration: '15 min', featuresThisMonth: 1 },
  { initials: 'PK',  avatarBg: '#16a34a', name: 'Parvathi K.',       gramPanchayat: 'Bettadapura GP',       totalDuration: '0h 15m', sessionsThisWeek:  1, medianSessionsPerWeek: 0.4,  avgSessionDuration: '15 min', featuresThisMonth: 1 },
  { initials: 'DN',  avatarBg: '#16a34a', name: 'Dinesh N.',         gramPanchayat: 'Hullahalli GP',        totalDuration: '0h 15m', sessionsThisWeek:  1, medianSessionsPerWeek: 0.4,  avgSessionDuration: '15 min', featuresThisMonth: 1 },
  { initials: 'LR',  avatarBg: '#16a34a', name: 'Lalitha Rani',      gramPanchayat: 'Narasimharajapura GP', totalDuration: '0h 10m', sessionsThisWeek:  1, medianSessionsPerWeek: 0.4,  avgSessionDuration: '10 min', featuresThisMonth: 1 },
  { initials: 'BM',  avatarBg: '#16a34a', name: 'Basamma M.',        gramPanchayat: 'T. Narasipura GP',     totalDuration: '0h 10m', sessionsThisWeek:  1, medianSessionsPerWeek: 0.4,  avgSessionDuration: '10 min', featuresThisMonth: 1 },
  { initials: 'RW',  avatarBg: '#16a34a', name: 'Rangaswamy S.',     gramPanchayat: 'Bannur GP',            totalDuration: '0h 10m', sessionsThisWeek:  1, medianSessionsPerWeek: 0.4,  avgSessionDuration: '10 min', featuresThisMonth: 1 },
  // ── Low performers ────────────────────────────────────────────────────
  { initials: 'AN',  avatarBg: '#9ca3af', name: 'Anitha N.',         gramPanchayat: 'Piriyapatna GP',       totalDuration: '0h 10m', sessionsThisWeek:  1, medianSessionsPerWeek: 0.4,  avgSessionDuration: '10 min', featuresThisMonth: 1 },
  { initials: 'RS',  avatarBg: '#9ca3af', name: 'Ravi S.',           gramPanchayat: 'K.R. Nagar GP',        totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.4,  avgSessionDuration: '—',      featuresThisMonth: 1 },
  { initials: 'GM',  avatarBg: '#9ca3af', name: 'Geetha M.',         gramPanchayat: 'Mysuru GP',            totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.4,  avgSessionDuration: '—',      featuresThisMonth: 1 },
  { initials: 'UK',  avatarBg: '#9ca3af', name: 'Usha K.',           gramPanchayat: 'K.R. Nagar GP',        totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.4,  avgSessionDuration: '—',      featuresThisMonth: 1 },
  { initials: 'SK',  avatarBg: '#9ca3af', name: 'Shobha K.',         gramPanchayat: 'Piriyapatna GP',       totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.4,  avgSessionDuration: '—',      featuresThisMonth: 1 },
  { initials: 'MK',  avatarBg: '#9ca3af', name: 'Muniraju K.',       gramPanchayat: 'Mysuru GP',            totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.4,  avgSessionDuration: '—',      featuresThisMonth: 1 },
  { initials: 'RH',  avatarBg: '#9ca3af', name: 'Roopa H.',          gramPanchayat: 'Antharasante GP',      totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'CP',  avatarBg: '#9ca3af', name: 'Channappa',         gramPanchayat: 'Kenchanahalli GP',     totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'VL',  avatarBg: '#9ca3af', name: 'Vimala L.',         gramPanchayat: 'Hunsur GP',            totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'SB',  avatarBg: '#9ca3af', name: 'Siddappa B.',       gramPanchayat: 'Bilikere GP',          totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'NM',  avatarBg: '#9ca3af', name: 'Nalini M.',         gramPanchayat: 'Yeslur GP',            totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'TS',  avatarBg: '#9ca3af', name: 'Thimmappa S.',      gramPanchayat: 'Bachahalli GP',        totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'KN',  avatarBg: '#9ca3af', name: 'Komala N.',         gramPanchayat: 'Nagavalli GP',         totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'GL',  avatarBg: '#9ca3af', name: 'Govinda L.',        gramPanchayat: 'Kavalande GP',         totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'RG',  avatarBg: '#9ca3af', name: 'Radha G.',          gramPanchayat: 'Nanjangud GP',         totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'BN',  avatarBg: '#9ca3af', name: 'Basavanna N.',      gramPanchayat: 'H.D. Kote GP',         totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'ML',  avatarBg: '#9ca3af', name: 'Mahadevi L.',       gramPanchayat: 'T. Narasipura GP',     totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'SL',  avatarBg: '#9ca3af', name: 'Sunitha L.',        gramPanchayat: 'Koppa GP',             totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'KS',  avatarBg: '#9ca3af', name: 'Kempamma S.',       gramPanchayat: 'Bettadapura GP',       totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'HN',  avatarBg: '#9ca3af', name: 'Honnamma N.',       gramPanchayat: 'Hullahalli GP',        totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'MS',  avatarBg: '#9ca3af', name: 'Malathi S.',        gramPanchayat: 'Piriyapatna GP',       totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'LG',  avatarBg: '#9ca3af', name: 'Lalitha G.',        gramPanchayat: 'Narasimharajapura GP', totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'PB',  avatarBg: '#9ca3af', name: 'Puttamma B.',       gramPanchayat: 'K.R. Nagar GP',        totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'MG',  avatarBg: '#9ca3af', name: 'Mariyamma G.',      gramPanchayat: 'Saragur GP',           totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'GS2', avatarBg: '#9ca3af', name: 'Gangamma S.',       gramPanchayat: 'Bannur GP',            totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'BS',  avatarBg: '#9ca3af', name: 'Bhagamma S.',       gramPanchayat: 'Mysuru GP',            totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'KL',  avatarBg: '#9ca3af', name: 'Kamakshi L.',       gramPanchayat: 'Antharasante GP',      totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'DS',  avatarBg: '#9ca3af', name: 'Devamma S.',        gramPanchayat: 'Kenchanahalli GP',     totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'YM',  avatarBg: '#9ca3af', name: 'Yellamma M.',       gramPanchayat: 'Bilikere GP',          totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'TP',  avatarBg: '#9ca3af', name: 'Tulasamma P.',      gramPanchayat: 'Piriyapatna GP',       totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
  { initials: 'CK',  avatarBg: '#9ca3af', name: 'Chandramma K.',     gramPanchayat: 'Mysuru GP',            totalDuration: '0h 00m', sessionsThisWeek:  0, medianSessionsPerWeek: 0.0,  avgSessionDuration: '—',      featuresThisMonth: 0 },
]
</script>

<template>
  <div class="cs-root">

    <!-- Accessibility Bar -->
    <div class="cs-access-bar">
      <div class="cs-access-bar__left">
        <span class="cs-access-bar__flag">🇮🇳</span>
        <div class="cs-access-bar__gov">
          <a href="https://www.india.gov.in/" target="_blank" class="cs-access-bar__gov-link">Government of India</a>
          <span class="material-icons cs-access-bar__ext-icon">open_in_new</span>
        </div>
      </div>
      <div class="cs-access-bar__right">
        <span class="cs-access-bar__skip">Skip to Main Content</span>
        <span class="cs-access-bar__sep"></span>
        <div class="cs-access-bar__font-size">
          <span class="cs-access-bar__font-sm">A-</span>
          <span class="cs-access-bar__font-md">A</span>
          <span class="cs-access-bar__font-lg">A+</span>
        </div>
        <span class="cs-access-bar__sep"></span>
        <span class="cs-access-bar__theme">🎨</span>
        <span class="cs-access-bar__sep"></span>
        <div class="cs-access-bar__more">
          <span>♿</span>
          <span class="cs-access-bar__more-text">More</span>
        </div>
      </div>
    </div>

    <!-- Header -->
    <div class="cs-header">
      <RouterLink to="/arivu" class="cs-header__logo" style="text-decoration:none;">
        <div class="cs-header__logo-icon">W</div>
        <div class="cs-header__logo-text">
          <span class="cs-header__logo-title">Arivu Mitra</span>
          <span class="cs-header__logo-sub">Admin Dashboard</span>
        </div>
      </RouterLink>
      <nav class="cs-header__nav">
        <RouterLink to="/arivu" class="cs-header__nav-link" style="text-decoration:none;">Home</RouterLink>
        <span class="cs-header__nav-link">Settings</span>
        <span class="cs-header__nav-link">Contact</span>
        <span class="cs-header__nav-link">Help</span>
      </nav>
      <div class="cs-spacer"></div>
      <div class="cs-header__admin">
        <span class="cs-header__admin-label">State Admin&nbsp;&nbsp;•&nbsp;&nbsp;Karnataka</span>
        <div class="cs-header__avatar">SA</div>
      </div>
    </div>

    <!-- Body -->
    <div class="cs-body">

      <!-- Sidebar -->
      <aside class="cs-sidebar" :class="{ 'cs-sidebar--collapsed': isSidebarCollapsed }">
        <div class="cs-sidebar__header">
          <span v-if="!isSidebarCollapsed" class="cs-sidebar__header-title">MENU</span>
          <button class="cs-sidebar__toggle" @click="arivuUi.toggleSidebar()">
            <span class="material-icons" style="font-size:22px;line-height:1;">{{ isSidebarCollapsed ? 'chevron_right' : 'chevron_left' }}</span>
          </button>
        </div>
        <RouterLink to="/arivu" class="cs-sidebar__item cs-sidebar__item--border" style="text-decoration:none;">
          <span class="material-icons cs-sidebar__ov-icon">grid_view</span>
          <span v-if="!isSidebarCollapsed" class="cs-sidebar__label cs-sidebar__label--dark">Overview</span>
        </RouterLink>
        <template v-for="item in navItems" :key="item.label">
          <RouterLink
            v-if="item.route"
            :to="item.route"
            class="cs-sidebar__item cs-sidebar__item--border"
            :class="{ 'cs-sidebar__item--active': item.label === 'Sessions & Usage' }"
            style="text-decoration:none;"
          >
            <span class="cs-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="cs-sidebar__label" :class="{ 'cs-sidebar__label--white': item.label === 'Sessions & Usage' }">{{ item.label }}</span>
          </RouterLink>
          <div v-else class="cs-sidebar__item cs-sidebar__item--border">
            <span class="cs-sidebar__emoji">{{ item.icon }}</span>
            <span v-if="!isSidebarCollapsed" class="cs-sidebar__label">{{ item.label }}</span>
            <span v-if="item.hasDot && !isSidebarCollapsed" class="cs-sidebar__dot"></span>
          </div>
        </template>
      </aside>

      <!-- Main -->
      <main class="cs-main">

        <!-- Page Header -->
        <div class="cs-title-block">

          <!-- Title row -->
          <div class="cs-title-row">
            <div class="cs-title-row__left">
              <div class="cs-breadcrumb">
                <RouterLink to="/arivu" class="cs-breadcrumb__link">Karnataka</RouterLink>
                <span class="cs-breadcrumb__sep">›</span>
                <span class="cs-breadcrumb__current">Chat Sessions</span>
              </div>
              <span class="cs-title-row__heading">Chat Sessions</span>
            </div>
            <div class="cs-spacer"></div>

            <!-- Week picker -->
            <div class="cs-week-chip" @click="showPeriodDropdown = !showPeriodDropdown">
              <span class="material-icons cs-week-chip__icon-left">calendar_today</span>
              <span class="cs-week-chip__label">{{ selectedPeriod }}</span>
              <span class="material-icons cs-week-chip__icon-right">expand_more</span>
              <div v-if="showPeriodDropdown" class="cs-week-chip__dropdown" @click.stop>
                <div
                  v-for="opt in periodOptions"
                  :key="opt"
                  class="cs-week-chip__option"
                  :class="{ 'cs-week-chip__option--active': opt === selectedPeriod }"
                  @click="selectPeriod(opt)"
                >{{ opt }}</div>
              </div>
            </div>
          </div>

          <!-- Stats bar -->
          <div class="cs-stats-bar">

            <!-- Total Duration this week -->
            <div class="cs-stat cs-stat--border">
              <span class="cs-stat__value cs-stat__value--dark">48 hrs 20 min</span>
              <span class="cs-stat__label">Total Duration</span>
              <span class="cs-stat__sub">all librarians this week</span>
              <TrendIndicator :percentage="8" direction="up" label="vs last week" />
            </div>

            <!-- Avg Duration per session -->
            <div class="cs-stat cs-stat--border">
              <span class="cs-stat__value cs-stat__value--teal">32 min</span>
              <span class="cs-stat__label">Avg. Duration / Session</span>
              <span class="cs-stat__sub">all librarians this week</span>
            </div>

            <!-- Sessions this week -->
            <div class="cs-stat cs-stat--border">
              <span class="cs-stat__value cs-stat__value--dark">312</span>
              <span class="cs-stat__label">Sessions This Week</span>
              <span class="cs-stat__sub">all librarians</span>
            </div>

            <!-- Avg sessions per week -->
            <div class="cs-stat cs-stat--border">
              <span class="cs-stat__value cs-stat__value--dark">285</span>
              <span class="cs-stat__label">Avg. Sessions / Week</span>
              <span class="cs-stat__sub">all librarians</span>
            </div>

            <!-- Highest used feature -->
            <div class="cs-stat cs-stat--border">
              <div class="cs-stat__feature-badge cs-stat__feature-badge--high">
                <span class="material-icons cs-stat__feature-icon">star</span>
                <span class="cs-stat__feature-text">Activity Circular</span>
              </div>
              <span class="cs-stat__label">Highest Used Feature</span>
              <span class="cs-stat__sub">most sessions this week</span>
            </div>

            <!-- Least used feature -->
            <div class="cs-stat">
              <div class="cs-stat__feature-badge cs-stat__feature-badge--low">
                <span class="material-icons cs-stat__feature-icon">trending_down</span>
                <span class="cs-stat__feature-text">Share Your Story</span>
              </div>
              <span class="cs-stat__label">Least Used Feature</span>
              <span class="cs-stat__sub">fewest sessions this week</span>
            </div>

          </div>
        </div>

        <!-- Chat Sessions Over Time -->
        <ChatSessionsOverTime />
        <!-- Feature-wise Usage -->
        <FeatureWiseUsage />
        <!-- Librarian Distribution -->
        <LibrarianDistribution />

        <!-- Library Supervisors Table -->
        <div class="cs-table-card">
          <div class="cs-table-card__header">
            <div class="cs-table-card__titles">
              <span class="cs-table-card__title">Library Supervisors</span>
              <span class="cs-table-card__sub">{{ supervisors.length }} librarians in pilot cohort</span>
            </div>
          </div>

          <div class="cs-table-scroll">
            <table class="cs-table">
              <thead>
                <tr class="cs-table__head-row">
                  <th class="cs-table__th cs-table__th--name">Name</th>
                  <th class="cs-table__th cs-table__th--gp">Gram Panchayat</th>
                  <th class="cs-table__th cs-table__th--narrow">Total Duration<br>This Week</th>
                  <th class="cs-table__th cs-table__th--narrow">No. of Sessions<br>(This Week)</th>
                  <th class="cs-table__th cs-table__th--narrow">No. of Sessions<br>/ Week</th>
                  <th class="cs-table__th cs-table__th--narrow">Avg. Session<br>Duration</th>
                  <th class="cs-table__th cs-table__th--narrow">No. of Features<br>Used (This Month)</th>
                  <th class="cs-table__th cs-table__th--action">More Details</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="sup in supervisors" :key="sup.name" class="cs-table__row">
                  <td class="cs-table__td cs-table__td--name">
                    <div class="cs-avatar" :style="{ background: sup.avatarBg }">{{ sup.initials }}</div>
                    <span class="cs-sup-name">{{ sup.name }}</span>
                  </td>
                  <td class="cs-table__td cs-table__td--muted">{{ sup.gramPanchayat }}</td>
                  <td class="cs-table__td cs-table__td--center cs-table__td--bold">{{ sup.totalDuration }}</td>
                  <td class="cs-table__td cs-table__td--center">{{ sup.sessionsThisWeek }}</td>
                  <td class="cs-table__td cs-table__td--center">{{ Math.round(sup.medianSessionsPerWeek) }}</td>
                  <td class="cs-table__td cs-table__td--center">{{ sup.avgSessionDuration }}</td>
                  <td class="cs-table__td cs-table__td--center">{{ sup.featuresThisMonth }}</td>
                  <td class="cs-table__td cs-table__td--center" @click.stop>
                    <MoreDetailsLink :to="{ name: 'arivu-librarian', params: { name: sup.name } }" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div class="cs-table-card__footer">
            Showing all {{ supervisors.length }} librarians in pilot cohort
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
.cs-root {
  display: flex; flex-direction: column; height: 100vh; overflow: hidden;
  background: #ece5dd; font-family: 'Noto Sans', sans-serif;
}
.cs-spacer { flex: 1 0 0; min-width: 0; }

/* ── Accessibility Bar ────────────────────────────────────────────── */
.cs-access-bar {
  background: #075e54; display: flex; align-items: center;
  justify-content: space-between; padding: 0 24px; height: 41px; flex-shrink: 0;
}
.cs-access-bar__left  { display: flex; align-items: center; gap: 12px; }
.cs-access-bar__flag  { font-size: 18px; }
.cs-access-bar__gov   { display: flex; align-items: center; gap: 4px; }
.cs-access-bar__gov-link { color: white; font-size: 14px; font-weight: 500; text-decoration: none; }
.cs-access-bar__gov-link:hover { text-decoration: underline; }
.cs-access-bar__ext-icon { font-size: 12px; line-height: 1; color: white; opacity: 0.7; }
.cs-access-bar__right { display: flex; align-items: center; gap: 24px; }
.cs-access-bar__skip  { color: white; font-size: 14px; font-weight: 500; }
.cs-access-bar__sep   { width: 1px; height: 20px; background: rgba(255,255,255,0.3); }
.cs-access-bar__font-size { display: flex; align-items: center; gap: 8px; color: white; }
.cs-access-bar__font-sm { font-size: 12px; opacity: 0.6; }
.cs-access-bar__font-md { font-size: 14px; }
.cs-access-bar__font-lg { font-size: 16px; }
.cs-access-bar__theme { font-size: 16px; color: white; cursor: pointer; }
.cs-access-bar__more  { display: flex; align-items: center; gap: 8px; color: white; cursor: pointer; }
.cs-access-bar__more-text { font-size: 14px; font-weight: 500; }

/* ── App Header ───────────────────────────────────────────────────── */
.cs-header {
  background: white; border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center; gap: 48px; padding: 12px 24px; flex-shrink: 0;
}
.cs-header__logo      { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
.cs-header__logo-icon {
  background: #25d366; width: 32px; height: 32px; border-radius: 8px;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700;
}
.cs-header__logo-text  { display: flex; flex-direction: column; gap: 1px; }
.cs-header__logo-title { color: #212121; font-size: 15px; font-weight: 600; }
.cs-header__logo-sub   { color: #757575; font-size: 14px; }
.cs-header__nav        { display: flex; align-items: center; gap: 28px; }
.cs-header__nav-link   { color: #757575; font-size: 14px; font-weight: 500; cursor: pointer; }
.cs-header__nav-link:hover { color: #212121; }
.cs-header__admin      { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
.cs-header__admin-label { color: #757575; font-size: 14px; white-space: pre; }
.cs-header__avatar {
  background: #075e54; width: 32px; height: 32px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 14px; font-weight: 700;
}

/* ── Body ─────────────────────────────────────────────────────────── */
.cs-body { display: flex; flex: 1 1 0; min-height: 0; overflow: hidden; }

/* ── Sidebar ──────────────────────────────────────────────────────── */
.cs-sidebar {
  background: white; border-right: 1px solid #e5e7eb; width: 240px;
  flex-shrink: 0; display: flex; flex-direction: column; gap: 2px;
  padding: 0 12px 16px; overflow-y: auto; height: 100%; transition: width 0.2s ease;
}
.cs-sidebar--collapsed { width: 56px; padding: 0 6px 16px; }
.cs-sidebar__header {
  display: flex; align-items: center; justify-content: space-between;
  padding: 10px 4px; border-bottom: 1px solid #e5e7eb; margin-bottom: 4px; flex-shrink: 0;
}
.cs-sidebar__header-title { color: #212121; font-size: 14px; font-weight: 500; }
.cs-sidebar__toggle { border: none; background: transparent; cursor: pointer; color: #757575; font-size: 18px; }
.cs-sidebar__toggle:hover { color: #212121; }
.cs-sidebar__item { display: flex; align-items: center; gap: 10px; padding: 10px 12px; border-radius: 8px; cursor: pointer; }
.cs-sidebar__item--border { border-bottom: 1px solid #c6c6c6; }
.cs-sidebar__item--border:hover:not(.cs-sidebar__item--active) { background: #f9fafb; }
.cs-sidebar__item--active { background: #075e54; }
.cs-sidebar__ov-icon { font-size: 18px; line-height: 1; flex-shrink: 0; color: black; }
.cs-sidebar__emoji   { font-size: 16px; width: 21px; text-align: center; flex-shrink: 0; }
.cs-sidebar__label   { color: #757575; font-size: 14px; flex: 1; }
.cs-sidebar__label--dark  { color: #212121; font-weight: 500; }
.cs-sidebar__label--white { color: white; font-weight: 600; }
.cs-sidebar__dot     { width: 6px; height: 6px; background: #b7131a; border-radius: 3px; }

/* ── Main ─────────────────────────────────────────────────────────── */
.cs-main {
  flex: 1 1 0; min-width: 0; background: #ece5dd; padding: 20px;
  display: flex; flex-direction: column; gap: 16px; overflow-y: auto;
}

/* ── Title block ──────────────────────────────────────────────────── */
.cs-title-block { display: flex; flex-direction: column; flex-shrink: 0; }

.cs-title-row {
  background: white; border-bottom: 1px solid #e5e7eb;
  border-radius: 8px 8px 0 0;
  display: flex; align-items: flex-end; gap: 10px; padding: 16px 20px 12px;
}
.cs-title-row__left    { display: flex; flex-direction: column; gap: 8px; }
.cs-title-row__heading { color: #212121; font-size: 22px; font-weight: 700; }

.cs-breadcrumb        { display: flex; align-items: center; gap: 6px; }
.cs-breadcrumb__link  { color: #075e54; font-size: 14px; font-weight: 500; text-decoration: none; }
.cs-breadcrumb__link:hover { text-decoration: underline; }
.cs-breadcrumb__sep   { color: #9ca3af; font-size: 14px; }
.cs-breadcrumb__current { color: #212121; font-size: 14px; font-weight: 600; }

/* Week picker chip */
.cs-week-chip {
  position: relative;
  display: flex; align-items: center; gap: 6px;
  border: 1px solid #c6c6c6; border-radius: 8px; padding: 6px 10px 6px 10px;
  cursor: pointer; flex-shrink: 0; user-select: none;
}
.cs-week-chip:hover { background: #f9fafb; }
.cs-week-chip__icon-left  { font-size: 16px; line-height: 1; color: #757575; }
.cs-week-chip__label { color: #212121; font-size: 14px; font-weight: 500; }
.cs-week-chip__icon-right { font-size: 18px; line-height: 1; color: #212121; }
.cs-week-chip__dropdown {
  position: absolute; top: calc(100% + 4px); right: 0; z-index: 100;
  background: white; border: 1px solid #e5e7eb; border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1); min-width: 160px; overflow: hidden;
}
.cs-week-chip__option {
  padding: 10px 14px; font-size: 14px; color: #212121; cursor: pointer;
}
.cs-week-chip__option:hover { background: #f9fafb; }
.cs-week-chip__option--active { color: #075e54; font-weight: 600; background: #e8f5f2; }

/* Stats bar */
.cs-stats-bar {
  background: white; border-radius: 0 0 8px 8px; display: flex;
  box-shadow: 0 1px 3px 0 rgba(0,0,0,0.06);
}
.cs-stat {
  flex: 1 0 0; min-width: 0;
  display: flex; flex-direction: column; align-items: center; gap: 2px;
  padding: 14px 12px;
}
.cs-stat--border { border-right: 1px solid #e5e7eb; }
.cs-stat__value         { font-size: 20px; font-weight: 700; line-height: 1; text-align: center; }
.cs-stat__value--dark   { color: #212121; }
.cs-stat__value--teal   { color: #075e54; }
.cs-stat__label { color: #757575; font-size: 14px; font-weight: 500; text-align: center; margin-top: 2px; }
.cs-stat__sub   { color: #9ca3af; font-size: 14px; text-align: center; }

/* Feature badges inside stats */
.cs-stat__feature-badge {
  display: flex; align-items: center; gap: 5px;
  border-radius: 6px; padding: 4px 10px; font-size: 14px; font-weight: 600;
}
.cs-stat__feature-badge--high {
  background: #e8f5f2; color: #075e54;
}
.cs-stat__feature-badge--low {
  background: #fef2f2; color: #b7131a;
}
.cs-stat__feature-icon { font-size: 14px; line-height: 1; }
.cs-stat__feature-text { white-space: nowrap; }

/* ── Library Supervisors table card ──────────────────────────────── */
.cs-table-card {
  background: white; border-radius: 10px;
  box-shadow: 0 2px 6px 0 rgba(0,0,0,0.07);
  display: flex; flex-direction: column; flex-shrink: 0; overflow: hidden;
}
.cs-table-card__header {
  border-bottom: 1px solid #e5e7eb;
  display: flex; align-items: center; padding: 12px 16px; gap: 12px;
}
.cs-table-card__titles { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.cs-table-card__title  { color: #212121; font-size: 14px; font-weight: 700; }
.cs-table-card__sub    { color: #757575; font-size: 14px; }

.cs-table-scroll { overflow-x: auto; }
.cs-table {
  width: 100%; min-width: 900px; border-collapse: collapse;
  font-size: 14px; table-layout: fixed;
}
.cs-table__head-row { background: #f9fafb; }
.cs-table__th {
  color: #757575; font-size: 14px; font-weight: 600; text-align: center;
  padding: 8px 8px; border-bottom: 1px solid #e5e7eb; white-space: normal;
  line-height: 1.3; vertical-align: bottom;
}
.cs-table__th--name   { width: 160px; text-align: left; }
.cs-table__th--gp     { width: 140px; text-align: left; }
.cs-table__th--narrow { width: 96px; }
.cs-table__th--action { width: 100px; }

.cs-table__row { border-bottom: 1px solid #e5e7eb; transition: background 0.1s; }
.cs-table__row:hover { background: #f9fafb; }

.cs-table__td         { padding: 10px 12px; color: #212121; vertical-align: middle; }
.cs-table__td--name   { display: flex; align-items: center; gap: 8px; }
.cs-table__td--muted  { color: #757575; font-size: 14px; }
.cs-table__td--center { text-align: center; }
.cs-table__td--bold   { font-weight: 700; }

.cs-avatar {
  width: 30px; height: 30px; border-radius: 50%; flex-shrink: 0;
  display: flex; align-items: center; justify-content: center;
  color: white; font-size: 12px; font-weight: 700;
}
.cs-sup-name { font-weight: 500; color: #212121; }

.cs-table-card__footer {
  padding: 10px 16px; color: #757575; font-size: 14px;
  border-top: 1px solid #e5e7eb; flex-shrink: 0;
}
</style>
