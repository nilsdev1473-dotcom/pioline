# Pioline Design System

## Creative Vision
**"Native iOS meets Arc browser — zero friction, full clarity."**

Think: the serenity of iOS Health, the personality of Arc, the speed of a great defaults app.
Not a tracking app. A calm advisor that lives in your pocket.

---

## Typography
- **Primary font:** Plus Jakarta Sans (via next/font/google)
- **Weights used:** 400 (body), 500 (label), 600 (subheading), 700 (heading), 800 (hero numbers)
- **Monospace (numbers/data):** inherit, with tabular-nums feature enabled
- **Scale:**
  - hero: 3.5rem / 800 — macro totals, streak number
  - h1: 1.75rem / 700 — screen titles
  - h2: 1.25rem / 600 — card titles
  - label: 0.75rem / 600 / uppercase / tracking-wide — section labels
  - body: 0.9375rem / 400 — general text
  - caption: 0.8125rem / 400 — timestamps, hints

---

## Color Palette (CSS Variables — Light Theme Only)

```css
--background: #F7F7F5;      /* warm off-white */
--surface: #FFFFFF;          /* card white */
--surface-2: #F0F0EE;       /* secondary surface, input bg */
--surface-3: #E8E8E5;       /* tertiary, borders */
--accent: #5B6EF5;           /* Arc-inspired indigo-violet */
--accent-light: #EEF0FE;    /* tint for accent backgrounds */
--accent-dim: #8A97F8;       /* lighter accent for rings */
--success: #22C55E;          /* met target, done session */
--success-light: #DCFCE7;
--warning: #F59E0B;          /* approaching limit */
--warning-light: #FEF3C7;
--danger: #EF4444;           /* over target, missed */
--danger-light: #FEE2E2;
--text-primary: #1A1A2E;     /* near-black navy */
--text-secondary: #52525B;   /* muted */
--text-tertiary: #A1A1AA;    /* placeholders, captions */
--border: #E4E4E7;
--shadow-sm: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
--shadow-md: 0 4px 16px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04);
--shadow-lg: 0 8px 32px rgba(0,0,0,0.10);
--radius-sm: 12px;
--radius-md: 16px;
--radius-lg: 24px;
--radius-xl: 32px;
```

---

## Macro Color Mapping
- Calories → accent (#5B6EF5)
- Protein → #F97316 (orange)
- Carbs → #EAB308 (yellow)
- Fat → #EC4899 (pink)

---

## Spacing
- 8px grid base
- Card padding: 20px
- Page horizontal padding: 16px
- Section gap: 16px
- Item gap: 8–12px

---

## Animations (Framer Motion)
- **Spring default:** `{ type: "spring", stiffness: 380, damping: 30 }`
- **Spring snappy:** `{ type: "spring", stiffness: 500, damping: 35 }`
- **Ease in:** `{ type: "tween", duration: 0.18, ease: "easeIn" }`
- **Page transition:** fade + y: 12 → 0, duration 0.22s
- **Stagger children:** delay 0.06s between items
- **Number change:** scale 1 → 1.04 → 1 on value change
- **Card hover:** y: -2, shadow increase
- **Button tap:** scale: 0.96
- **ProgressRing:** animate strokeDashoffset on mount (1.2s spring)

---

## Component Language

### Cards
- bg: var(--surface), rounded-[var(--radius-lg)], shadow-sm
- Hover: subtle y lift + shadow increase
- Active state: slight bg tint with accent

### Bottom Navigation
- 4 tabs: Today (Home icon), Gym (Dumbbell), Food (Apple), Prep (ChefHat)
- Active tab: accent color icon + label + animated underline pill
- Height: 64px + safe-area-inset-bottom

### Progress Rings
- SVG, strokeLinecap: round
- Animated on mount and value change
- Over-target: stroke changes to --danger

### Buttons
- Primary: bg accent, white text, rounded-full, h-11, font-600
- Secondary: bg surface-2, text-primary, rounded-full
- Ghost: transparent, accent text
- All: tap scale 0.96 spring

### Today Screen Layout
```
[Date header + greeting]
[Macro summary — 4 rings or horizontal bars]
[Workout card — today's session]
[AI recommendation card]
[Recent meals — last 2-3 entries]
[FAB — + Log Food]
```

---

## Anti-Patterns (NEVER)
- No Inter, Roboto, or system-ui as primary
- No pure black (#000) or pure white (#FFF)
- No hardcoded colors — always CSS variables
- No loading states without skeletons
- No chart-heavy dashboards — progress rings + simple bars only
- No guilt language ("You failed", "You only ate X")
- No medical advice anywhere in copy
