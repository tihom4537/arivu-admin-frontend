<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

withDefaults(defineProps<{
  to?: RouteLocationRaw
  href?: string
  label?: string
  showArrow?: boolean
}>(), {
  label: 'More Details',
  showArrow: true,
})
</script>

<template>
  <RouterLink v-if="to" :to="to" class="inline-flex items-center gap-1 group">
    <span v-if="showArrow" class="material-icons text-[#075e54] shrink-0" style="font-size:14px;line-height:1;">arrow_forward</span>
    <span class="text-[14px] font-bold text-[#075e54] underline whitespace-nowrap group-hover:text-[#064d45]">
      {{ label }}
    </span>
  </RouterLink>
  <a v-else-if="href" :href="href" class="inline-flex items-center gap-1 group">
    <span v-if="showArrow" class="material-icons text-[#075e54] shrink-0" style="font-size:14px;line-height:1;">arrow_forward</span>
    <span class="text-[14px] font-bold text-[#075e54] underline whitespace-nowrap group-hover:text-[#064d45]">
      {{ label }}
    </span>
  </a>
  <button v-else class="inline-flex items-center gap-1 group" type="button">
    <span v-if="showArrow" class="material-icons text-[#075e54] shrink-0" style="font-size:14px;line-height:1;">arrow_forward</span>
    <span class="text-[14px] font-bold text-[#075e54] underline whitespace-nowrap group-hover:text-[#064d45]">
      {{ label }}
    </span>
  </button>
</template>
