# ZTEAM Homepage Design System v1

## Purpose

This document is the implementation baseline for the first homepage redesign pass. It keeps the existing deep-blue, editorial product-studio direction while making layout, type, spacing, interaction, and responsive rules explicit.

The homepage has one primary job: establish ZTEAM as a credible AI product studio, make its delivery systems understandable, and guide a visitor toward a relevant next step.

## Design Principles

1. Put business clarity before visual novelty. A visitor should understand what ZTEAM builds before encountering decorative detail.
2. Use one primary visual hierarchy. Display type belongs to the hero; section and feature titles support the reading sequence rather than competing with it.
3. Keep content on a shared axis. Atmosphere, artwork, and the team gallery may bleed full width, but labels, titles, copy, and actions align to the same page gutter.
4. Use color by role. Blue is reserved for action, current state, and small metadata emphasis. It must not be the default treatment for every surface or paragraph.
5. Create rhythm through relationships. Related content is grouped tightly; independent business areas receive a visibly larger separation.
6. Motion explains state or strengthens the brand scene. It does not delay access to content, conceal focus, or become the primary message.

## Foundations

### Color Roles

| Role | Token | Value |
| --- | --- | --- |
| Canvas | `--color-canvas` | `#040816` |
| Surface | `--color-surface` | `#09142b` |
| Raised surface | `--color-surface-raised` | `#0d1d3c` |
| Primary text | `--color-text` | `#f4f7ff` |
| Strong secondary text | `--color-text-strong` | `#d4dcf0` |
| Muted text | `--color-text-muted` | `#aab8d6` |
| Accent | `--color-accent` | `#7892ff` |
| Accent strong | `--color-accent-strong` | `#9aacff` |
| Border | `--color-border` | `rgba(156, 176, 225, 0.24)` |
| Focus | `--color-focus` | `#a6b6ff` |

Atmospheric colors are implementation details and use the `--fx-*` prefix. They are not semantic content colors.

### Typography Roles

| Role | Usage | Desktop | Tablet | Mobile |
| --- | --- | ---: | ---: | ---: |
| Display | Hero promise | 80px | 64px | 52px |
| Section | Main section heading | 60px | 52px | 44px |
| Feature | Flagship capability or principle | 68px | 56px | 48px |
| Item | Standard capability | 32px | 30px | 26px |
| Body large | Lead and key explanation | 18px | 18px | 16px |
| Body | Supporting copy | 16px | 16px | 15px |
| Meta | Kicker, number, and tag | 12px | 12px | 12px |
| Action | Button and text action | 15px | 15px | 15px |

`ZTEAM Home Serif` is used for display, section, and feature titles. `ZTEAM Home Sans` is used for UI, body, metadata, and actions. HTML heading levels remain semantic; visual size is determined by the role.

### Spacing Relationships

| Relationship | Token | Value |
| --- | --- | ---: |
| Inline detail | `--space-1` | 8px |
| Compact control | `--space-2` | 12px |
| Label to title | `--space-3` | 20px |
| Title to body | `--space-content` | 24px |
| Content group | `--space-4` | 40px |
| Business group | `--space-5` | 64px |
| Section rhythm | `--space-section` | 160px |

The 32px and 96px values are reserved for component and page-level exceptions, not arbitrary one-off spacing.

## Layout

| Token | Purpose |
| --- | --- |
| `--layout-gutter` | Shared left and right boundary for navigational and readable content |
| `--content-wide` | Product index and wide content, 1360px max |
| `--content-standard` | Section content, 980px max |
| `--content-reading` | Long-form copy, 720px max |
| `--content-copy` | Hero and team copy, 780px max |

Header, hero copy, product intro and rows, philosophy content, team intro, and footer content begin on `--layout-gutter`. Full-bleed atmosphere and the gallery are deliberate exceptions.

## Components

- `SectionIntro`: kicker, section title, supporting copy. Used by Product, Philosophy, and Team.
- `CapabilityRow`: featured or standard variant. Each has name, role, evidence, and an action.
- `PrimaryAction`: filled accent action. One per decision area.
- `TextAction`: a minimum 44px touch target with text-led hierarchy.
- `MetaTag`: compact metadata only, never the primary call to action.
- `ProgressRail`: shows count and the current principle name on mobile.

## Responsive Rules

- Text changes at deliberate desktop, tablet, and mobile breakpoints; it does not continuously scale with viewport width.
- All touch actions are at least 44 by 44 CSS pixels, including text links that visually remain compact.
- Important labels are not removed on mobile. The progress rail preserves the active principle name.
- Breakout media may reflow, but readable content retains the same gutter as navigation.
- Focus states are visible on every interactive control, including the keyboard-operable team gallery.

## Acceptance Checklist

1. At 1280px, hero, product, philosophy, team, navigation, and footer readable content share one left axis.
2. At 820px and 390px, title roles preserve the same hierarchy without overflow or accidental line breaks.
3. Mobile primary actions, text actions, chapter cue, and standard capability links have 44px minimum targets.
4. The current Philosophy label remains discoverable on mobile.
5. Keyboard focus is visible for all links and the team gallery.
6. `prefers-reduced-motion` still disables or reduces non-essential animation.
7. No desktop or mobile page-level horizontal overflow is introduced.
