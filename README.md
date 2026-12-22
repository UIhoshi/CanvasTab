# CanvasTab: Wallpaper Canvas & Bookmark Organizer

<div align="center">
  <img src="icon128.png" width="96" alt="CanvasTab Icon"/>
  <br/>
  <strong>An aesthetic, minimal card-style browser bookmarks manager and customizable New Tab dashboard.</strong>
  <br/><br/>
  <img src="https://img.shields.io/badge/Chrome-Web%20Store-4285F4?logo=googlechrome&logoColor=white" alt="Available on Chrome Web Store"/>
  <img src="https://img.shields.io/badge/Manifest-V3-brightgreen"/>
  <img src="https://img.shields.io/badge/License-MIT-blue"/>
</div>

---

## 🆕 What’s New (v2.5.0)

- **Fluid Living UI & Zero-Flicker Transitions** — Zero-DOM-teardown in-place Batch Mode, Auto-FLIP card morphing across Card/List/Icon views and sidebar collapse, circular origin wave theme transitions, directional folder transitions, and `@starting-style` spring dialogs
- **Command Palette, Draggable Breadcrumbs & 1-Click Controls** — `Cmd/Ctrl + K` frosted Command Palette, drag-droppable ancestor breadcrumbs, inline `[ Card | List | Icon ]` quick switcher pill, 1-click Day/Night theme toggle (`Alt+T`), and keyboard shortcuts (`Alt+1/2/3`, `Alt+←` / `Backspace`)
- **Visual Polish, Responsive Mobile Dock & Theme-Synced Popup** — Refined slim sidebar edge handle, 2-line card titles, 2×2 folder favicon mosaics, unified top-right hover action capsule, redesigned monochrome-SVG Control Center with 2-column theme swatches, preview-first bilingual Wallpaper Manager with optional local Canvas adaptive accent, floating mobile Batch Action Dock (`<= 768px`), and full 9-theme synced toolbar popup
- **Offline-First & MV3 CSP Clean** — Removed external Google Fonts links in favor of offline system typography, and replaced all inline `onerror=` attributes with CSP-compliant capturing error delegation (`0` Chrome Extension CSP errors)

---

## ✨ Features

- **Card-style Visualization & Recent Visits** — Browse bookmarks in card grid, list, or icon views, plus up to 30 deduplicated Recent Visits links
- **In-Place Editing & Unified Batch Mode** — Inline title/URL editing right inside cards, right-click quick actions, and a unified Batch Mode for title-only batch renaming, moving, opening, or deleting items
- **8 Premium Themes** — Midnight Dark, Frosted Silver, Neon Aurora, Deep Ocean, Forest Green, Sunset Orange, Sakura Rose, Cyberpunk Neon (with Auto Day/Night switching)
- **Custom Wallpaper Canvas** — Upload up to 15 images with opacity control and slideshow mode

- **Multi-in-One Search** — Google, Bing, default browser search, and custom search engines
- **In-Place Folder Management** — Built-in *Back to Parent* and *New Folder* cards at every folder level, with seamless in-place drag-and-drop navigation across the sidebar tree and card grid
- **Multilingual** — 30 interface languages, including English, Simplified Chinese, Traditional Chinese, Japanese, Korean, Spanish, French, and German
- **Privacy-first local storage** — Bookmark organization and preferences stay in the browser; see [Privacy](#-privacy) for external-resource details

## 📸 Screenshots & Gallery

<table>
  <tr>
    <td align="center"><strong>Wallpaper Manager & Slideshow Controls</strong></td>
    <td align="center"><strong>Auto Day/Night Theme Mode</strong></td>
  </tr>
  <tr>
    <td><img src="screenshots/screenshot_1.png" alt="Wallpaper Manager" width="100%"/></td>
    <td><img src="screenshots/screenshot_2.png" alt="Auto Day/Night Theme" width="100%"/></td>
  </tr>
  <tr>
    <td align="center"><strong>Sidebar Context Menu & Folder Actions</strong></td>
    <td align="center"><strong>Multilingual Support (30 Languages)</strong></td>
  </tr>
  <tr>
    <td><img src="screenshots/screenshot_3.png" alt="Context Menu" width="100%"/></td>
    <td><img src="screenshots/screenshot_4.png" alt="Multilingual Support" width="100%"/></td>
  </tr>
</table>

## 🌐 Compatibility

Works on any Chromium-based browser including **Google Chrome** and **Microsoft Edge**.

## 🔒 Privacy

CanvasTab does not collect or transmit bookmark and preference data to an application backend. See [PRIVACY.md](./PRIVACY.md) for full details.

## 📦 Installation

Install [**CanvasTab** from the Chrome Web Store](https://chromewebstore.google.com/detail/canvastab-wallpaper-canva/lnknhneommhncadmclepfkhpglbbhpek?hl=zh-CN).

Or load unpacked for development:
1. Clone this repository
2. Go to `chrome://extensions`
3. Enable **Developer mode**
4. Click **Load unpacked** and select this folder

## 📄 License

MIT License © 2026 UIhoshi
