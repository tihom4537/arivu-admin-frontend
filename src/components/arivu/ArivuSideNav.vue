<script setup lang="ts">
import { useRoute } from 'vue-router'

const route = useRoute()

const navItems = [
  { name: 'Overview',        path: '/arivu',                 icon: 'dashboard'     },
  { name: 'Librarians',      path: '/arivu/librarians',      icon: 'group'         },
  { name: 'Activities',      path: '/arivu/activities',      icon: 'show_chart'    },
  { name: 'Training',        path: '/arivu/training',        icon: 'school'        },
  { name: 'Activity Ideas',  path: '/arivu/activity-ideas',  icon: 'lightbulb'     },
  { name: 'Stories',         path: '/arivu/stories',         icon: 'bookmark'      },
  { name: 'Digital Support', path: '/arivu/digital-support', icon: 'headset_mic'   },
  { name: 'Circulars',       path: '/arivu/circulars',       icon: 'article'       },
  { name: 'Nudges',          path: '/arivu/nudges',          icon: 'notifications' },
  { name: 'Free Chat',       path: '/arivu/free-chat',       icon: 'chat'          },
]

function isActive(path: string) {
  if (path === '/arivu') return route.path === '/arivu'
  return route.path.startsWith(path)
}
</script>

<template>
  <aside
    class="w-56 shrink-0 bg-[#0a0a0b] border-r border-white/[0.08] flex flex-col"
    role="navigation"
    aria-label="Arivu navigation"
  >
    <nav class="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
      <RouterLink
        v-for="item in navItems"
        :key="item.path"
        :to="item.path"
        :class="[
          'flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[14px] font-medium transition-all duration-200',
          isActive(item.path)
            ? 'bg-white/[0.08] text-white'
            : 'text-white/50 hover:text-white hover:bg-white/[0.04]',
        ]"
        :aria-current="isActive(item.path) ? 'page' : undefined"
      >
        <span class="material-icons shrink-0" style="font-size:18px;line-height:1;" aria-hidden="true">{{ item.icon }}</span>
        {{ item.name }}
      </RouterLink>
    </nav>
  </aside>
</template>
