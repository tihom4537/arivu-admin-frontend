## Figma
File key: `bQAqHwc6vJ2VdHc3qpUcLn` | Page 1 | Components section: node `17:626`

**UX4G Design System library key:**
`lk-85e19dfd3e0309baa1b1714dc172d6e7016357f32b1a5607317b1966bc2a6decf37bb8093eb820121b58211fbb82433dc7733e50511e4d5dcdc3f172d642e653`

Use `importComponentByKeyAsync` / `importComponentSetByKeyAsync` to pull from this library.
Always search UX4G before building custom components.

### Local Components (node 17:626)
| Node(s) | Component |
|---|---|
| `17:9173, 17:9217, 17:9393, 17:9631` | Charts (4 instances) |
| `18:25609` | Cards (Vertical/Horizontal × Outlined/Elevated) |
| `18:24591` | Date Picker |
| `18:25301` | Chips |
| `18:17741` | Navbar |
| `18:25743` | Accordion |
| `18:17877` | Footer |
| `192:5863` | TrendIndicator |
| `192:5866` | MoreDetailsLink |

## Arivu Admin — Screen Placement Rule

**All Arivu admin features flow from `ArivuHomeView.vue`.** This is the single entry point at `/arivu`.

- Metric card "view more details" drill-downs (e.g. `ActiveLibrariansStateView.vue`) are standalone views in `src/views/arivu/` registered as top-level router routes — never nested inside `ArivuLayout`.
- Navigation to any Arivu detail screen must originate from `ArivuHomeView.vue` (via metric card links or sidebar).
- Never build a new Arivu screen outside `src/views/arivu/`, and never register an Arivu route as a child of `ArivuLayout` (dark, `bg-[#0a0a0b]`) or `AppLayout`. Arivu routes are always top-level standalone routes with their own light layout built inside the view.

## Vue Components
All Arivu components in `src/components/arivu/`

| Component | Path |
|---|---|
| `ArivuLayout` | `src/components/arivu/ArivuLayout.vue` |
| `ArivuTopNav` | `src/components/arivu/ArivuTopNav.vue` |
| `ArivuSideNav` | `src/components/arivu/ArivuSideNav.vue` |
| `ArivuFooter` | `src/components/arivu/ArivuFooter.vue` |
| `TrendIndicator` | `src/components/arivu/TrendIndicator.vue` |
| `MoreDetailsLink` | `src/components/arivu/MoreDetailsLink.vue` |
| `MetricCard` | `src/components/arivu/MetricCard.vue` |
| `ActivityOverTime` | `src/components/arivu/ActivityOverTime.vue` |
| `PageHeader` | `src/components/shared/PageHeader.vue` |

- Wrap all Arivu views in `ArivuLayout` (provides top nav, side nav, footer)
- Always check `src/components/arivu/` before building new components
- Use `TrendIndicator` for any % change stat; `MoreDetailsLink` for drill-down links

## Chart Components
Reusable chart primitives in `src/components/charts/`

| Component | Path | Props |
|---|---|---|
| `BarChart` | `src/components/charts/BarChart.vue` | `labels`, `datasets`, `height?`, `stacked?`, `options?` |
| `LineChart` | `src/components/charts/LineChart.vue` | `labels`, `datasets`, `height?`, `options?` |

- `datasets` uses standard Chart.js `ChartDataset` types — caller owns colors, borderRadius, etc.
- `BarChart` always enforces `barThickness: 24` on every dataset
- Both components scroll horizontally when data overflows the frame
- Colors/fonts come from the caller (dataset props) — never hardcode in these components

## Colors

### Core palette
| Role | Hex | Usage |
|---|---|---|
| Primary | `#075E54` | Nav, headers, primary buttons |
| Accent | `#34B7F1` | Links, active states, highlights |
| Background | `#ECE5DD` | Page + card backgrounds |
| Secondary Light | `#DCF8C6` | Tags, subtle highlights |
| WA Green | `#25D366` | Badges, indicators only |

### Semantic grays
| Role | Hex | Usage |
|---|---|---|
| Near-black | `#212121` | Primary text |
| Gray 600 | `#757575` | Secondary text, labels |
| Gray 400 | `#9CA3AF` | Placeholder, separator dots |
| Gray 200 | `#E5E7EB` | Borders, dividers |
| Gray 300 | `#C6C6C6` | Stronger borders, filter chips |
| Gray 50 | `#F9FAFB` | Table headers, hover backgrounds |
| Gray 100 | `#F3F4F6` | Toggle backgrounds, chip fills |
| Near-white | `#fafbfc` | Calendar/table subtle surface |
| Dark shell | `#0a0a0b` | ArivuLayout dark sidebar background |

### Status colors
| Role | Hex | Usage |
|---|---|---|
| Status Red | `#B7131A` | Error, silent/inactive indicators |
| Status Green | `#16A34A` | Success, healthy/active indicators |
| Status Amber | `#F59E0B` | Warning, moderate indicators |
| Dark Amber | `#B77224` | Active classification badge text (on amber-tint bg) |

### Status tint companions
Light tint backgrounds (50-level) and borders (200-level) derived from status colors are approved — e.g. `#f0fdf4` / `#bbf7d0` (green), `#fffbeb` / `#fde68a` (amber), `#fef2f2` / `#fecaca` (red). Teal tints `#e8f5f2`, `#d4e7cf`, `#f0faf8` are also approved for icon backgrounds and selected states. Amber tint `#f9e9cc` approved for active badge backgrounds.

rgba() opacity variants of any approved color are always allowed.

## Typography
- Font: **Noto Sans** (all custom UI); Roboto (UX4G components — never override)
- Min size: **14px** general UI; **10px** chart annotations only

## Layout
- Frame: **1440px** wide
- Padding: 24px page / 24px section gap / 16px card internal
- Text containers: always **Hug contents** height — never clip text

## Icons

Use **Material Icons** (`<span class="material-icons">icon_name</span>`) for all icons across the admin dashboard. The font is loaded via CDN in `index.html`.

**Never use** lucide-vue-next, heroicons, or custom inline SVGs for icons.

**Exception:** The WhatsApp emoji items (📅 📸 📖 💡 📝 🖥️ 📊 ➡️) in the standalone Arivu view sidebars (ArivuHomeView, ActiveLibrariansStateView, DistrictView, TalukView) are intentional and must not be replaced.

Common icon mappings:
| Purpose | Material Icon name |
|---|---|
| Dashboard/Overview | `dashboard` or `grid_view` |
| Users/Librarians | `group` |
| Activities | `show_chart` |
| Training | `school` |
| Ideas | `lightbulb` |
| Stories | `bookmark` |
| Digital Support | `headset_mic` |
| Circulars | `article` |
| Nudges | `notifications` |
| Chat | `chat` |
| Trend up | `arrow_upward` |
| Trend down | `arrow_downward` |
| Navigate forward | `arrow_forward` |
| Navigate back | `arrow_back` |
| Calendar/month picker | `expand_more` |
| External link | `open_in_new` |
| Bell | `notifications` |
| Book | `menu_book` |

## Charts
- Library: **Vue-Chartjs**
- Color order: `#075E54` → `#34B7F1` → `#25D366` → UX4G greys
- Match Figma exactly — no added animations, tooltips, or redesigns