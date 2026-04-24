<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()
</script>

<template>
  <header class="w-full bg-[#075e54] h-14 flex items-center justify-between px-6 shrink-0 z-30">
    <!-- Brand -->
    <div class="flex items-center gap-3">
      <div class="h-8 w-8 rounded-lg bg-white/20 flex items-center justify-center">
        <span class="material-icons text-white" style="font-size:18px;line-height:1;">menu_book</span>
      </div>
      <span class="font-semibold text-white text-sm tracking-wide">Arivu Admin</span>
    </div>

    <!-- Right: actions + back link -->
    <div class="flex items-center gap-4">
      <button
        type="button"
        class="relative text-white/70 hover:text-white transition-colors"
        aria-label="Notifications"
      >
        <span class="material-icons" style="font-size:20px;line-height:1;">notifications</span>
      </button>

      <div class="h-4 w-px bg-white/20" />

      <div class="flex items-center gap-2">
        <div class="h-7 w-7 rounded-full bg-white/20 flex items-center justify-center text-white text-sm font-semibold">
          {{ authStore.user?.full_name?.split(' ').map(n => n[0]).join('').slice(0, 2) || 'A' }}
        </div>
        <span class="text-white/80 text-sm hidden sm:block">{{ authStore.user?.full_name }}</span>
      </div>

      <div class="h-4 w-px bg-white/20" />

      <RouterLink
        to="/"
        class="flex items-center gap-1.5 text-white/70 hover:text-white text-sm transition-colors"
      >
        <span class="material-icons" style="font-size:16px;line-height:1;">arrow_back</span>
        <span class="hidden sm:block">Main App</span>
      </RouterLink>
    </div>
  </header>
</template>
