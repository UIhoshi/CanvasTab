# CanvasTab Project Instructions

CanvasTab is a Manifest V3 Chrome/Edge extension with vanilla HTML, CSS, and JavaScript.

## Entry points

- `manifest.json` declares the service worker and New Tab override.
- `background.js` is the service worker.
- `dashboard.html` / `dashboard.js` / `dashboard.css` provide the New Tab dashboard.
- `popup.html` / `popup.js` / `popup.css` provide the toolbar popup.

## Local checks

- JavaScript syntax: `node --check background.js`, `node --check dashboard.js`, and `node --check popup.js`.
- Runtime regression: load the unpacked extension in Chrome and complete `NEXT_STEPS.md` before closing wallpaper-manager work.

## Project boundaries

- Keep the extension dependency-free unless a change is explicitly approved.
- Update `PROJECT_MAP.md` with structural, permission, or validation-command changes.
- Update `CODE_MAP.md` with affected entrypoints, key functions, state/storage, interface/event,
  or validation-navigation changes.
- Record material, resolved failures in `.learnings/ERRORS.md` without secrets or raw logs.

## AgentLogic Governance

- **Standard:** `AgentLogic V7.1.5` (`@cmap/1` machine-native governance).
- **Causal ledger:** `.cmap/causal.jsonl` (append-only project causality; verify with `causal-ledger.js check --project . --git-diff --strict`).
- **Error ledger:** `.cmap/errors.jsonl` (machine-native resolved/open lessons mirrored with `.learnings/ERRORS.md`).
- **Invariants & experience packs:** `.cmap/overlay.jsonl` and `.cmap/exp/`.
- **On-demand Markdown views:** compile human-readable views into `.cmap/rendered-md/` via `cmap.js render-md --root .` without overwriting curated `PROJECT_MAP.md` or `CODE_MAP.md`.
