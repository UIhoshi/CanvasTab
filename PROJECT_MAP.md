# Project Map

## L1 — Entry & Surface

- **Manifest:** `manifest.json` (Manifest V3; New Tab override: `dashboard.html`).
- **User surfaces:** New Tab dashboard (`dashboard.html`) and toolbar popup (`popup.html`).
- **Primary docs:** `README.md`, `PRIVACY.md`, `NEXT_STEPS.md`, and `CODE_MAP.md`.

## L2 — Flow & Lifecycle

- **Service-worker flow:** `background.js` handles installation, toolbar-popup state, and New Tab navigation actions.
- **Dashboard flow:** `dashboard.js` loads and manages bookmarks, searches, themes, languages, wallpapers, settings, unified browse/batch mode controls, long-press radial selection, in-place card editing (title + URL), context-menu actions, and batch move/rename/open/delete across both `visual` and `manage` dashboard surfaces and folder modals.
- **Popup flow:** `popup.js` provides a compact bookmark view and opens the dashboard.
- **Wallpaper regression:** user-reported real Chrome verification completed; retain `NEXT_STEPS.md` for deferred post-release work.

## L3 — Control & Verification

- **Permissions:** `bookmarks`, `favicon`, `search`, and `storage`, declared in `manifest.json`.
- **Static checks:** `node --check background.js`, `node --check dashboard.js`, `node --check popup.js`.
- **Runtime check:** load unpacked in Chrome and execute the regression checklist in `NEXT_STEPS.md`.
- **Card editing & batch management:** Both `visual` and `manage` card surfaces (plus `#modal-cards-grid`) unify `← 返回上一级` as the card immediately preceding `+ 新建文件夹` (hiding top back buttons), enter/exit folders in-place on click or drag-hover (`openVisualFolderInPlace` / `selectFolder`, without popping a separate preview modal overlay), support dragging onto `+ 新建文件夹` to create+move via `#create-folder-dialog` and dragging onto `← 返回上一级` for continuous `750ms` spring-loaded parent climbing, show a non-intrusive `350ms` radial pickup highlight on long-press without forcing Batch/Edit mode, and provide a compact segmented Browse/Batch mode bar, Windows-style in-place card editing (URL-validated), Move-To folder picker `<dialog>`, title-only Batch Rename `<dialog>` (preserving original sequence + `batchRenameWarnSuppress` reminder preference), multi-drag move, batch open, and confirmation-gated deletion.
- **Active role & spec:** Lead Role `[2] UI/UX Creative Design Director & Frontend Craftsman` (`bookmark-edit-batch-ux`, `DESIGN.md`).

## L4 — Base & Dependencies

- **Runtime:** Chromium Manifest V3 extension APIs and browser local/chrome storage.
- **Dependencies:** no package manager or bundled third-party JavaScript dependencies.
- **External resources:** Google Fonts is loaded by the dashboard and popup; see `PRIVACY.md`.

## Unconfirmed Points

- [ ] Favicon error fallback behavior under the extension's default CSP.
