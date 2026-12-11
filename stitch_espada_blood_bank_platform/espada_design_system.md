---
name: "ESPADA — Clinical Precision"
description: "Minimalistic, high-trust healthcare SaaS design system for the ESPADA Blood Bank Management System."
---

## Overview

ESPADA is a centralized healthcare technology platform connecting patients, hospitals, blood banks, donors, and administrators. The interface is designed with **calm clinical minimalism**: generous whitespace, crisp 1px borders in place of heavy shadows, restrained typography, and a quiet sage-tinted neutral canvas (`#F8FAF9`) where green signals verified availability and muted blood red is strictly reserved for emergency actions, blood group indicators, and critical alerts.

Every element on screen serves a functional purpose. The aesthetic avoids decorative flourishes, saturated gradients, glassmorphism, and oversized rounded cards in favor of Linear-like clarity and Stripe-like data discipline.

## Colors

The palette is anchored in calm clinical neutrals with high-contrast forest green for verified health network actions and muted crimson reserved exclusively for blood-related indicators and emergency workflows.

- **Primary (`#176B50`) & Muted Green (`#EAF2ED`):** Used for primary actions, verified blood bank badges, available stock indicators, and successful states.
- **Blood Red (`#B94A48`) & Muted Red (`#F8ECEB`):** Reserved strictly for emergency blood requests, critical stock alerts, and blood group identifiers. Never used as a dominant decorative color.
- **Warning (`#D69A45`):** Used for stale inventory timestamps and low-stock threshold alerts.
- **Surfaces & Borders:** `#F8FAF9` primary page background, `#FFFFFF` secondary card/panel surface, and `#E5EAE6` 1px structural borders.

```yaml
colors:
  primary: "#176B50"
  on-primary: "#FFFFFF"
  primary-hover: "#00513B"
  primary-muted: "#EAF2ED"
  on-primary-muted: "#003827"
  blood-red: "#B94A48"
  on-blood-red: "#FFFFFF"
  blood-red-hover: "#842324"
  muted-red: "#F8ECEB"
  on-muted-red: "#74322F"
  warning: "#D69A45"
  on-warning: "#2A1800"
  warning-muted: "#FFEEDD"
  on-warning-muted: "#643F00"
  surface: "#F8FAF9"
  on-surface: "#202B28"
  surface-card: "#FFFFFF"
  on-surface-card: "#202B28"
  surface-subtle: "#F1F5F3"
  on-surface-subtle: "#202B28"
  secondary-text: "#67716D"
  border: "#E5EAE6"
  border-strong: "#BDC9C5"
```

## Typography

**Inter** is used across all headings, interface controls, and body copy for crisp legibility in dense tables and clinical forms. **Red Hat Mono** is paired for request IDs, stock timestamps, and blood bank license codes, always rendered with `tabular-nums` for vertical alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Inter"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 46px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Inter"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.4px
  headline-lg-mobile:
    fontFamily: "Inter"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 30px
    letterSpacing: -0.3px
  title-lg:
    fontFamily: "Inter"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: -0.1px
  body-lg:
    fontFamily: "Inter"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 21px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Inter"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.1px
  mono-sm:
    fontFamily: "Red Hat Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop dashboards use a fixed `240px` left sidebar paired with a fluid main workspace (`max-w-7xl`) on a 12-column CSS Grid. Public landing pages use a centered `max-w-6xl` container with generous vertical rhythm. On tablet and mobile viewports, the sidebar collapses into a compact top bar with a slide-over drawer, multi-column grids stack to a single column, and emergency request actions remain immediately visible.

All spacing follows a strict 4px/8px grid.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

ESPADA uses **Low-Contrast Outlines** and **Tonal Layering** rather than drop shadows. Secondary `#FFFFFF` cards sit cleanly on the `#F8FAF9` canvas separated by `1px solid #E5EAE6` borders. Interactive rows use subtle `#F1F5F3` hover fills. Drop shadows are omitted from cards, tables, and navigation bars; only transient overlays (modals or dropdown menus) may use a subtle `1px` border with minimal ambient separation.

## Shapes

Corner radii are intentionally small and restrained to reinforce clinical precision. Buttons, inputs, and table badges use `6px` (`DEFAULT`) or `4px` (`sm`) radii; cards and panels use `8px` (`md`) or `10px` (`lg`). Pill shapes (`full`) are reserved strictly for compact status dots and blood group chips where appropriate.

```yaml
rounded:
  sm: 4px
  DEFAULT: 6px
  md: 8px
  lg: 10px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are understated, crisp, and strictly functional. State changes (button hovers, input focus rings, tab switches) resolve in `120ms`. Drawers and modal panels enter smoothly in `200ms` with deceleration easing and exit in `150ms`. No decorative or looping animations are permitted.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Calm, direct, and clinically trustworthy. Avoid marketing hyperbole ("revolutionary", "seamless") and alarmist exclamation marks.
- **Capitalisation:** Sentence case for headings, labels, table headers, and buttons; Title Case for brand/entity names (e.g., "ESPADA Blood Network", "City Central Blood Bank").
- **Terminology:** Use "Blood Bank" (not "clinic"), "Units" (e.g., "14 units"), "Verified" (for licensed institutions), and "Last updated" with relative or exact timestamps.
- **Button and action labels:** Action-oriented verb phrases ("Find Blood Banks", "Submit Emergency Request", "Update Stock", "Verify License").
- **Clinical disclaimer:** Never imply automated blood compatibility; cross-matching and issuance remain under qualified medical professionals.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`

## Do's and Don'ts

- **Do** use `#F8FAF9` as the primary page background and `#FFFFFF` with `1px` `#E5EAE6` borders for cards and tables.
- **Do** reserve `#B94A48` (Blood Red) and `#F8ECEB` (Muted Red) strictly for emergency actions, blood group badges, and critical low-stock alerts.
- **Do** clearly distinguish fresh vs. stale inventory timestamps using `#D69A45` (Warning) when stock hasn't been updated recently.
- **Don't** use glassmorphism (`backdrop-blur`), neon gradients, heavy drop shadows, or oversized rounded corners.
- **Don't** add decorative illustrations, random abstract shapes, or fake charts.
