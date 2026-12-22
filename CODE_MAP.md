# Code Map

> **Freshness:** Release `v2.5.0` (`ui-overhaul-v25`) | Updated: `2026-12-22`
>
> This is a source-backed navigation aid, not runtime proof. Re-read the named source and run the
> matching validation before making behavior claims.

## Entry Points

| Surface | Path | Entry symbol / event | Purpose |
| --- | --- | --- | --- |
| Extension manifest | `manifest.json` | `chrome_url_overrides.newtab` | Routes New Tab to `dashboard.html`. |
| Service worker | `background.js` | `runtime.onInstalled`, `action.onClicked` | Initializes New Tab state and controls toolbar-popup behavior. |
| New Tab dashboard | `dashboard.html` + `dashboard.js` | `initApp()` | Renders bookmarks, search, themes, wallpapers, and control drawer. |
| Toolbar popup | `popup.html` + `popup.js` | `initApp()` | Displays compact bookmark management and re-enables New Tab when needed. |

## Module and Symbol Ownership

| Path | Key symbols | Responsibility |
| --- | --- | --- |
| `background.js` | `updatePopupState()` | Switches the toolbar between direct dashboard launch and `popup.html`. |
| `dashboard.js` | early New Tab redirect, `loadSavedSettings()`, `setStorageItem()` | Restores and persists dashboard settings; when disabled, routes Chrome to its existing New Tab target and Edge to `about:blank` to prevent the Edge override loop. |
| `dashboard.js` | `loadBookmarksTree()`, `renderSidebar()`, `renderItems()`, `openVisualFolderInPlace()` | Reads Chrome bookmarks and renders the main bookmark surfaces in-place without popping a separate drag preview modal; every non-root folder level renders `.back-folder-card` immediately before `+ 新建文件夹` with continuous `750ms` spring-loaded drag climbing and drag-to-create folder dialog (`#create-folder-dialog`). |
| `dashboard.js` | `loadRecentVisits()`, `recordRecentVisit()`, `renderRecentVisits()` | Persists and renders up to `MAX_RECENT_VISITS` (30) recently visited bookmark links (`recentVisits`). |
| `dashboard.js` | `requestVisualDeletion()`, `handleDeleteSelectedVisualItems()`, `renderBatchModeToolbar()`, `clearBatchSelectionForNavigation()`, `attachLongPressToCard()`, `startInlineCardEdit()`, `openMoveItemsDialog()`, `openBatchRenameDialog()`, `moveMultipleItems()`, `showToast()` | Unified Browse/Batch mode bar, `350ms` long-press radial pickup highlight (stays in Browse Mode without forcing Batch/Edit mode), in-place bookmark/folder card editing, Move-To & title-only ordered Batch Rename `<dialog>`s, batch open, multi-drag move, and deletion; selection resets when navigating folder levels. |
| `dashboard.js` | `setMainMode()`, `setViewMode()`, `setTheme()`, `selectLanguage()`, `renderThemeSelector()` | Applies and persists dashboard mode, card/list/icon mode, theme, and language choices; initial restore re-syncs drawer active states, and Auto theme re-evaluates at the next local 06:00/18:00 boundary. |
| `dashboard.js` | `saveWallpaperManagerSettings()`, `applyBackgroundSettings()`, `nextSlide()` | Owns wallpaper-manager persistence and slideshow behavior. |
| `dashboard.js` | `triggerWebSearch()`, `selectSearchEngine()` | Runs browser/default/custom search flows. |
| `dashboard.js` | `setupEventListeners()`, `setupSyncListeners()`, `setupControlSurface()` | Binds dashboard DOM events, bookmark sync, and the settings drawer. |
| `dashboard.js` | `getFolderPreviewBookmarks()`, `getCurrentBreadcrumbTrail()`, `bindBreadcrumbInteractions()`, `syncMobileBatchDock()`, `updateWallpaperManagerPreview()`, `applyAdaptiveWallpaperAccent()`, `setupLivingCardEffects()`, `openCommandPalette()`, `setupV25Enhancements()`, `runFlipLayout()`, `syncBatchModeInPlace()`, `runDirectionalViewTransition()`, `navigateUpOneFolder()`, `setupV251ControlsAndShortcuts()` | v2.5.0 Living Workspace enhancements: zero-flicker in-place Batch Mode (`sameCardNode`), Auto-FLIP card morphing (`setViewMode` / sidebar toggle), circular origin wave `setTheme` View Transition, directional folder View Transitions, `@starting-style` dialogs, 1-click quick view switcher pill & day/night theme toggle FAB (`#quick-theme-toggle-btn`), keyboard shortcuts (`Alt+1/2/3`, `Alt+T`, `Alt+←` / `Backspace`), 2×2 folder mosaic, drag-droppable breadcrumbs, responsive floating mobile Batch Dock, preview-first bilingual wallpaper manager, and `Cmd/Ctrl + K` Command Palette. |
| `popup.js` | `loadBookmarksTree()`, `renderBookmarks()`, `setupEventListeners()`, `applyPopupTheme()` | Popup bookmark loading, rendering, interactions, and live theme sync from `chrome.storage.local` / `localStorage`. |

## State and Storage

| State group | Keys / owner | Notes |
| --- | --- | --- |
| Display | `theme`, `language`, `mainMode`, `viewMode`, `searchLayout`, `drawerSide`, `sidebarCollapsed` | Primarily owned by `dashboard.js`; persisted through local and Chrome storage helpers. |
| Wallpaper | `wallpaperEnabled`, `wallpaperFit`, `wallpaperOpacity`, `customBgList`, `currentBgIndex`, `slideshowEnabled`, `slideshowMode`, `slideshowIntervalSeconds` | Managed by wallpaper-manager functions in `dashboard.js`. |
| Search | `searchEngine`, `customSearchEngines` | Managed by search-selector functions in `dashboard.js`. |
| New Tab state | `isNewtabDisabled`, `onboarding_completed`, `isHomepageSet` | Shared between dashboard and `background.js`; controls popup/direct-launch behavior. Chrome restores its verified New Tab target; Edge uses a blank-page fallback because its native target re-enters the static override. |
| Batch & inline card management | `isBatchSelectionMode`, `selectedVisualItemKeys`, `visualContextTarget`, `bookmarkMutationInProgress`, `activeInlineEdit`, `currentRenderedOrder`, `batchRenameWarnSuppress` | Persistent within the current dashboard-card folder level and shared by `visual` and `manage` card views (plus `#modal-cards-grid`); selecting a different level clears selection, while a same-surface refresh retains it. `batchRenameWarnSuppress` persists in `localStorage` and `chrome.storage.local`. Toolbar popup is excluded. |

## Interfaces and Validation

| Surface | Contract | Verification |
| --- | --- | --- |
| Chrome Bookmarks API | Read, create, move, delete, and observe bookmark changes | Load unpacked extension and perform bookmark CRUD in dashboard/popup. |
| Chrome Storage API | Persists New Tab, theme, language, wallpaper, and search settings | Reload New Tab and extension; confirm retained values. |
| Wallpaper manager DOM | `wp-manager-*` controls and `wp-manager-save-btn` | Follow the completed regression checklist in `NEXT_STEPS.md` after changes. |
| Static checks | JavaScript syntax | `node --check background.js`, `node --check dashboard.js`, `node --check popup.js` |
| Cross-browser New Tab cancellation | `isNewtabDisabled` → Chrome native target / Edge blank fallback | Reload unpacked extension; test Ctrl+T with takeover enabled and disabled in Edge and Chrome. |
| Card editing, context menu & batch mode | `.visual-delete-corner`, `.edit-card-btn`, `.inline-edit-form`, `.long-press-ring-overlay`, `.back-folder-card`, `.spring-load-ring`, `batch-mode-toolbar`, `#move-items-dialog`, `#batch-rename-dialog`, `#create-folder-dialog`, `#canvastab-toast` | Verify unified `.back-folder-card` placement before `+ 新建文件夹` with hidden top back buttons; drag-to-create folder dialog & move; `750ms` continuous spring-load parent climbing; in-place title+URL editing with URL validation; `350ms` long-press radial loading ring & drag cancellation; unified segmented `[Browse \| Batch]` bar; Move-To dialog & multi-drag; Batch Rename warning (`每次提醒` / `仅提醒这次`), original-order numbering, and URL preservation; context menu across both `visual` and `manage` modes; `Escape` priority inside folder modal; and zero edits to `popup.*`. |

## Known Gaps

- None currently open for MV3 CSP inline event handlers (all 6 inline `onerror=` favicon attributes were replaced with capturing `error` delegation via `data-fallback-display`).
