<!-- GENERATED FROM .cmap / @cmap/1 — DO NOT HAND-EDIT -->

# Invariants & Lessons (Compiled from `.cmap/overlay.jsonl` & `.cmap/errors.jsonl`)

- **`background.js::updatePopupState`**: Keep Chrome native New Tab cancel target and Edge about:blank fallback to prevent static New Tab override loops.
- **`dashboard.js::openVisualFolderInPlace`**: Preserve folder scope (currentFolderId / modalActiveFolderId) across subfolder creation and post-mutation bookmark reloads.
- **`dashboard.js::renderItems`**: Never emit inline HTML event handlers (onerror/onclick) in MV3 markup; use data-fallback-display with capturing document error delegation.
- **`dashboard.js::setMainMode`**: Update drawer-mode active states inside setMainMode() only; never reference mode inside renderItems().
- **`dashboard.js::setTheme`**: Immediately re-sync control-drawer theme button active states and keep .wallpaper-mask backed by var(--bg-primary).

## Structured Error Ledger (`.cmap/errors.jsonl`)

- **Unique Errors**: 5 | **Open**: 0 | **Resolved**: 5

### Open Errors

- None.

### Resolved Errors

| ID | Sev | Recur | Signature | Cause | Fix | Guard | Promoted |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `E0001` | `P1` | 1 | `dashboard-renderItems-out-of-scope-mode` | Drawer-mode active-state statement inserted into renderItems() instead of setMainMode() where mode identifier was out of scope | Move drawer-mode control active-state update strictly into setMainMode() | Inspect exact target function after context-sensitive edits and run minimal-DOM execution checks beyond node --check | `-` |
| `E0002` | `P1` | 1 | `edge-newtab-disable-redirect-loop` | Hard-coded chrome://new-tab-page/ failed in Edge (ERR_INVALID_URL) while edge://newtab/ re-entered static override loop | Keep Chrome native target and use about:blank fallback in Edge when New Tab takeover is disabled | Treat browser-internal New Tab URLs as behavior-specific and verify disable/re-enable in both Chrome and Edge | `-` |
| `E0003` | `P1` | 1 | `visual-folder-wrong-render-surface` | Root cards-grid handler reused for nested visual folder hierarchy rendered in modal-cards-grid (modalActiveFolderId) | Scope modal Back card, subfolder creation, and post-mutation reload refresh to modalActiveFolderId | Trace click path, render target, and state owner before modifying folder navigation or bookmark reload handlers | `-` |
| `E0004` | `P2` | 1 | `theme-drawer-sync-and-wallpaper-mask-coverage` | setTheme() did not refresh drawer active button state and .wallpaper-mask only styled dark/light/aurora themes | Sync drawer button active states immediately in setTheme() and default .wallpaper-mask color to var(--bg-primary) | Update all live surfaces rendering shared theme state and drive theme overlays from CSS custom properties | `-` |
| `E0005` | `P1` | 1 | `mv3-csp-inline-onerror-favicon` | Six dynamically rendered <img> tags (5 in dashboard.js, 1 in popup.js) used inline onerror=... attributes blocked by MV3 default CSP (script-src 'self') | Replace all 6 inline onerror= attributes with data-fallback-display and add a top-level capturing document error listener in dashboard.js and popup.js | Never emit inline HTML event handlers (onerror/onclick/onload) in MV3 markup; always use addEventListener or event delegation | `-` |
