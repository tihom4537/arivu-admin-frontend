<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'

export interface DistrictStat {
  total: number
  active: number
  inactive: number
  growth?: number
}

interface GeoFeature {
  properties: { district: string }
  geometry: {
    type: 'MultiPolygon' | 'Polygon'
    coordinates: number[][][][]
  }
}

const props = withDefaults(defineProps<{
  data?: Record<string, DistrictStat>
  strokeColor?: string
}>(), {
  data: () => ({}),
  strokeColor: 'rgba(255,255,255,0.22)',
})

const router = useRouter()
const containerRef = ref<HTMLDivElement>()
const features = ref<GeoFeature[]>([])
const loading = ref(true)
const hoveredDistrict = ref<string | null>(null)
const mousePos = ref({ x: 0, y: 0 })

const MIN_LNG = 74.051
const MAX_LNG = 78.5883
const MIN_LAT = 11.5824
const MAX_LAT = 18.4767
const VW = 600
const VH = 900

function project(lng: number, lat: number): [number, number] {
  const x = ((lng - MIN_LNG) / (MAX_LNG - MIN_LNG)) * VW
  const y = (1 - (lat - MIN_LAT) / (MAX_LAT - MIN_LAT)) * VH
  return [x, y]
}

function makePathD(feature: GeoFeature): string {
  const polys =
    feature.geometry.type === 'MultiPolygon'
      ? feature.geometry.coordinates
      : [feature.geometry.coordinates]

  return polys
    .flatMap((poly) =>
      poly.map((ring) => {
        const pts = (ring as [number, number][]).map(([lng, lat]) => {
          const [x, y] = project(lng, lat)
          return `${x.toFixed(1)},${y.toFixed(1)}`
        })
        return `M ${pts.join(' L ')} Z`
      }),
    )
    .join(' ')
}

function seededStat(name: string): DistrictStat {
  let h = 5381
  for (const c of name) h = (((h << 5) + h) ^ c.charCodeAt(0)) >>> 0
  const total = (h % 200) + 100
  const pct = ((h >> 8) % 60) + 20
  const active = Math.round(total * pct / 100)
  const growth = ((h >> 16) % 25) - 5
  return { total, active, inactive: total - active, growth }
}

const allData = computed<Record<string, DistrictStat>>(() => {
  const result: Record<string, DistrictStat> = {}
  for (const f of features.value) {
    const name = f.properties.district
    result[name] = props.data[name] ?? seededStat(name)
  }
  return result
})

type HealthStatus = 'healthy' | 'moderate' | 'low'

function getHealthStatus(name: string): HealthStatus {
  const d = allData.value[name]
  if (!d || d.total === 0) return 'low'
  const pct = (d.active / d.total) * 100
  if (pct >= 60) return 'healthy'
  if (pct >= 30) return 'moderate'
  return 'low'
}

const HEALTH_COLOR: Record<HealthStatus, string> = {
  healthy:  '#16A34A',
  moderate: '#F59E0B',
  low:      '#B7131A',
}
const HEALTH_BG: Record<HealthStatus, string> = {
  healthy:  '#f0fdf4',
  moderate: '#fff8e1',
  low:      '#fff1f2',
}
const HEALTH_LABEL: Record<HealthStatus, string> = {
  healthy:  'Healthy',
  moderate: 'Moderate',
  low:      'Low',
}

const districtPaths = computed(() =>
  features.value.map((f) => ({
    name: f.properties.district,
    d: makePathD(f),
    fill: HEALTH_COLOR[getHealthStatus(f.properties.district)],
  })),
)

onMounted(async () => {
  const res = await fetch('/karnataka-districts.json')
  const gj = await res.json()
  features.value = gj.features
  loading.value = false
})

function onContainerMouseMove(e: MouseEvent) {
  if (!containerRef.value) return
  const rect = containerRef.value.getBoundingClientRect()
  const rawX = e.clientX - rect.left
  const rawY = e.clientY - rect.top
  mousePos.value = {
    x: rawX > rect.width * 0.6 ? rawX - 210 : rawX + 14,
    y: rawY < 100 ? rawY + 14 : rawY - 130,
  }
}

function onDistrictClick(name: string) {
  router.push({ name: 'arivu-district', params: { name } })
}

const hoveredStat = computed(() =>
  hoveredDistrict.value ? allData.value[hoveredDistrict.value] ?? null : null,
)
const hoveredHealth = computed<HealthStatus>(() =>
  hoveredDistrict.value ? getHealthStatus(hoveredDistrict.value) : 'low',
)
</script>

<template>
  <div
    ref="containerRef"
    class="relative w-full h-full"
    @mousemove="onContainerMouseMove"
  >
    <!-- Loading -->
    <div v-if="loading" class="flex items-center justify-center h-full text-gray-400 text-sm">
      Loading map…
    </div>

    <template v-else>
      <!-- Instruction text -->
      <p class="map-instruction">Click on any district to see more Details</p>

      <!-- SVG choropleth -->
      <svg
        :viewBox="`0 0 ${VW} ${VH}`"
        class="w-full h-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <path
          v-for="dp in districtPaths"
          :key="dp.name"
          :d="dp.d"
          :fill="dp.fill"
          :fill-opacity="hoveredDistrict === dp.name ? 1 : 0.45"
          :stroke="props.strokeColor"
          stroke-width="2"
          stroke-linejoin="round"
          class="cursor-pointer"
          style="transition: fill-opacity 150ms ease"
          @mouseenter="hoveredDistrict = dp.name"
          @mouseleave="hoveredDistrict = null"
          @click="onDistrictClick(dp.name)"
        />
      </svg>

      <!-- Zoom controls -->
      <div class="map-controls">
        <button class="map-ctrl-btn" title="Expand">
          <svg viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round">
            <path d="M2 7V2h5M16 7V2h-5M2 11v5h5M16 11v5h-5"/>
          </svg>
        </button>
        <div class="map-ctrl-zoom">
          <button class="map-ctrl-btn map-ctrl-btn--zoom" title="Zoom in">+</button>
          <button class="map-ctrl-btn map-ctrl-btn--zoom" title="Zoom out">−</button>
        </div>
      </div>

      <!-- Popover tooltip -->
      <Transition name="tt">
        <div
          v-if="hoveredDistrict && hoveredStat"
          class="map-popover"
          :style="{ left: `${mousePos.x}px`, top: `${mousePos.y}px` }"
        >
          <!-- Header row: name + health badge -->
          <div class="map-popover__header">
            <span class="map-popover__name">{{ hoveredDistrict }}</span>
            <div
              class="map-popover__badge"
              :style="{ background: HEALTH_BG[hoveredHealth], color: HEALTH_COLOR[hoveredHealth] }"
            >
              <span
                class="map-popover__badge-dot"
                :style="{ background: HEALTH_COLOR[hoveredHealth] }"
              />
              <span class="map-popover__badge-label">{{ HEALTH_LABEL[hoveredHealth] }}</span>
            </div>
          </div>

          <!-- Stats -->
          <div class="map-popover__stats">
            <p class="map-popover__total">Total Librarians: {{ hoveredStat.total }}</p>
            <p class="map-popover__breakdown">
              <span class="map-popover__active">Active: {{ hoveredStat.active }}</span>
              <span class="map-popover__sep"> • </span>
              <span class="map-popover__inactive">Inactive: {{ hoveredStat.inactive }}</span>
            </p>
          </div>

          <!-- Growth trend -->
          <div v-if="hoveredStat.growth !== undefined" class="map-popover__trend">
            <span class="map-popover__trend-arrow">↑</span>
            <span class="map-popover__trend-text">{{ Math.abs(hoveredStat.growth) }}% growth from last month</span>
          </div>

        </div>
      </Transition>
    </template>
  </div>
</template>

<style scoped>
.map-instruction {
  position: absolute;
  left: 14px;
  top: 16px;
  font-size: 14px;
  color: #212121;
  font-family: 'Noto Sans', sans-serif;
  pointer-events: none;
  z-index: 2;
  white-space: nowrap;
}

/* ── Zoom controls ─────────────────────────────────────── */
.map-controls {
  position: absolute;
  right: 14px;
  top: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  z-index: 2;
}
.map-ctrl-zoom {
  display: flex;
  flex-direction: column;
}
.map-ctrl-btn {
  width: 21px;
  height: 21px;
  background: white;
  border: 0.3px solid rgba(7, 94, 84, 0.5);
  border-radius: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: rgba(7, 94, 84, 0.7);
  padding: 2px;
  line-height: 1;
}
.map-ctrl-btn svg {
  width: 14px;
  height: 14px;
}
.map-ctrl-btn--zoom {
  font-size: 15px;
  font-weight: 500;
  font-family: 'Noto Sans', sans-serif;
}
.map-ctrl-btn:hover { background: #f0fdf4; }

/* ── Popover ───────────────────────────────────────────── */
.map-popover {
  position: absolute;
  z-index: 20;
  pointer-events: none;
  background: white;
  border-radius: 8px;
  box-shadow: 0px 4px 12px 0px rgba(0, 0, 0, 0.15);
  padding: 14px;
  min-width: 190px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-family: 'Noto Sans', sans-serif;
}

.map-popover__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.map-popover__name {
  font-size: 14px;
  font-weight: 600;
  color: #212121;
  white-space: nowrap;
}
.map-popover__badge {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 3px 7px;
  border-radius: 12px;
  flex-shrink: 0;
}
.map-popover__badge-dot {
  width: 6px;
  height: 6px;
  border-radius: 3px;
  flex-shrink: 0;
}
.map-popover__badge-label {
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.map-popover__stats {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
}
.map-popover__total    { color: #212121; }
.map-popover__breakdown { display: flex; align-items: center; }
.map-popover__active   { color: #16a34a; font-weight: 600; }
.map-popover__sep      { color: #757575; font-weight: 600; }
.map-popover__inactive { color: #b7131a; font-weight: 600; }

.map-popover__trend {
  display: flex;
  align-items: center;
  gap: 3px;
  color: #16a34a;
  font-weight: 500;
}
.map-popover__trend-arrow { font-size: 14px; }
.map-popover__trend-text  { font-size: 12px; }


.tt-enter-active, .tt-leave-active { transition: opacity 0.1s ease; }
.tt-enter-from,   .tt-leave-to     { opacity: 0; }
</style>
