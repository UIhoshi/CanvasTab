---
version: alpha
name: CanvasTab Tactile Translucent Workspace
description: Visual design specification for CanvasTab's Unified Mode Bar, Long-Press Radial Selection Ring, Frosted Edit/Move Modals, and Context Menu across dark, light, aurora, and custom wallpaper themes.
colors:
  primary: "#8B5CF6"
  on-primary: "#FFFFFF"
  secondary: "#9CA3AF"
  folder-amber: "#F59E0B"
  success: "#10B981"
  danger: "#EF4444"
  danger-surface: "rgba(239, 68, 68, 0.14)"
  dark:
    canvas: "#06070A"
    surface: "#0D0F18"
    card: "rgba(20, 24, 40, 0.42)"
    card-hover: "rgba(39, 44, 72, 0.65)"
    on-surface: "#F9FAFB"
    border: "rgba(255, 255, 255, 0.08)"
  light:
    canvas: "#F0F2F5"
    surface: "#FFFFFF"
    card: "rgba(255, 255, 255, 0.72)"
    on-surface: "#111827"
    secondary-ink: "#4B5563"
    primary: "#6366F1"
    border: "rgba(0, 0, 0, 0.08)"
typography:
  ui-sans:
    fontFamily: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
  modal-title:
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: -0.015em
  control:
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.4
  caption:
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.45
rounded:
  sm: 8px
  md: 10px
  lg: 12px
  xl: 16px
  pill: 999px
spacing:
  unit: 4px
  bar-gap: 8px
  modal-pad: 24px
motion:
  interactive:
    duration: 180ms
    delay: 0ms
    timingFunction: "cubic-bezier(0.22, 1, 0.36, 1)"
  long-press-ring:
    duration: 350ms
    delay: 0ms
    timingFunction: "linear"
components:
  mode-control-bar:
    background: "rgba(13, 15, 24, 0.78)"
    border: "1px solid rgba(255, 255, 255, 0.08)"
    radius: "{rounded.lg}"
  segmented-pill-active:
    background: "{colors.primary}"
    text: "{colors.on-primary}"
    radius: "{rounded.pill}"
---

# CanvasTab UI/UX Design Specification (`DESIGN.md`)

## Overview
- **Business Kind**: `software` — Chrome/Edge Manifest V3 New Tab & Visual Bookmark Organizer (`dashboard.html`).
- **Opening Format Fit**: Direct-to-workspace canvas (zero marketing hero, zero eyebrow/kicker clutter).
- **Aesthetic Archetype**: **Tactile Translucent Obsidian Workspace** harmonized with CanvasTab's existing theme variables (`dark`, `light`, `aurora`, `custom` wallpaper). All new controls behave as crisp frosted glass layers floating naturally over static gradients or user wallpapers.

## Colors
- All surfaces and controls bind strictly to CanvasTab's CSS custom properties (`--bg-primary`, `--bg-panel-solid`, `--bg-card`, `--border-color`, `--text-primary`, `--text-secondary`, `--accent-color`, `--accent-glow`, `--folder-color`, `--success-color`) so theme switching and wallpaper clarity sliders work uniformly across every theme:
  - **Obsidian Dark Foundation**: Canvas `#06070A`, Elevated Panel `#0D0F18`, Card Surface `rgba(20, 24, 40, 0.42)`, Hairline `rgba(255, 255, 255, 0.08)`, Primary Ink `#F9FAFB`, Secondary Ink `#9CA3AF`.
  - **Morning Light Foundation**: Canvas `#F0F2F5`, Elevated Panel `#FFFFFF`, Primary Ink `#111827`, Secondary Ink `#4B5563`, Accent `#6366F1`.
  - **Interactive & Semantic Accents**: Primary Accent Electric Violet `#8B5CF6` (soft halo `rgba(139, 92, 246, 0.25)`), Folder Amber `#F59E0B`, Success Emerald `#10B981`, Danger Crimson `#EF4444` (hover fill `rgba(239, 68, 68, 0.14)`).
  - **Active Batch Bar Surface**: `color-mix(in srgb, var(--accent-color) 12%, var(--bg-panel-solid))` with `1.5px solid color-mix(in srgb, var(--accent-color) 55%, transparent)` so the active batch state is unmistakable without garish neon gradients.
  - **Long-Press Radial Ring**: Track `rgba(255, 255, 255, 0.18)` (`rgba(15, 23, 42, 0.14)` in light theme); active sweep stroke `var(--accent-color)` (`#8B5CF6`) with subtle radial halo.
  - **Contrast Guarantee**: Minimum WCAG AA `>= 4.5:1` for primary labels and buttons across all themes.

## Typography
- **Font Family**: Single versatile UI sans (`Inter`, `-apple-system`, `BlinkMacSystemFont`, `"Segoe UI"`, `Roboto`, sans-serif) with `font-variant-numeric: tabular-nums` on selection counts and folder counters.
- **3-Step Body Scale**:
  - `16px` (`600`): Modal headings (`编辑书签` / `移动到文件夹`).
  - `14px` (`500`–`600`): Segmented mode buttons, batch action buttons, context menu items, form inputs.
  - `13px` (`500`): Inline gesture hints (`右键编辑 · 长按多选`), URL/domain captions, and error helper text. Zero `< 13px` labels in new UI surfaces.

## Layout
- **Unified Mode Bar Placement**: Positioned directly above `#cards-grid` (main canvas) and `#modal-cards-grid` (folder modal) as a compact, self-fitting frosted capsule bar (`width: fit-content; max-width: 100%`) instead of a stretched full-width split toolbar.
- **Browse Mode State**: Compact segmented switch `[ 浏览模式 | 批量模式 ]` (`浏览模式` highlighted) + subtle inline divider + `13px` muted gesture hint (`右键编辑 · 长按多选`).
- **Batch Mode State**: Segmented switch highlights `批量模式` + tabular selection pill (`已选 N 项`) + `1px` vertical hairline + grouped action buttons (`全选` / `取消全选`, `批量改名`, `移动到…`, `批量打开`, crimson-tinted `删除已选`, `退出 Esc`).
- **Responsive Adaptation**: Below `640px`, the mode bar wraps cleanly onto two compact rows (`flex-wrap: wrap`) with `>= 40px` touch targets and zero horizontal overflow.

## Elevation & Depth
- **Layered Frosted Glass**: Mode bar, modals, context menu, and feedback toast use `backdrop-filter: blur(18px)` over `--bg-panel-solid` / `color-mix()` with `1px` specular hairline borders (`rgba(255, 255, 255, 0.10)`).
- **Modal Backdrop**: `rgba(4, 6, 12, 0.62)` scrim with centered modal elevation (`0 24px 60px rgba(0, 0, 0, 0.45)`), avoiding nested card-in-card borders.

## Shapes
- **Radius Ladder**: `8px` for context menu items and secondary action buttons; `10px` for form inputs and folder-picker rows; `12px` for the Unified Mode Bar container and bookmark/folder cards; `16px` for Edit/Move modals; `999px` for the inner segmented mode capsule and `已选 N 项` counter pill.

## Motion & Micro-interaction
- **Explicit Transitions**: `160ms–220ms cubic-bezier(0.22, 1, 0.36, 1)` on `transform`, `opacity`, `border-color`, and `background-color` (never `transition: all`).
- **Long-Press Radial Loading Ring (350ms)**:
  - On `pointerdown` (primary button `0`, outside delete/action corner buttons, non-system cards), after an initial `60ms` micro-debounce (so crisp normal clicks have zero flicker), a centered `44px` circular translucent badge containing a `36px` SVG progress ring (`stroke-dasharray` / `stroke-dashoffset` animating linearly over the remaining hold to `350ms`) fades in above the card while the card softly compresses (`transform: scale(0.985)`).
  - Releasing before `350ms` or moving pointer `> 6px` cancels the ring immediately so normal clicks and HTML5 drag-to-move remain completely natural.
  - Completing the full `350ms` hold pops the ring into a brief green/violet check confirmation, activates `isBatchSelectionMode = true`, selects the held card, and suppresses the subsequent `click` event.
- **Reduced Motion**: Under `@media (prefers-reduced-motion: reduce)`, card press scales and ring sweep animations shorten/simplify to clean opacity/border cues.

## Voice & Content Strategy
- **Bilingual Concise Labels (`zh-CN` / `en`)**:
  - Mode labels: `浏览模式` / `Browse`, `批量模式` / `Batch`
  - Gesture hint: `右键编辑 · 长按多选` / `Right-click edit · Hold to select`
  - Batch actions: `已选 {n} 项` / `{n} selected`, `全选` / `Select all`, `取消全选` / `Clear`, `移动到…` / `Move to…`, `批量打开` / `Open all`, `删除已选` / `Delete`, `退出` / `Exit`
  - Context menu: `编辑名称与链接` / `Edit`, `移动到…` / `Move to…`, `复制链接` / `Copy URL`, `在新标签页打开` / `Open in new tab`, `加入批量` / `Select`, `取消选择` / `Deselect`, `删除` / `Delete`

## Components
1. **Unified Mode Bar (`.mode-control-bar` / `.batch-mode-toolbar`)**: Self-sizing frosted bar with `[ 浏览模式 | 批量模式 ]` segmented control, active mode pill, selection counter, and contextual action strip.
2. **Card Long-Press Ring Overlay (`.long-press-ring-overlay`)**: Centered `46px` frosted disc with `36px` SVG progress circle (`stroke-width: 3`), hidden at rest (`pointer-events: none`) and animated during hold.
3. **In-Place Card Inline Editor (`.is-inline-editing` / `.inline-edit-form`)**: Renders compact `名称` (+ `网址` for bookmarks) inputs, inline URL validation, and `保存` / `取消` actions directly inside the card footprint with zero layout push.
4. **Native Move-To Folder Picker Dialog (`#move-items-dialog`)**: `max-width: 460px` `<dialog closedby="any">` with live filter input, hierarchical indented folder list (`max-height: 280px` scroll), clear disabled state for invalid/self/descendant targets, and `取消` / `确认移动` actions.
5. **Native Batch Rename Dialog (`#batch-rename-dialog`)**: `max-width: 460px` `<dialog closedby="any">` with two states: (a) Safety warning panel explaining name-only edits (URLs preserved) and `每次提醒` / `仅提醒这次` choice; (b) Prefix/separator/start-index/zero-pad controls with live original-order preview (`1. 原名 → 新名`).
6. **Unified Card Context Menu (`#custom-context-menu`)**: Extended cleanly to support both `visual` and `manage` cards with clear section dividers separating edit/move/copy/open, batch toggle, and destructive delete.
7. **Non-blocking Popover Toast (`#canvastab-toast`)**: Bottom-center floating pill (`popover="manual"`) confirming edits, moves, batch renames, and copied links for `2400ms` (pausing when focused), paired with `#sr-live-announcer`.

## Do's and Don'ts
- **Do** keep the mode toggle and mode indicator unified in one compact segmented control so users never scan opposite sides of the screen.
- **Do** render identical mode bar, long-press ring, edit modal, and move modal behavior inside `#modal-cards-grid` while preserving `modalActiveFolderId` after mutations.
- **Don't** use native browser `prompt()` for editing bookmark titles/URLs.
- **Don't** attach uncancelled long-press timers to drag interactions; pointer movement `> 6px` or `dragstart` must cancel the hold ring immediately.
- **Don't** rely on hardcoded dark colors in new overlay/modal classes; derive tints via CSS custom properties so `light`, `aurora`, and `custom` themes stay legible.
