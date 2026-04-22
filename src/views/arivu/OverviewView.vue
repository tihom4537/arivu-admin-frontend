<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { PageHeader } from '@/components/shared'
import { Line } from '@/lib/charts'
import {
  Users,
  BookOpen,
  GraduationCap,
  TrendingUp,
  Bell,
  MessageSquare,
  ArrowUpRight,
  ArrowRight,
  LayoutDashboard,
} from 'lucide-vue-next'

const router = useRouter()

// Geography filters
const selectedState = ref<string>('all')
const selectedDistrict = ref<string>('all')

const states = [
  { value: 'all', label: 'All States' },
  { value: 'MH', label: 'Maharashtra' },
  { value: 'KA', label: 'Karnataka' },
  { value: 'TN', label: 'Tamil Nadu' },
  { value: 'UP', label: 'Uttar Pradesh' },
]

const districtsByState: Record<string, { value: string; label: string }[]> = {
  all: [{ value: 'all', label: 'All Districts' }],
  MH: [
    { value: 'all', label: 'All Districts' },
    { value: 'pune', label: 'Pune' },
    { value: 'mumbai', label: 'Mumbai' },
    { value: 'nashik', label: 'Nashik' },
  ],
  KA: [
    { value: 'all', label: 'All Districts' },
    { value: 'bangalore', label: 'Bangalore' },
    { value: 'mysore', label: 'Mysore' },
  ],
  TN: [
    { value: 'all', label: 'All Districts' },
    { value: 'chennai', label: 'Chennai' },
    { value: 'coimbatore', label: 'Coimbatore' },
  ],
  UP: [
    { value: 'all', label: 'All Districts' },
    { value: 'lucknow', label: 'Lucknow' },
    { value: 'agra', label: 'Agra' },
  ],
}

const availableDistricts = computed(() => districtsByState[selectedState.value] ?? [{ value: 'all', label: 'All Districts' }])

function onStateChange() {
  selectedDistrict.value = 'all'
}

// Mock KPI data
const kpis = [
  {
    label: 'Active Librarians',
    value: 248,
    delta: '+12 this month',
    deltaPositive: true,
    icon: Users,
    iconBg: 'bg-emerald-500/20',
    iconColor: 'text-emerald-400',
  },
  {
    label: 'Activities Completed',
    value: 1_340,
    delta: '+184 vs last month',
    deltaPositive: true,
    icon: BookOpen,
    iconBg: 'bg-blue-500/20',
    iconColor: 'text-blue-400',
  },
  {
    label: 'Training Modules',
    value: 62,
    delta: '8 in progress',
    deltaPositive: null,
    icon: GraduationCap,
    iconBg: 'bg-purple-500/20',
    iconColor: 'text-purple-400',
  },
  {
    label: 'Engagement Rate',
    value: '74%',
    delta: '+3% vs last month',
    deltaPositive: true,
    icon: TrendingUp,
    iconBg: 'bg-amber-500/20',
    iconColor: 'text-amber-400',
  },
  {
    label: 'Nudges Sent',
    value: 512,
    delta: 'Last 30 days',
    deltaPositive: null,
    icon: Bell,
    iconBg: 'bg-rose-500/20',
    iconColor: 'text-rose-400',
  },
  {
    label: 'Free Chat Sessions',
    value: 93,
    delta: '+7 this week',
    deltaPositive: true,
    icon: MessageSquare,
    iconBg: 'bg-cyan-500/20',
    iconColor: 'text-cyan-400',
  },
]

// Mock trend chart
const trendLabels = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5', 'Week 6', 'Week 7', 'Week 8']

const trendChartData = computed(() => ({
  labels: trendLabels,
  datasets: [
    {
      label: 'Activities Completed',
      data: [120, 145, 132, 178, 156, 200, 188, 221],
      borderColor: 'rgb(16, 185, 129)',
      backgroundColor: 'rgba(16, 185, 129, 0.08)',
      fill: true,
      tension: 0.4,
    },
    {
      label: 'Active Librarians',
      data: [210, 218, 220, 225, 230, 238, 242, 248],
      borderColor: 'rgb(59, 130, 246)',
      backgroundColor: 'rgba(59, 130, 246, 0.08)',
      fill: true,
      tension: 0.4,
    },
  ],
}))

const trendChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index' as const, intersect: false },
  plugins: {
    legend: {
      position: 'top' as const,
      labels: { color: 'rgba(255,255,255,0.5)', boxWidth: 12 },
    },
  },
  scales: {
    x: {
      ticks: { color: 'rgba(255,255,255,0.4)' },
      grid: { color: 'rgba(255,255,255,0.04)' },
    },
    y: {
      beginAtZero: true,
      ticks: { color: 'rgba(255,255,255,0.4)' },
      grid: { color: 'rgba(255,255,255,0.04)' },
    },
  },
}

// Quick actions
const quickActions = [
  { label: 'View Librarians', description: 'Manage librarian profiles', route: '/arivu/librarians', icon: Users, color: 'text-emerald-400' },
  { label: 'Activities Feed', description: 'Browse activity reports', route: '/arivu/activities', icon: BookOpen, color: 'text-blue-400' },
  { label: 'Training Modules', description: 'Track training progress', route: '/arivu/training', icon: GraduationCap, color: 'text-purple-400' },
  { label: 'Send Nudge', description: 'Push a nudge to librarians', route: '/arivu/nudges', icon: Bell, color: 'text-amber-400' },
  { label: 'Activity Ideas', description: 'Browse curated ideas', route: '/arivu/activity-ideas', icon: TrendingUp, color: 'text-rose-400' },
  { label: 'Free Chat', description: 'Open chat sessions', route: '/arivu/free-chat', icon: MessageSquare, color: 'text-cyan-400' },
]

// Recent activity feed (mock)
const recentActivities = [
  { librarian: 'Priya Nair', district: 'Pune', action: 'Completed Story Time activity', time: '2h ago', status: 'success' as const },
  { librarian: 'Rajan Kumar', district: 'Mysore', action: 'Started Training Module 4', time: '3h ago', status: 'info' as const },
  { librarian: 'Sunita Rao', district: 'Chennai', action: 'Posted circular update', time: '5h ago', status: 'warning' as const },
  { librarian: 'Arjun Singh', district: 'Lucknow', action: 'Submitted digital support request', time: '6h ago', status: 'info' as const },
  { librarian: 'Meena Pillai', district: 'Mumbai', action: 'Completed 3 activities this week', time: '8h ago', status: 'success' as const },
]

const statusVariant: Record<string, 'success' | 'info' | 'warning'> = {
  success: 'success',
  info: 'info',
  warning: 'warning',
}
</script>

<template>
  <div class="flex flex-col h-full">
    <PageHeader
      title="Overview"
      description="Librarian activity summary"
      :icon="LayoutDashboard"
      icon-gradient="bg-gradient-to-br from-emerald-500 to-green-600 shadow-emerald-500/20"
    >
      <template #actions>
        <div class="flex items-center gap-2">
          <!-- State filter -->
          <Select v-model="selectedState" @update:model-value="onStateChange">
            <SelectTrigger class="w-[160px]">
              <SelectValue placeholder="All States" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="s in states" :key="s.value" :value="s.value">
                {{ s.label }}
              </SelectItem>
            </SelectContent>
          </Select>

          <!-- District filter -->
          <Select v-model="selectedDistrict" :disabled="selectedState === 'all'">
            <SelectTrigger class="w-[160px]">
              <SelectValue placeholder="All Districts" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="d in availableDistricts" :key="d.value" :value="d.value">
                {{ d.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </template>
    </PageHeader>

    <ScrollArea class="flex-1">
      <div class="p-6 space-y-6">

        <!-- KPI Cards -->
        <div class="grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          <div
            v-for="kpi in kpis"
            :key="kpi.label"
            class="rounded-xl border border-white/[0.08] bg-white/[0.03] p-5 light:bg-white light:border-gray-200"
          >
            <div class="flex items-start justify-between mb-3">
              <div
                class="h-9 w-9 rounded-lg flex items-center justify-center"
                :class="kpi.iconBg"
              >
                <component :is="kpi.icon" class="h-4 w-4" :class="kpi.iconColor" />
              </div>
              <ArrowUpRight
                v-if="kpi.deltaPositive"
                class="h-4 w-4 text-emerald-400 opacity-60"
              />
            </div>
            <div class="text-2xl font-bold text-white light:text-gray-900 mb-1">
              {{ kpi.value }}
            </div>
            <div class="text-xs font-medium text-white/50 light:text-gray-500 mb-1">{{ kpi.label }}</div>
            <div
              class="text-xs"
              :class="kpi.deltaPositive === true
                ? 'text-emerald-400'
                : kpi.deltaPositive === false
                  ? 'text-red-400'
                  : 'text-white/30 light:text-gray-400'"
            >
              {{ kpi.delta }}
            </div>
          </div>
        </div>

        <!-- Trend Chart + Quick Actions -->
        <div class="grid gap-4 lg:grid-cols-3">
          <!-- Engagement Trend -->
          <Card class="lg:col-span-2">
            <CardHeader>
              <CardTitle>Engagement Trend</CardTitle>
              <CardDescription>Activities completed & active librarians over 8 weeks</CardDescription>
            </CardHeader>
            <CardContent>
              <div class="h-64">
                <Line :data="trendChartData" :options="trendChartOptions" />
              </div>
            </CardContent>
          </Card>

          <!-- Quick Actions -->
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Jump to key sections</CardDescription>
            </CardHeader>
            <CardContent class="p-0">
              <div class="divide-y divide-white/[0.06] light:divide-gray-100">
                <button
                  v-for="action in quickActions"
                  :key="action.label"
                  class="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/[0.04] light:hover:bg-gray-50 transition-colors text-left group"
                  @click="router.push(action.route)"
                >
                  <div class="h-8 w-8 rounded-md bg-white/[0.06] light:bg-gray-100 flex items-center justify-center shrink-0">
                    <component :is="action.icon" class="h-4 w-4" :class="action.color" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="text-sm font-medium text-white light:text-gray-900 truncate">{{ action.label }}</div>
                    <div class="text-xs text-white/40 light:text-gray-500 truncate">{{ action.description }}</div>
                  </div>
                  <ArrowRight class="h-4 w-4 text-white/20 group-hover:text-white/50 transition-colors shrink-0" />
                </button>
              </div>
            </CardContent>
          </Card>
        </div>

        <!-- Recent Activity Feed -->
        <Card>
          <CardHeader class="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest actions across all librarians</CardDescription>
            </div>
            <Button variant="outline" size="sm" @click="router.push('/arivu/activities')">
              View all
              <ArrowRight class="h-4 w-4 ml-1" />
            </Button>
          </CardHeader>
          <CardContent class="p-0">
            <div class="divide-y divide-white/[0.06] light:divide-gray-100">
              <div
                v-for="item in recentActivities"
                :key="item.librarian + item.time"
                class="flex items-center gap-4 px-6 py-3"
              >
                <div class="h-8 w-8 rounded-full bg-white/[0.08] light:bg-gray-100 flex items-center justify-center shrink-0">
                  <span class="text-xs font-semibold text-white/70 light:text-gray-600">
                    {{ item.librarian.split(' ').map(n => n[0]).join('') }}
                  </span>
                </div>
                <div class="flex-1 min-w-0">
                  <span class="text-sm font-medium text-white light:text-gray-900">{{ item.librarian }}</span>
                  <span class="text-xs text-white/40 light:text-gray-500 ml-2">{{ item.district }}</span>
                  <div class="text-xs text-white/50 light:text-gray-600 truncate">{{ item.action }}</div>
                </div>
                <div class="flex items-center gap-2 shrink-0">
                  <Badge :variant="statusVariant[item.status]" class="text-xs">
                    {{ item.status }}
                  </Badge>
                  <span class="text-xs text-white/30 light:text-gray-400">{{ item.time }}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </ScrollArea>
  </div>
</template>
