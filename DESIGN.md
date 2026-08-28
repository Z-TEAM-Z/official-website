---
name: ZTEAM Official Website
description: Deep-blue, full-bleed product-studio website with quiet motion and editorial information hierarchy.
colors:
  canvas: "#05070b"
  canvas-soft: "#0b0e14"
  digital-stage: "#070a12"
  surface: "#101927"
  surface-bright: "#19334f"
  text: "#f7f9fc"
  text-strong: "#d6dce5"
  text-muted: "#aeb8c5"
  rule: "rgba(235, 241, 250, 0.18)"
  action-blue: "#89a7ff"
  accent-blue: "#9aacff"
  focus-blue: "#b9d6ff"
  signal-mint: "#9ee8d6"
  signal-coral: "#ff765f"
  knowledge-card: "#10121b"
  knowledge-card-hover: "#151824"
  knowledge-border: "#23283b"
typography:
  display:
    fontFamily: "Microsoft YaHei, Microsoft JhengHei, Source Han Sans CN, PingFang SC, Source Han Serif SC, sans-serif"
    fontSize: "clamp(4.15rem, 4.65vw, 5.25rem)"
    fontWeight: 520
    lineHeight: 0.96
    letterSpacing: "0.15em"
  body:
    fontFamily: "ZTEAM Home Sans, PingFang SC, Microsoft YaHei, Noto Sans SC, system-ui, sans-serif"
    fontSize: "1rem"
    lineHeight: 1.7
  feature-serif:
    fontFamily: "ZTEAM Home Serif, Songti SC, STSong, serif"
    fontWeight: 600
    lineHeight: 0.78
  label:
    fontFamily: "ZTEAM Home Sans, PingFang SC, Microsoft YaHei, sans-serif"
    fontSize: "0.76rem"
    fontWeight: 650
    lineHeight: 1.25
rounded:
  square: "0"
  panel: "8px"
  card: "16px"
  circle: "50%"
  pill: "999px"
spacing:
  micro: "8px"
  compact: "12px"
  content: "24px"
  inset: "28px"
  touch-target: "44px"
  nav-height: "72px"
  page-gutter: "clamp(28px, 4vw, 72px)"
  scene-gutter: "max(36px, calc((100vw - 1440px) / 2))"
components:
  desktop-navigation:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.text}"
    typography: "{typography.label}"
    rounded: "{rounded.square}"
    padding: "0 {spacing.page-gutter}"
    height: "{spacing.nav-height}"
  digital-human-action:
    backgroundColor: "transparent"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.square}"
    padding: "0 18px"
    height: "46px"
  knowledge-card:
    backgroundColor: "{colors.knowledge-card}"
    textColor: "{colors.text}"
    rounded: "{rounded.card}"
    padding: "24px"
  mobile-navigation:
    backgroundColor: "{colors.canvas}"
    textColor: "{colors.text}"
    typography: "{typography.body}"
    rounded: "{rounded.square}"
    padding: "8px"
    height: "64px"
  capability-card:
    backgroundColor: "rgba(15, 20, 32, 0.78)"
    textColor: "{colors.text}"
    rounded: "{rounded.panel}"
    padding: "22px"
---

# Design System: ZTEAM Official Website

## Overview

**Creative North Star: "The Deep-Blue Product Field"**

ZTEAM presents an AI product studio through a continuous, dark spatial field rather than a sequence of isolated marketing panels. The first screen is a full-viewport scene: restrained grid texture, a low-saturation generative field, a large Chinese display line, and fixed navigation on the same deep-blue ground. Subsequent product, knowledge, people, and footer sections change atmosphere without breaking the horizontal continuity.

The visual language is rational and warm, but intentionally quiet. Fine rules, controlled translucency, sparse blue signals, and generous vertical pacing carry structure. Motion is a supporting layer for orientation and state, never a substitute for readable static content. This is an extraction of the implemented homepage and shared site components, not a proposed redesign.

**Key Characteristics:**

- Full-bleed, viewport-scale scenes with aligned content axes instead of boxed page sections.
- Near-black and navy surfaces; cool-white type; blue reserved for intent, focus, progress, and concise metadata.
- Local Chinese-capable UI font for reading, with a deliberately expressive display stack and a serif feature fallback in selected scenes.
- Thin rules and sparse translucent panels establish hierarchy; rounded cards are limited to content that behaves as an object.
- State and motion are progressive enhancements, with explicit reduced-motion and reduced-transparency fallbacks.

## Colors

The palette is a cool, low-saturation night system; visual energy comes from a small number of blue and signal accents, not broad color fields.

### Primary

- **Intent Blue** (`colors.action-blue`): used for the homepage action/context channel, active navigation, current positions, and the controlled accent line.
- **Bright Accent Blue** (`colors.accent-blue`): used for eyebrow metadata, scrollbar thumb, small markers, and high-contrast link emphasis.
- **Focus Blue** (`colors.focus-blue`): the visible keyboard outline throughout the homepage and mobile navigation.

### Secondary

- **Signal Mint** (`colors.signal-mint`): a localized supporting signal in motion/product scenes, never a page background.
- **Signal Coral** (`colors.signal-coral`): a localized counter-signal for numbered or expressive content, not a second CTA color.

### Tertiary

- **Knowledge System Blue** (`colors.knowledge-card`, `colors.knowledge-card-hover`, `colors.knowledge-border`): the darker, slightly more technical sub-palette used by the two knowledge-entry cards.

### Neutral

- **Night Canvas** (`colors.canvas`, `colors.canvas-soft`, `colors.digital-stage`): the continuous base for the site and its scene handoffs.
- **Navy Surface** (`colors.surface`, `colors.surface-bright`): the restrained lift behind layered, product-oriented content.
- **Cool Reading White** (`colors.text`, `colors.text-strong`, `colors.text-muted`): three contrast levels for titles, reading copy, and secondary information.
- **Fine Rule** (`colors.rule`): the low-opacity divider for navigation, panels, rails, and section structure.

**The Blue-Means-Intent Rule.** Use blue for an action, current position, keyboard focus, or compact metadata. Do not turn it into a broad decorative background or a competing field of calls to action.

## Typography

**Display Font:** `Microsoft YaHei, Microsoft JhengHei, Source Han Sans CN, PingFang SC, Source Han Serif SC, sans-serif`

**Body Font:** `ZTEAM Home Sans, PingFang SC, Microsoft YaHei, Noto Sans SC, system-ui, sans-serif`

**Feature Serif:** `ZTEAM Home Serif, Songti SC, STSong, serif`

**Character:** The primary homepage display is intentionally broad and Chinese-first, with generous tracking at desktop sizes. Reading copy and navigation use the local ZTEAM sans. The local serif appears in feature contexts such as the team field and detail-oriented product content, where a more editorial silhouette is useful.

### Hierarchy

- **Display** (`520`, `clamp(4.15rem, 4.65vw, 5.25rem)`, `0.96`): homepage hero statement; desktop tracking is `0.15em`, reduced to `0.05em` at the compact mobile breakpoint.
- **Feature Display** (`600`, `clamp(3.8rem, 9.6vw, 10rem)`, `0.78`): the oversized two-line team wordmark; it uses the feature-serif stack.
- **Section Heading** (`450`, `clamp(3.8rem, 6.8vw, 7.25rem)`, `0.9`): high-impact section-level content in the homepage experience system.
- **Body** (`400`, `1rem` to `1.08rem`, `1.68` to `1.75`): descriptive copy is constrained to approximately `32rem` or `65ch` where the component defines a reading measure.
- **Label** (`650` to `700`, `0.64rem` to `0.76rem`, `1.25`): all-caps English context labels, compact data, and navigation metadata.

**The Reading-First Motion Rule.** Every animated scene retains a readable text structure in the initial HTML; motion may reveal or enrich it, but may not be the only way to understand the content.

## Layout

The homepage is a sequence of full-width scenes. The fixed desktop header is `72px` high and uses a fluid outer gutter of `clamp(28px, 4vw, 72px)`. For large visual scenes, text and fine rules align to `max(36px, calc((100vw - 1440px) / 2))`; local stage elements then use bounded widths such as `1300px` for the knowledge-card grid, `1320px` for the digital-human detail surface, and `min(1420px, calc(100vw - 96px))` for the team field.

Spacing has a deliberate two-speed rhythm. Small relationships use `8px`, `12px`, and `24px`; object insets use `18px`, `22px`, `24px`, or `28px`; immersive sections use viewport-relative vertical padding such as `clamp(130px, 13vw, 196px)`. Persistent interactive targets are at least `44px` high; the featured digital-human action is `46px` high.

Responsive behavior is implementation-specific and must be preserved:

- At `1220px`, hero symbol and display sizing tighten without changing the two-part hero composition.
- At `980px`, the hero becomes a taller (`920px`) text-first composition, with the symbol moved to the lower-right rather than removed.
- At `920px`, the digital-human orbit turns from free-positioned content into a two-column grid; its method content becomes one column.
- At `820px`, the fixed desktop navigation is hidden and the `details`-based mobile menu takes over. The mobile navigation remains outside the hero as a `64px` usable control surface.
- At `767px`, knowledge cards form a single column and use their in-view state in place of hover-only discovery.
- At `720px` and `680px`, the team rails and homepage hero reduce scale and horizontal insets; at `640px` the digital-human controls and content insets contract; at `560px` the footer becomes single-column; at `390px` display type receives a final compact step.
- With `prefers-reduced-motion: reduce`, transitions and repeated rail animation are disabled, scroll behavior becomes immediate, and content remains in its final readable state. With `prefers-reduced-transparency: reduce`, glass panels become opaque surfaces.

**The Continuous-Scene Rule.** Keep immersive homepage sections full width and continuous. Bound the information inside the scene, not the scene itself.

## Elevation & Depth

The default surface is flat. Depth comes from deep tonal layering, 1px low-opacity rules, masks, and controlled atmospheric light rather than a general card-shadow system. The only lifted objects are interactive, product-specific glass panels and active capability cards. The scrolled homepage header adds a translucent canvas background with `blur(14px)`; the reduced-transparency mode removes that glass treatment.

### Shadow Vocabulary

- **Capability Rest:** `inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 22px 60px rgba(0, 0, 0, 0.25)`: used by a digital-human capability card over an active visual field.
- **Capability Active:** `inset 0 1px 0 rgba(255, 255, 255, 0.13), 0 28px 74px rgba(0, 0, 0, 0.36)`: the same card after hover or active selection.
- **Orbit Detail:** `0 20px 56px rgba(0, 0, 0, 0.32)`: the focused descriptive panel in the digital-human orbit.
- **Avatar Ring:** `0 0 0 7px rgba(5, 8, 17, 0.9)`: separates circular portrait rails from the dark team field.

**The Flat-Until-Interactive Rule.** Do not add drop shadows to ordinary section content. Elevation communicates an active, inspectable, or overlapping object, not decorative separation.

## Shapes

The system is primarily rectilinear: navigation, rules, text actions, section boundaries, and buttons use square corners. Thin horizontal and vertical lines are the dominant structural geometry. The exceptions are semantic: people and orbit markers are circular, live-status badges are pills, digital-human capability surfaces use an `8px` panel radius, and the knowledge-entry cards use a `16px` radius to read as deliberate destinations.

Borders are subdued and functional. Use 1px translucent cool rules on dark fields; active capability cards strengthen their border and reveal a 2px bottom signal. Avoid rounded wrappers around whole sections and avoid decorative outlines that do not signal hierarchy, focus, or an interactive boundary.

## Components

### Navigation

**Character:** a fixed, quiet orientation rail that stays visually connected to the dark canvas.

- **Desktop shell:** fixed at the top with a `72px` minimum height, canvas background, and a single bottom `1px` rule. The brand is `1.35rem`, weight `800`; navigation links are `0.9rem`, weight `650`, `44px` high, and horizontally padded by `14px`.
- **Default / hover / active:** default link copy is muted; hover and active become cool white. Only the active item gets a 1px blue bottom line, revealed by `scaleX` over `180ms`; hover does not create a second underline state.
- **Scrolled:** the header changes to a near-opaque canvas and applies `backdrop-filter: blur(14px)`.
- **Focus:** homepage focus uses a `2px` focus-blue outline with `4px` offset.
- **Mobile:** below `820px`, use the native `details` disclosure with a 1px ruled shell, `64px` minimum height, three-line menu control, and a right-aligned two-column panel constrained to `296px`. Each panel link is at least `48px` tall. The selected route gets a blue-soft fill and a stronger blue border.

### Buttons

**Character:** actions are typographic and direct, with minimal framing.

- **Digital-human primary action:** a transparent, `46px`-high inline link with `18px` horizontal padding, `1.08rem` bold text, and a `10px` gap before its arrow. On hover it moves up `2px` and resolves to pure white.
- **Compact navigation CTA:** only in the standalone digital-human header: light surface background, dark text, `38px` height, `14px` horizontal padding, 1px rule, and an upward `2px` hover movement.
- **Focus:** links and buttons in the digital-human surface use a `2px` pale-blue outline with `4px` offset.

### Cards / Containers

**Character:** containers are only introduced when the content is a selectable product object or an external destination.

- **Digital-human capability card:** `8px` corners, `22px` internal padding, translucent navy glass, a 1px cool border, and a soft structural shadow. Hover and `.is-active` lift it `4px`, strengthen the surface/border/shadow, and the active state reveals a 2px bottom line.
- **Knowledge card:** `16px` corners, `1px` technical-blue border, dark card background, a fixed `320px` visual cover, and `24px` internal copy padding. On fine pointers, hover shifts only the surface color and internal image/system activity; it does not lift or gain a drop shadow. At mobile sizes, `.is-in-view` is the equivalent emphasized state.
- **Orbit detail panel:** an `8px` ruled, blurred panel with `18px 20px` padding; reduce it to an opaque surface when the user requests reduced transparency.

### Navigation Links

**Character:** text links signal a route, status, or external destination without becoming pill buttons.

- **Footer links:** are left-aligned, unboxed, and use a small rightward `4px` movement on fine-pointer hover. On the homepage footer, their hover color is the bright blue accent.
- **Team GitHub link:** uses a 1px left divider and moves right `2px` on hover; keyboard focus is visibly outlined.

### Signature Components

**Avatar Loop:** circular `108px` portraits (`82px` on mobile) glide in two continuously looping rails around an oversized, centered team wordmark. The rails pause when the page is hidden or out of view, and stop entirely under reduced motion.

**Knowledge Entry Card:** two external-link destinations combine an editorial destination card with a compact technical system scene. Hover or mobile in-view state makes the internal system more legible through color, opacity, and contained motion rather than changing the card's geometry.

## Do's and Don'ts

### Do:

- **Do** keep major homepage scenes full bleed and align their readable content to the shared fluid scene gutter.
- **Do** use `44px` or larger touch targets for navigation and persistent actions.
- **Do** reserve the blue accents for actionable, current, focused, or concise metadata states.
- **Do** use 1px low-opacity cool rules to organize dense dark scenes before introducing a container background.
- **Do** preserve the implemented reduced-motion and reduced-transparency behavior whenever adding a stateful visual element.
- **Do** use `8px` corners for product glass panels and `16px` only for the knowledge destination cards; keep primary navigation and text actions square.

### Don't:

- **Don't** place the homepage visual stage in a boxed, split-column, or card-like shell; the scene itself must remain continuous across the viewport.
- **Don't** turn every hover into lift, glow, or a new color field. The implemented knowledge card stays geometrically still, and ordinary links only shift color or a few pixels.
- **Don't** use broad blue surfaces, large rounded pills, or arbitrary shadows as decoration.
- **Don't** hide meaningful copy behind a motion-only state or make reduced-motion users wait for the final readable state.
- **Don't** replace the mobile disclosure navigation with a tiny icon-only target; its brand, menu control, and links have explicit minimum sizes and keyboard focus treatment.
