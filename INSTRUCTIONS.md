# Arivu Admin Frontend — Developer Guide

## Setup

```bash
git clone https://github.com/tihom4537/arivu-admin-frontend.git
cd arivu-admin-frontend
npm install
```

Create a `.env.local` file in the project root:

```
VITE_API_URL=https://happyhome24x7.site/api
VITE_WS_URL=wss://happyhome24x7.site/ws
VITE_DEV_BYPASS_AUTH=true
```

Then start the dev server:

```bash
npm run dev
```

Open `http://localhost:3000` — you will land directly on the app, no login needed.

> `VITE_DEV_BYPASS_AUTH=true` skips authentication entirely and gives you a mock super-admin session. This only works locally — it has no effect in production.

---

## Your work lives here

```
src/views/arivu/
├── OverviewView.vue       ← Dashboard (KPI cards, charts)
├── LibrariansView.vue     ← Librarian list & management
├── ActivitiesView.vue     ← Activity reports feed
├── TrainingView.vue       ← Training module tracking
├── ActivityIdeasView.vue  ← AI-generated activity ideas
├── StoriesView.vue        ← Success stories
├── DigitalSupportView.vue ← Digital support requests
├── CircularsView.vue      ← Government circulars
├── NudgesView.vue         ← Send WhatsApp nudges
└── FreeChatView.vue       ← Open conversations
```

Each file already has placeholder content and a comment describing what the page does and which API it calls. Replace the placeholder with real UI.

---

## Tech Stack

| Tool | Purpose |
|---|---|
| Vue 3 `<script setup>` | Component logic |
| TypeScript | Types |
| Tailwind CSS | Styling |
| Reka UI (`src/components/ui/`) | UI primitives |
| Lucide Vue Next | Icons |
| Pinia | State (if needed) |
| Axios (via `src/services/api.ts`) | API calls |

---

## Writing a page

Every page follows this pattern:

```vue
<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { api } from '@/services/api'

const data = ref([])

onMounted(async () => {
  const res = await api.get('/arivu/librarians')
  data.value = res.data.data
})
</script>

<template>
  <div class="p-6">
    <!-- your UI here -->
  </div>
</template>
```

---

## UI Components

Pre-built components are in `src/components/ui/`. Import them like:

```vue
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
```

Browse `src/components/ui/` to see everything available.

---

## Icons

Use icons from `lucide-vue-next`:

```vue
import { Users, BookOpen, Bell } from 'lucide-vue-next'
```

Browse available icons at [lucide.dev](https://lucide.dev).

---

## Design Reference

Figma: _(ask Mohit for the link)_

---

## Raising a PR

When a page is ready:

1. Commit your changes
2. Push to a new branch: `git push origin your-name/page-name`
3. Open a Pull Request on GitHub targeting `main`
4. Mohit will review, wire the real API, and merge

---

## Questions?

Ask Mohit.
