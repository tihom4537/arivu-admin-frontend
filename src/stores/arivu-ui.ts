import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useArivuUiStore = defineStore('arivu-ui', () => {
  const isSidebarCollapsed = ref(false)

  function toggleSidebar() {
    isSidebarCollapsed.value = !isSidebarCollapsed.value
  }

  return { isSidebarCollapsed, toggleSidebar }
})
