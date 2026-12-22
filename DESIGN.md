---
version: 2.5.0
name: CanvasTab Tactile Translucent Living Workspace
description: Visual, motion, and component design specification for CanvasTab v2.5 (P0/P1 polish, Living UI motion, breadcrumbs, Command Palette, preview-first Wallpaper Manager, and theme-synced popup).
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
    card: "rgba(20, 24, 40, 0.44)"
    card-hover: "rgba(36, 41, 68, 0.68)"
    on-surface: "#F9FAFB"
    border: "rgba(255, 255, 255, 0.08)"
  light:
    canvas: "#F0F2F5"
    surface: "#FFFFFF"
    card: "rgba(255, 255, 255, 0.74)"
    on-surface: "#111827"
    secondary-ink: "#4B5563"
    primary: "#6366F1"
    border: "rgba(0, 0, 0, 0.08)"
typography:
  ui-sans:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Roboto, sans-serif"
  modal-title:
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: -0.015em
  card-title:
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.35
  control:
    fontSize: 14px
    fontWeight: 500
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
  card-pad: 16px
  modal-pad: 24px
motion:
  spring-ui:
    duration: 240ms
    timingFunction: "cubic-bezier(0.22, 1, 0.36, 1)"
  spring-pill:
    duration: 280ms
    timingFunction: "cubic-bezier(0.34, 1.32, 0.64, 1)"
  micro-tilt-max: "1.5deg"
  long-press-ring:
    duration: 350ms
    timingFunction: "linear"
  ambient-aurora:
    duration: 24s
    timingFunction: "ease-in-out"
components:
  sidebar-handle:
    width: "18px"
    height: "52px"
    icon: "16px chevron"
    radius: "{rounded.pill}"
  mode-control-bar:
    background: "color-mix(in srgb, var(--bg-panel-solid) 78%, transparent)"
    border: "1px solid var(--border-color)"
    radius: "{rounded.lg}"
  card-action-pill:
    placement: "top-right floating capsule"
    radius: "{rounded.pill}"
  mobile-batch-dock:
    breakpoint: "<= 768px"
    placement: "fixed bottom-center floating dock"
    min-touch-target: "44px"
  command-palette:
    max-width: "560px"
    shortcut: "Cmd/Ctrl + K"
    radius: "{rounded.xl}"
---

# CanvasTab v2.5 UI/UX Design Specification (`DESIGN.md`)

## Overview
- **Business Kind**: `software` — Chrome/Edge Manifest V3 New Tab & Visual Bookmark Organizer (`dashboard.html` + theme-synced `popup.html`).
- **Opening Format Fit**: Direct-to-workspace canvas (zero marketing hero, zero external font blocking).
- **Aesthetic Archetype**: **Tactile Translucent Living Workspace** harmonized across `dark`, `light`, `aurora`, and `custom` wallpaper themes (plus optional dominant-color adaptive accent tint from user wallpapers).

## Colors & Offline Typography
- **Variable-First Theme System**: Every surface, overlay, tooltip, modal, toast, command palette, and popup component binds strictly to CSS custom properties (`--bg-primary`, `--bg-panel-solid`, `--bg-card`, `--bg-card-hover`, `--border-color`, `--text-primary`, `--text-secondary`, `--accent-color`, `--accent-glow`, `--folder-color`, `--success-color`, `--danger-color`).
- **Adaptive Wallpaper Accent**: Optional local-only Canvas pixel sampling computes a muted accent hue from the active custom wallpaper and updates `--accent-color` / `--accent-glow` while preserving WCAG AA `>= 4.5:1` contrast.
- **Offline System Font Stack**: Removed external Google Fonts `<link>` tags from `dashboard.html` and `popup.html`. Typography uses native high-legibility OS sans fonts (`-apple-system`, `BlinkMacSystemFont`, `"Segoe UI"`, `"PingFang SC"`, `"Hiragino Sans GB"`, `"Microsoft YaHei"`, `Roboto`, `sans-serif`) with `font-variant-numeric: tabular-nums` on counts, badges, and keyboard hints.

## Living UI Motion & Atmosphere
- **Zero `transition: all`**: All interactive transitions explicitly target GPU-composited properties (`transform`, `opacity`, `border-color`, `background-color`).
- **FLIP Mode Pill**: The active capsule inside `[ 浏览模式 | 批量模式 ]` glides smoothly using transform/FLIP spring motion (`280ms cubic-bezier(0.34, 1.32, 0.64, 1)`).
- **Spatial View Transitions**: View-mode changes (`card`/`list`/`icon`), sidebar collapse/expand, and in-place folder enter/exit leverage `document.startViewTransition()` where supported, degrading gracefully to opacity/transform transitions.
- **Tactile Card Surfaces**: Pointer-tracked subtle specular rim highlight (`radial-gradient` border/surface sheen) + restrained `<= 1.5deg` micro-tilt on desktop hover + soft `scale(0.985)` press spring.
- **Ambient Aurora Backdrop**: Low-saturation slow-breathing aurora glow layers behind the canvas when no custom wallpaper is active (`24s ease-in-out infinite`).
- **Reduced Motion**: Global `@media (prefers-reduced-motion: reduce)` collapses ambient drift, micro-tilt, view transitions, and ring sweeps to crisp instant/opacity cues.

## Key v2.5 Components

1. **Refined Sidebar Edge Handle (`.sidebar-toggle`)**:
   - Slim translucent vertical pill (`18px × 52px`, subtle border) docked flush on the left edge with a crisp `16px` chevron icon. Quiet at rest (`opacity: 0.45`), reveals cleanly on hover/focus (`opacity: 1`). Replaces the oversized `32×96px` `stroke-width: 5` purple arrow.
2. **Unified Mode Bar + Draggable Breadcrumbs**:
   - Compact frosted capsule housing `[ 浏览模式 | 批量模式 ]` (FLIP spring pill) immediately followed by an interactive breadcrumb trail (`书签栏 / 文件夹 / 子文件夹`). Every ancestor crumb acts as a click jump target **and** an HTML5 drag-and-drop move target.
   - Desktop keeps concise hint `⌘K 命令 · 右键编辑 · 长按多选`.
3. **2-Line Cards, Folder 2×2 Mosaic & Unified Top-Right Action Pill**:
   - Bookmark and folder titles allow clean 2-line wrapping (`-webkit-line-clamp: 2`) to eliminate premature truncation.
   - Folder cards replace flat single icon boxes with an amber-tinted **2×2 mini favicon mosaic** showing up to 4 child bookmark icons (gracefully falling back to crisp folder outline when empty).
   - Card hover actions (Edit + More/Delete) unify into **one compact top-right translucent floating pill** (replacing separated top-right pencil + bottom-right solid dark delete button).
4. **Responsive Canvas & Floating Mobile Batch Dock (`<= 768px`)**:
   - Removes `body { min-width: 800px }`. Narrow viewports stack cleanly into a 2-column grid with zero horizontal overflow and `>= 44px` touch targets.
   - In Batch Mode on narrow/mobile viewports, action buttons move out of the top toolbar into a **fixed bottom-center floating frosted Batch Action Dock** (`已选 N 项` + `改名` / `移动` / `打开` / `删除` / `退出`).
5. **Redesigned Control Center Drawer**:
   - **Monochrome Linear SVG Icons** across all mode, layout, and view buttons (zero mixed emoji).
   - **2-Column Theme Swatch Cards** showing mini dual-tone canvas + accent previews with active checkmark indicator.
   - **Clean Section Separation**: `看板与布局` → `个性化主题` → `语言` → `壁纸背景` → dedicated **`标签页与工具`** (`新标签页接管状态` + `死链检测` separated cleanly from wallpaper controls).
   - **Decluttered Top-Right FAB**: Single sleek frosted Settings Gear button at rest; homepage takeover badge appears only when takeover is disabled (or inside Control Center).
6. **`Cmd/Ctrl + K` Frosted Command Palette (`<dialog>`)**:
   - Global shortcut (`Cmd+K` / `Ctrl+K`) opens a centered frosted `<dialog closedby="any">` (`max-width: 560px`) combining fuzzy bookmark search and quick commands (switch theme/layout, create folder, enter batch mode, check dead links) with full Arrow-key + `Enter` + `Esc` navigation.
7. **Preview-First Bilingual Wallpaper Manager (`#wp-manager-modal`)**:
   - Refactored to prioritize a **live mini preview banner + compact toggle/mode/clarity bar** above a spacious **thumbnail gallery grid**.
   - 100% bilingual `zh-CN` / `en` labels (zero hardcoded English defaults remaining when `zh-CN` is active).
8. **Theme-Synced Toolbar Popup (`popup.html` / `popup.css` / `popup.js`)**:
   - Shares CanvasTab's CSS custom property theme tokens (`dark`, `light`, `aurora`, `custom`) synced from `chrome.storage.local` / `localStorage`, matching Dashboard radius, typography, and frosted surface hierarchy.

## Preserved v2.4.0 Interactions & Invariants
- In-place card editing (`.inline-edit-form`) with URL validation and zero layout push.
- `350ms` left-pointer long-press radial SVG progress ring (`pointer movement > 6px` or `dragstart` cancels cleanly).
- Continuous `750ms` spring-loaded drag climbing on `.back-folder-card` and drag-to-create via `#create-folder-dialog`.
- Title-only ordered Batch Rename `<dialog>` with `batchRenameWarnSuppress` reminder toggle and `#move-items-dialog`.
- Edge `about:blank` fallback when disabling New Tab takeover, `setMainMode` scope isolation, `setTheme` live drawer sync, and `modalActiveFolderId` preservation.
