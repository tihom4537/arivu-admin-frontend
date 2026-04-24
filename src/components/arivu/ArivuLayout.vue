<script setup lang="ts">
import ArivuTopNav from './ArivuTopNav.vue'
import ArivuSideNav from './ArivuSideNav.vue'
import ArivuFooter from './ArivuFooter.vue'
</script>

<template>
  <div class="flex flex-col h-screen bg-[#0a0a0b] light:bg-gray-50">
    <ArivuTopNav />

    <div class="flex flex-1 overflow-hidden">
      <ArivuSideNav />

      <main class="flex-1 overflow-auto flex flex-col" role="main">
        <RouterView />
      </main>
    </div>

    <ArivuFooter />
  </div>
</template>
