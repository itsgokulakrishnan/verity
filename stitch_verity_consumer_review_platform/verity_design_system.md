---
name: "VERITY — Consumer Trust & Review Platform"
description: "A clean, authoritative, consumer-first design system built around deep forest teal, crisp neutral surfaces, and high-legibility typography for transparent business discovery and verified reviews."
---

## Overview

VERITY is an independent global business review and consumer trust platform. The visual language balances editorial authority with utilitarian clarity: generous whitespace, crisp 1px borders, subtle tonal surface shifts, and purposeful information density. Rather than loud marketing flourishes or decorative gradients, the interface earns trust through structured hierarchy, honest verification indicators, and calm, readable typography.

The design system is built for a light-mode consumer web experience across desktop and mobile viewports, pairing **Manrope** for confident headings with **Inter** for dense review copy and UI controls, and **Red Hat Mono** for tabular metrics, order references, and domain identifiers.

## Colors

The palette is anchored by VERITY's True Cobalt Blue (`#1D4ED8`) and its deeper active counterpart (`#1E3A8A`), paired with crisp slate-obsidian ink (`#0F172A`), cool neutral secondary text (`#64748B`), pure white primary surfaces (`#FFFFFF`), and clean cool-alabaster alternate bands (`#F8FAFC`) separated by hairline borders (`#E2E8F0`). Zero green is used anywhere in the system: star rating tiles use vibrant azure blue (`#2563EB`), verified experience badges use soft ice-blue (`#EFF6FF` / `#1E40AF`), mid-tier ratings use warm amber (`#B45309`), and critical alerts use crimson (`#DC2626`).

- **Brand & Primary Actions:** `forest-teal` (`#1D4ED8`, True Cobalt Blue) for primary CTAs, active navigation indicators, and brand accents; `forest-teal-dark` (`#1E3A8A`) for hover and pressed states.
- **Surfaces & Borders:** `surface` (`#FFFFFF`) for cards and main canvas, `surface-alt` (`#F8FAFC`) for alternating page bands and sidebars, and `border-subtle` (`#E2E8F0`) for 1px structural dividers.
- **Typography Ink:** `ink-main` (`#0F172A`) for headings and body copy, `ink-secondary` (`#64748B`) for metadata, and `ink-muted` (`#475569`) for accessible small-label contrast on light surfaces.
- **Semantic Indicators:** `positive` (`#2563EB` vibrant azure blue) for high-rating star tiles and `positive-container` (`#EFF6FF` / `#1E40AF`) for verified experience badges; `warning` (`#B45309`) for mid-tier/caution states; `error` (`#DC2626`) for critical alerts and low-rating indicators.

```yaml
colors:
  forest-teal: "#1D4ED8"
  forest-teal-dark: "#1E3A8A"
  on-forest-teal: "#FFFFFF"
  forest-teal-tint: "#F0F6FF"
  forest-teal-soft: "#DBEAFE"
  ink-main: "#0F172A"
  ink-secondary: "#64748B"
  ink-muted: "#475569"
  surface: "#FFFFFF"
  on-surface: "#0F172A"
  surface-alt: "#F8FAFC"
  on-surface-alt: "#0F172A"
  surface-elevated: "#FFFFFF"
  border-subtle: "#E2E8F0"
  border-strong: "#CBD5E1"
  positive: "#2563EB"
  positive-container: "#EFF6FF"
  on-positive-container: "#1E40AF"
  warning: "#B45309"
  warning-container: "#FEF3C7"
  on-warning-container: "#78350F"
  error: "#DC2626"
  error-solid: "#B91C1C"
  on-error-solid: "#FFFFFF"
  error-container: "#FEE2E2"
  on-error-container: "#991B1B"
```

## Typography

VERITY uses **Manrope** for display and section headings to project modern editorial confidence, **Inter** for UI labels, navigation, and long-form customer reviews for maximum legibility, and **Red Hat Mono** for order IDs, domain names, and tabular numeric readouts. Every display and headline level above `32px` includes a `-mobile` counterpart for responsive viewports.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.6px
  headline-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.3px
  headline-sm:
    fontFamily: "Manrope"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop layouts use a **Fixed-Max-Width Grid** (`max-w-[1280px]`, 12 columns with `24px` gutters and `32px` outer page padding). Mobile layouts (`390px`) collapse to a single-column fluid grid with `16px` outer margins and `12px`–`16px` vertical gaps. Section rhythm alternates between generous breathing room (`64px`–`80px` vertical padding on desktop, `40px` on mobile) and purposeful card density (`20px`–`24px` internal card padding).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  gutter-2xl: 32px
  section-sm: 40px
  section-lg: 64px
  section-xl: 80px
```

## Elevation & Depth

VERITY relies on **Low-Contrast Outlines** (`1px solid #E7ECE9`) and subtle tonal alternation (`#FFFFFF` cards on `#F6F8F7` bands, or `#F6F8F7` inset callouts on `#FFFFFF` cards) rather than heavy drop shadows. Interactive cards may reveal a whisper-soft ambient shadow on hover (`0 8px 24px -6px rgba(23, 27, 27, 0.06)`), while dropdowns, autocomplete popovers, and sticky headers use a crisp `1px` border paired with a light elevation shadow (`0 12px 32px -8px rgba(23, 27, 27, 0.10)`).

## Shapes

Corner radii are restrained and architectural—never bubbly or oversized. Inputs, buttons, and small badges use `6px`–`8px` (`sm`/`DEFAULT`), standard company and review cards use `12px` (`md`), and major hero search containers or feature panels use `16px` (`lg`). Pill shapes (`full`) are reserved strictly for status chips, category tags, and user avatars.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, purposeful, and understated. Hover transitions on buttons, links, and cards settle in `150ms` using `ease-out`, while dropdowns, filter drawers, and step transitions enter over `220ms` with a decelerating curve. Nothing bounces, loops, or animates purely for decoration.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Clear, impartial, and grounded. Write like an independent consumer advocate—factual, helpful, and free of hype. Never use buzzwords ("elevate", "reimagine", "seamlessly") or nudge users toward positive ratings.
- **Capitalisation:** Sentence case for all headings, navigation items, buttons, and form labels (e.g., "Make every decision with confidence.", "Write a review", "Explore companies").
- **Terminology:** Use "company" or "business" consistently (not "vendor" or "merchant"), "verified experience" for authenticated reviews, and "rating" for the 1–5 score.
- **Numbers & dates:** Format review counts with commas (`1,428 reviews`), ratings to one decimal place (`4.6`), and dates in crisp `MMM D, YYYY` format (`Dec 12, 2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
