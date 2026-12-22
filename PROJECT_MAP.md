# Project Map

## L1 — Entry & Surface

- **Manifest:** `manifest.json` (Manifest V3; New Tab override: `dashboard.html`).
- **User surfaces:** New Tab dashboard (`dashboard.html`) and toolbar popup (`popup.html`).
- **Primary docs:** `README.md`, `LICENSE`, `PRIVACY.md`, `NEXT_STEPS.md`, and `CODE_MAP.md`.

## L2 — Flow & Lifecycle

- **Service-worker flow:** `background.js` handles installation, toolbar-popup state, and New Tab navigation actions.
- **Dashboard flow:** `dashboard.js` loads and manages bookmarks, searches, themes, languages, wallpapers, settings, unified browse/batch mode controls, long-press radial selection, in-place card editing (title + URL), context-menu actions, and batch move/rename/open/delete across both `visual` and `manage` dashboard surfaces and folder modals.
- **Popup flow:** `popup.js` provides a compact bookmark view and opens the dashboard.
- **Wallpaper regression:** user-reported real Chrome verification completed; retain `NEXT_STEPS.md` for deferred post-release work.

## L3 — Control & Verification

- **Permissions:** `bookmarks`, `favicon`, `search`, and `storage`, declared in `manifest.json`.
- **Static checks:** `node --check background.js`, `node --check dashboard.js`, `node --check popup.js`.
- **Runtime check:** load unpacked in Chrome and execute the regression checklist in `NEXT_STEPS.md`.
- **Card editing & batch management:** Both `visual` and `manage` card surfaces (plus `#modal-cards-grid`) unify `← 返回上一级` as the card immediately preceding `+ 新建文件夹` (hiding top back buttons), enter/exit folders in-place on click or drag-hover (`openVisualFolderInPlace` / `selectFolder`, without popping a separate preview modal overlay), support dragging onto `+ 新建文件夹` to create+move via `#create-folder-dialog` and dragging onto `← 返回上一级` for continuous `750ms` spring-loaded parent climbing, show a non-intrusive `350ms` radial pickup highlight on long-press without forcing Batch/Edit mode, and provide a compact segmented Browse/Batch mode bar with FLIP sliding pill, drag-droppable breadcrumbs, responsive floating mobile Batch Action Dock (`<= 768px`), Windows-style in-place card editing (URL-validated), Move-To folder picker `<dialog>`, title-only Batch Rename `<dialog>` (preserving original sequence + `batchRenameWarnSuppress` reminder preference), multi-drag move, batch open, and confirmation-gated deletion.
- **v2.5.0 Living Workspace UI:** Offline-first system font stack (Google Fonts removed from `dashboard.html` and `popup.html`), GPU-composited transitions (zero `transition: all`), zero-flicker in-place Batch Mode sync (DOM nodes preserved), Auto-FLIP card morphing on view-mode & sidebar switches, circular origin wave `setTheme` View Transition + 1-click day/night FAB (`#quick-theme-toggle-btn`), inline FLIP quick view switcher pill, directional folder View Transitions, `@starting-style` native `<dialog>` spring transitions, keyboard shortcuts (`Alt+1/2/3`, `Alt+T`, `Alt+←`/`Backspace`), ambient aurora backdrop, subtle `.sidebar-toggle` edge handle, 2-line card titles, 2×2 folder favicon mosaic (with single-icon fallback), unified top-right `.card-action-pill`, pointer specular rim + restrained micro-tilt (`<= 1.5deg`), `Cmd/Ctrl + K` `#command-palette-dialog`, redesigned Control Center (monochrome linear SVGs, 2-col dual-tone theme swatches, separated `标签页与工具`), preview-first bilingual `#wp-manager-modal` with optional local Canvas dominant-color accent extraction, and live theme-synced `popup.*`.
- **Active role & spec:** Lead Role `[2] UI/UX Creative Design Director & Frontend Craftsman` (`ui-overhaul-v25`, `DESIGN.md`).
- **Governance:** `AgentLogic V7.1.5` machine-native governance mounted under `.cmap/` (`.cmap/causal.jsonl`, `.cmap/errors.jsonl`, `.cmap/overlay.jsonl`, and `.cmap/rendered-md/`).

## L4 — Base & Dependencies

- **Runtime:** Chromium Manifest V3 extension APIs and browser local/chrome storage.
- **Dependencies:** no package manager or bundled third-party JavaScript dependencies.
- **External resources:** None at runtime; offline system font stack is used across dashboard and popup (Google Fonts `<link>` removed in `v2.5.0`). See `PRIVACY.md`.

## Unconfirmed Points

- [x] Favicon error fallback behavior under the extension's default CSP (resolved in `v2.5.0`: all inline `onerror=` attributes replaced with `data-fallback-display` + top-level capturing `error` delegation in `dashboard.js` and `popup.js`).
