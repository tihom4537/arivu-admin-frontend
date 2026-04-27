# Arivu Admin — Audit Checklist

Run code audit: `npm run audit`
This file: manual / Claude Code functional checks. Add new screens as built.

---

## Homepage (`ArivuHomeView.vue`)

**Metric cards (3)**
- [ ] Cards: Active Librarians, Activities Submitted, Chat Sessions
- [ ] Each shows: headline number, sub-line (x / total), trend % vs last month ↑↓ using `TrendIndicator`
- [ ] Each has `MoreDetailsLink` → navigates to correct detail screen
- [ ] Active Librarians card click → opens Active Librarians general page

**Quick Actions panel**
- [ ] Circular Access Rate shows current month, %, x/total count, progress bar
- [ ] Needs Attention shows flagged items (inactive librarians, zero-activity districts) as coloured pills
- [ ] Send Nudges link present and navigates correctly

**Progress chart**
- [ ] Uses `ActivityOverTime` or `LineChart` component
- [ ] Shows last 12 months, two lines (or one — confirm with Figma)
- [ ] X-axis: month labels; chart scrolls if overflow

**Nav**
- [ ] Sidebar items: Overview, Monthly Circulars, Submitted Activities, Training Resources, Activity Ideas, Shared Experiences, Digital Support, Librarian Profiles, Nudges
- [ ] Active state on Overview highlighted
- [ ] Monthly Circulars has red dot indicator
- [ ] Top right: role label (State Admin • Karnataka) + avatar

---

## Active Librarians

### Definitions (check these are consistent everywhere)
- Silent: 0–9 msg/week
- Active: 10–50 msg/week
- Power User: >50 msg/week
- Last 1 month = rolling 30 days

---

### General Page (opens from homepage card)

- [ ] Header shows: Active count, % of enrolled, trend ↑↓
- [ ] Three mini-stat blocks: Active (default selected), Silent, Power User
  - [ ] Selected block: elevated/filled/bold, drives headline + sub-line + trend
  - [ ] Unselected blocks: muted, show count as peek, clicking switches headline
- [ ] "View State / District / Taluk details →" redirect link present, navigates to State page
- [ ] Activity Over Time section (see shared spec below)
- [ ] Librarian list table with: Name, GP, Messages this week, Classification badge, Last active, Avg msg/week, Trend % pill
- [ ] Row click → Librarian Profile page

---

### Activity Over Time (shared — present on all detail screens)

- [ ] Section heading: "Activity Over Time"
- [ ] Subheading: Trend % vs last 1 month ↑↓ (message count change)
- [ ] Time selector: This week / Last week / Last 1 month / Last 3 months / Custom range
- [ ] Metric toggle: "Number of Messages" | "User Classification"
  - [ ] User Classification → secondary toggle appears: All / Silent / Active / Power Users
- [ ] ≤1 month → Bar chart; >1 month → Line chart (auto-switches)
- [ ] Bar chart (≤1 month):
  - [ ] This week / Last week: 7 bars, Mon–Sun
  - [ ] Last 1 month: 4–5 bars, one per week
  - [ ] Number of Messages: bar height = total messages
  - [ ] User Classification: stacked bars, 3 segments, legend shown
- [ ] Line chart (>1 month):
  - [ ] Number of Messages: one thick line, one point per week
  - [ ] User Classification: three thin lines (one per classification), legend shown
- [ ] Uses `BarChart` / `LineChart` components (not custom chart code)

---

### State Page (`ActiveLibrariansStateView.vue`)

- [ ] "← View general details" redirect link at top, navigates back to General page

- [ ] Summary bar: Total Enrolled | Active Count + % | Avg Msg/Week | Silent | Active | Power User counts
- [ ] Karnataka choropleth map — districts shaded by % active (darker = higher)
- [ ] District hover tooltip: name, active % + count, avg msg/week, health label 🔴🟡🟢, sparkline (last 30 days)
- [ ] Health classification applied: 🔴 <30% / 🟡 30–60% / 🟢 >60%
- [ ] District click → District page
- [ ] Activity Over Time section present
- [ ] Collapsible left nav:
  - [ ] Classification filter: Power Users / Silent toggle
  - [ ] Top 20 list by message count
  - [ ] Bottom 20 list by message count
  - [ ] Each name clickable → Librarian Profile

---

### District Page (`DistrictView.vue`)

- [ ] "← View general details" redirect link at top, navigates back to General page

- [ ] Header: District name, Total Enrolled, Active %, Avg Msg/Week, Silent/Active/Power User counts
- [ ] Activity Over Time section scoped to district
- [ ] Taluk cards grid — each card shows: name, active % + count, avg msg/week, health label 🔴🟡🟢, sparkline, trend % ↑↓
- [ ] Taluk card click → Taluk page
- [ ] Collapsible left nav (same as state, scoped to district)

---

### Taluk Page (`TalukView.vue`)

- [ ] "← View general details" redirect link at top, navigates back to General page

- [ ] Header: Taluk name, District, Total Enrolled, Active %, Avg Msg/Week
- [ ] Activity Over Time section scoped to taluk
- [ ] Librarian list table: Name | GP | Messages this week | Classification badge | Last active | Avg msg/week | Trend % pill ↑↓
- [ ] Row click → Librarian Profile
- [ ] No collapsible left nav
- [ ] No map, no taluk cards

---

## Navigation flows to verify end-to-end

- [ ] Homepage → Active Librarians card click → General page
- [ ] General page → "View State / District / Taluk details →" → State page
- [ ] State page → "← View general details" → General page
- [ ] State page → click district on map → District page
- [ ] District page → "← View general details" → General page
- [ ] District page → click taluk card → Taluk page
- [ ] Taluk page → "← View general details" → General page
- [ ] Taluk page → click librarian row → Librarian Profile
- [ ] State/District collapsible nav → click librarian name → Librarian Profile
- [ ] Back navigation works at every level