// 早期重定向判定：Chrome 使用已验证的 chrome://new-tab-page/。
// Edge 的 edge://newtab/ 会再次命中静态覆盖而形成循环，因此禁用界面时降级为 about:blank。
(() => {
  const urlParams = new URLSearchParams(window.location.search);
  if (localStorage.getItem('isNewtabDisabled') === 'true' && !urlParams.has('mode')) {
    if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.update) {
      const isEdge = /Edg\//.test(navigator.userAgent);
      chrome.tabs.update({ url: isEdge ? 'about:blank' : 'chrome://new-tab-page/' });
    }
  }
})();

// HTML 字符转义辅助函数，防止 XSS 注入漏洞
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ================= 状态持久化底层存储辅助函数 =================
function setStorageItem(key, value) {
  localStorage.setItem(key, value);
  // 直接写入 chrome.storage.local
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    const data = {};
    data[key] = value;
    chrome.storage.local.set(data);
  }
  // 同时通过 service worker 中转写入（双保险）
  if (key === 'isHomepageSet' && typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.sendMessage) {
    chrome.runtime.sendMessage({ action: 'setHomepageState', value: value }).catch(() => {});
  }
}

// ================= 语言国际化系统 (i18n) =================
const i18n = {
  "en": {
    "ctxAdd": "Create Subfolder",
    "ctxRename": "Rename Folder",
    "ctxDelete": "Delete Folder",
    "appName": "📌 CanvasTab Bookmarks",
    "manageMode": "🗃️ Manage",
    "visualMode": "🎨 Visual",
    "viewCard": "🎴 Card",
    "viewList": "📝 List",
    "viewIcon": "📱 Icon",
    "searchPlaceholder": "Search bookmarks, links or folders...",
    "loadingFolders": "Loading folders...",
    "versionTag": "v2.5.0 | Wallpaper Slideshow",
    "allBookmarks": "All Bookmarks",
    "folderStatsAll": "Total of {count} bookmark links collected",
    "folderStatsFolder": "Contains {folders} folders, {links} links",
    "folderStatsVisual": "Visual Mode | {folders} folders, {links} links",
    "emptyState": "No subfolders or bookmark links found here~",
    "modalFolderTitle": "Folder Content",
    "folderCardCount": "{count} items",
    "statsSearch": "Search | Found {folders} folders, {links} links",
    "tooltipBack": "Back to parent",
    "tooltipClose": "Close modal",
    "drawerTitle": "Control Center",
    "secMode": "Dashboard Mode",
    "secModeDesc": "Switch between simplified manager and borderless visual dashboard",
    "secLayout": "Search Bar Layout",
    "secLayoutDesc": "Adjust search box position and dashboard visibility",
    "layoutGoogleVisual": "Search + Dashboard",
    "layoutGoogleCollapse": "Search + Drawer",
    "layoutPureVisual": "Classic Bookmark Bar",
    "secView": "Bookmark Style",
    "secViewDesc": "Switch bookmark card grid layout",
    "secTheme": "Personalized Theme",
    "secThemeDesc": "Select global system color theme",
    "secLang": "Language",
    "secWallpaper": "Wallpaper Background Settings",
    "wallpaperDrawerDesc": "Toggles, display modes, clarity, and slideshow settings are managed in the gallery.",
    "btnUploadBg": "Upload Wallpaper",
    "btnManageBg": "Manage Gallery",
    "newtabStatusLabel": "New Tab State",
    "btnHomepageReset": "Restore Header Button",
    "btnNewtabToggle": "Restore Default New Tab",
    "btnDeadLink": "Dead Link Checker",
    "btnCreateFolder": "New Folder",
    "brandLogoSubtitle": "Browser Bookmark Canvas",
    "googleVoiceTitle": "Voice Search",
    "googleLensTitle": "Search by Image",
    "googleAiModeText": "AI Mode",
    "googleAiModeTitle": "Toggle display mode",
    "btnNewtabToggleEnable": "Enable CanvasTab New Tab",
    "newtabActiveNormal": "New Tab Enabled",
    "newtabActiveHover": "Disable",
    "newtabActiveTitle": "Click to restore system default New Tab page",
    "newtabInactiveText": "Enable New Tab",
    "newtabInactiveTitle": "Enable CanvasTab as your New Tab page",
    "newtabStatusActive": "Taken over by CanvasTab",
    "newtabStatusInactive": "System Default New Tab",
    "theme_dark": "Midnight Dark",
    "theme_light": "Light Glass",
    "theme_aurora": "Neon Aurora",
    "theme_ocean": "Deep Ocean",
    "theme_forest": "Forest Green",
    "theme_sunset": "Sunset Orange",
    "theme_sakura": "Sakura Rose",
    "theme_cyberpunk": "Cyberpunk Neon",
    "theme_auto": "Auto (Day/Night)"
  },
  "zh-CN": {
    "ctxAdd": "新建子文件夹",
    "ctxRename": "重命名文件夹",
    "ctxDelete": "删除此文件夹",
    "appName": "📌 CanvasTab 浏览器书签画布",
    "manageMode": "🗃️ 极简管理",
    "visualMode": "🎨 无界视觉",
    "viewCard": "🎴 卡片",
    "viewList": "📝 列表",
    "viewIcon": "📱 图标",
    "searchPlaceholder": "搜索书签、链接或关键词...",
    "loadingFolders": "加载文件夹中...",
    "versionTag": "v2.5.0 | 幻灯壁纸版",
    "allBookmarks": "所有书签",
    "folderStatsAll": "共收录了 {count} 个网页链接",
    "folderStatsFolder": "包含 {folders} 个子目录，{links} 个网页链接",
    "folderStatsVisual": "看板视角 | 共有 {folders} 个主要文件夹，{links} 个直属链接",
    "emptyState": "这里没有找到任何子文件夹或书签链接~",
    "modalFolderTitle": "文件夹内容",
    "folderCardCount": "{count} 个对象",
    "statsSearch": "搜索视图 | 找到 {folders} 个文件夹，{links} 个网页链接",
    "tooltipBack": "返回上一级",
    "tooltipClose": "关闭弹窗",
    "drawerTitle": "控制中心",
    "secMode": "看板工作模式",
    "secModeDesc": "切换极简管理与无界视觉模式",
    "secLayout": "搜索框排版",
    "secLayoutDesc": "调整搜索栏在看板中的位置与展开状态",
    "layoutGoogleVisual": "搜索框 + 书签看板",
    "layoutGoogleCollapse": "搜索框 + 抽屉式侧栏",
    "layoutPureVisual": "经典书签栏导航",
    "secView": "书签展示风格",
    "secViewDesc": "切换书签网格的排版视图",
    "secTheme": "个性化主题配色",
    "secThemeDesc": "选择系统的全局配色主题",
    "secLang": "多国语言",
    "secWallpaper": "壁纸背景设置",
    "wallpaperDrawerDesc": "壁纸开关、展示模式、清晰度和播放设置统一在背景库管理。",
    "btnUploadBg": "上传背景图",
    "btnManageBg": "管理背景库",
    "newtabStatusLabel": "新标签页状态",
    "btnHomepageReset": "恢复显示顶部按钮",
    "btnNewtabToggle": "恢复浏览器原生新标签页",
    "btnDeadLink": "死链检测",
    "btnCreateFolder": "新建文件夹",
    "brandLogoSubtitle": "浏览器书签画布",
    "googleVoiceTitle": "语音搜索",
    "googleLensTitle": "图像搜索",
    "googleAiModeText": "AI 模式",
    "googleAiModeTitle": "切换展示模式",
    "btnNewtabToggleEnable": "开启 CanvasTab 新标签页",
    "newtabActiveNormal": "新标签页已开启",
    "newtabActiveHover": "取消接管",
    "newtabActiveTitle": "点击恢复使用浏览器默认新标签页",
    "newtabInactiveText": "开启新标签页",
    "newtabInactiveTitle": "开启 CanvasTab 接管浏览器新标签页",
    "newtabStatusActive": "已由 CanvasTab 接管",
    "newtabStatusInactive": "系统默认新标签页",
    "theme_dark": "极夜暗黑",
    "theme_light": "晨曦明亮",
    "theme_aurora": "极光流彩",
    "theme_ocean": "深海幽蓝",
    "theme_forest": "森野绿意",
    "theme_sunset": "落日余晖",
    "theme_sakura": "樱色浪漫",
    "theme_cyberpunk": "赛博朋克",
    "theme_auto": "日夜自动"
  },
  "zh-TW": {
    "ctxAdd": "新建子資料夾",
    "ctxRename": "重新命名資料夾",
    "ctxDelete": "刪除此資料夾",
    "appName": "📌 CanvasTab 瀏覽器書籤畫布",
    "manageMode": "🗃️ 極簡管理",
    "visualMode": "🎨 無界視覺",
    "viewCard": "🎴 卡片",
    "viewList": "📝 列表",
    "viewIcon": "📱 圖標",
    "searchPlaceholder": "搜尋書籤、連結或關鍵詞...",
    "loadingFolders": "載入資料夾中...",
    "versionTag": "v2.5.0 | 幻燈壁紙版",
    "allBookmarks": "所有書籤",
    "folderStatsAll": "共收錄了 {count} 個網頁連結",
    "folderStatsFolder": "包含 {folders} 個子目錄，{links} 個網頁連結",
    "folderStatsVisual": "看板視角 | 共有 {folders} 個主要資料夾，{links} 個直屬連結",
    "emptyState": "這裡沒有找到任何子資料夾或書籤連結~",
    "modalFolderTitle": "資料夾內容",
    "folderCardCount": "{count} 個對象",
    "statsSearch": "搜尋視圖 | 找到 {folders} 個資料夾，{links} 個網頁連結",
    "tooltipBack": "返回上一級",
    "tooltipClose": "關閉彈窗",
    "drawerTitle": "控制中心",
    "secMode": "看板工作模式",
    "secModeDesc": "切換極簡管理與無界視覺模式",
    "secLayout": "搜尋框排版",
    "secLayoutDesc": "調整搜尋欄在看板中的位置與展開狀態",
    "layoutGoogleVisual": "搜尋框 + 書籤看板",
    "layoutGoogleCollapse": "搜尋框 + 抽屜式側欄",
    "layoutPureVisual": "經典書籤欄導航",
    "secView": "書籤展示風格",
    "secViewDesc": "切換書籤網格的排版視圖",
    "secTheme": "個性化主題配色",
    "secThemeDesc": "選擇系統的全局配色主題",
    "secLang": "多國語言",
    "secWallpaper": "壁紙背景設置",
    "wallpaperDrawerDesc": "壁紙開關、展示模式、清晰度和播放設置統一在背景庫管理。",
    "btnUploadBg": "上傳背景圖",
    "btnManageBg": "管理背景庫",
    "newtabStatusLabel": "新分頁狀態",
    "btnHomepageReset": "恢復顯示頂部按鈕",
    "btnNewtabToggle": "恢復瀏覽器原生新分頁",
    "btnDeadLink": "死鏈檢測",
    "btnCreateFolder": "新建資料夾",
    "brandLogoSubtitle": "瀏覽器書籤畫布",
    "googleVoiceTitle": "語音搜尋",
    "googleLensTitle": "圖像搜尋",
    "googleAiModeText": "AI 模式",
    "googleAiModeTitle": "切換展示模式",
    "btnNewtabToggleEnable": "開啟 CanvasTab 新分頁",
    "newtabActiveNormal": "新分頁已開啟",
    "newtabActiveHover": "取消接管",
    "newtabActiveTitle": "點擊恢復使用瀏覽器預設新分頁",
    "newtabInactiveText": "開啟新分頁",
    "newtabInactiveTitle": "開啟 CanvasTab 接管瀏覽器新分頁",
    "newtabStatusActive": "已由 CanvasTab 接管",
    "newtabStatusInactive": "系統預設新分頁",
    "theme_dark": "極夜暗黑",
    "theme_light": "晨曦明亮",
    "theme_aurora": "極光流彩",
    "theme_ocean": "深海幽藍",
    "theme_forest": "森野綠意",
    "theme_sunset": "落日餘暉",
    "theme_sakura": "櫻色浪漫",
    "theme_cyberpunk": "賽博朋克",
    "theme_auto": "日夜自動"
  },
  "es": {
    "ctxAdd": "Crear subcarpeta",
    "ctxRename": "Renombrar carpeta",
    "ctxDelete": "Eliminar carpeta",
    "appName": "📌 Marcadores Visuales",
    "manageMode": "🗃️ Gestión",
    "visualMode": "🎨 Visual",
    "viewCard": "🎴 Tarjetas",
    "viewList": "📝 Lista",
    "viewIcon": "📱 Iconos",
    "searchPlaceholder": "Buscar marcadores, enlaces o carpetas...",
    "loadingFolders": "Cargando carpetas...",
    "versionTag": "v2.5.0 | Presentación de fondo",
    "allBookmarks": "Todos los marcadores",
    "folderStatsAll": "Total de {count} enlaces recopilados",
    "folderStatsFolder": "Contiene {folders} carpetas, {links} enlaces",
    "folderStatsVisual": "Vista Visual | {folders} carpetas, {links} enlaces",
    "emptyState": "No se encontraron subcarpetas o marcadores aquí~",
    "modalFolderTitle": "Contenido de la carpeta",
    "folderCardCount": "{count} elementos",
    "statsSearch": "Búsqueda | Encontrado {folders} carpetas, {links} enlaces",
    "tooltipBack": "Volver al padre",
    "tooltipClose": "Cerrar ventana",
    "drawerTitle": "Centro de control",
    "secMode": "Modo del panel",
    "secModeDesc": "Cambiar entre administrador simplificado y visual sin bordes",
    "secLayout": "Posición de búsqueda",
    "secLayoutDesc": "Ajustar la posición de la barra de búsqueda y visibilidad del panel",
    "layoutGoogleVisual": "Búsqueda + Panel",
    "layoutGoogleCollapse": "Búsqueda + Cajón",
    "layoutPureVisual": "Barra clásica de marcadores",
    "secView": "Estilo de marcadores",
    "secViewDesc": "Cambiar la disposición de la cuadrícula de marcadores",
    "secTheme": "Tema personalizado",
    "secThemeDesc": "Seleccionar el color de tema global del sistema",
    "secLang": "Idioma",
    "secWallpaper": "Ajustes del fondo de pantalla",
    "wallpaperDrawerDesc": "Toggles, modos, claridad y presentación se gestionan en la galería.",
    "btnUploadBg": "Subir fondo de pantalla",
    "btnManageBg": "Gestionar galería",
    "newtabStatusLabel": "Estado de Nueva Pestaña",
    "btnHomepageReset": "Restaurar Botón Superior",
    "btnNewtabToggle": "Restaurar Nueva Pestaña Predeterminada",
    "btnDeadLink": "Verificador de enlaces rotos",
    "btnCreateFolder": "Nueva carpeta",
    "brandLogoSubtitle": "Lienzo de marcadores del navegador",
    "googleVoiceTitle": "Búsqueda por voz",
    "googleLensTitle": "Búsqueda por imagen",
    "googleAiModeText": "Modo IA",
    "googleAiModeTitle": "Alternar modo de pantalla",
    "btnNewtabToggleEnable": "Habilitar CanvasTab Nueva Pestaña",
    "newtabActiveNormal": "Nueva pestaña activada",
    "newtabActiveHover": "Desactivar",
    "newtabActiveTitle": "Haga clic para restaurar la página de nueva pestaña predeterminada",
    "newtabInactiveText": "Habilitar nueva pestaña",
    "newtabInactiveTitle": "Habilitar CanvasTab como su página de nueva pestaña",
    "newtabStatusActive": "Controlado por CanvasTab",
    "newtabStatusInactive": "Nueva pestaña predeterminada",
    "theme_dark": "Oscuro de Medianoche",
    "theme_light": "Vidrio Claro",
    "theme_aurora": "Aurora de Neón",
    "theme_ocean": "Océano Profundo",
    "theme_forest": "Bosque Verde",
    "theme_sunset": "Naranja Atardecer",
    "theme_sakura": "Rosa de Sakura",
    "theme_cyberpunk": "Neón Cyberpunk",
    "theme_auto": "Auto (Día/Noche)"
  },
  "ja": {
    "ctxAdd": "新規サブフォルダ",
    "ctxRename": "フォルダ名の変更",
    "ctxDelete": "フォルダの削除",
    "appName": "📌 ビジュアルブックマーク",
    "manageMode": "🗃️ 管理モード",
    "visualMode": "🎨 ビジュアル",
    "viewCard": "🎴 カード",
    "viewList": "📝 リスト",
    "viewIcon": "📱 アイコン",
    "searchPlaceholder": "ブックマーク、リンク、フォルダを検索...",
    "loadingFolders": "フォルダを読み込み中...",
    "versionTag": "v2.5.0 | スライドショー背景",
    "allBookmarks": "すべてのブックマーク",
    "folderStatsAll": "合計 {count} 個のリンクが登録されています",
    "folderStatsFolder": "内訳: {folders} フォルダ、{links} リンク",
    "folderStatsVisual": "ビジュアル表示 | {folders} 主要フォルダ、{links} リンク",
    "emptyState": "サブフォルダまたはブックマークが見つかりません~",
    "modalFolderTitle": "フォルダのコンテンツ",
    "folderCardCount": "{count} 個の項目",
    "statsSearch": "検索結果 | {folders} フォルダ、{links} リンクを発見",
    "tooltipBack": "親フォルダへ戻る",
    "tooltipClose": "閉じる",
    "drawerTitle": "コントロールセンター",
    "secMode": "ダッシュボードモード",
    "secModeDesc": "シンプルな管理画面と境界線のないビジュアルボードを切り替え",
    "secLayout": "検索バーの配置",
    "secLayoutDesc": "検索ボックスの位置とボードの表示/非表示を調整",
    "layoutGoogleVisual": "検索 + ボード",
    "layoutGoogleCollapse": "検索 + 引き出し",
    "layoutPureVisual": "クラシックブックマークバー",
    "secView": "表示スタイル",
    "secViewDesc": "ブックマークカードのレイアウトを切り替え",
    "secTheme": "テーマカラー",
    "secThemeDesc": "システムの全体テーマカラーを選択",
    "secLang": "言語設定",
    "secWallpaper": "壁紙背景の設定",
    "wallpaperDrawerDesc": "壁紙の有効化、表示モード、透過率、自動切り替えはギャラリーで設定します。",
    "btnUploadBg": "壁紙をアップロード",
    "btnManageBg": "ギャラリーの管理",
    "newtabStatusLabel": "新しいタブの状態",
    "btnHomepageReset": "ヘッダーボタンを復元",
    "btnNewtabToggle": "デフォルトの新しいタブに戻す",
    "btnDeadLink": "リンク切れチェッカー",
    "btnCreateFolder": "新規フォルダ",
    "brandLogoSubtitle": "ブラウザブックマークキャンバス",
    "googleVoiceTitle": "音声検索",
    "googleLensTitle": "画像で検索",
    "googleAiModeText": "AIモード",
    "googleAiModeTitle": "表示モードを切り替える",
    "btnNewtabToggleEnable": "CanvasTab 新しいタブを有効にする",
    "newtabActiveNormal": "新しいタブが有効",
    "newtabActiveHover": "無効化",
    "newtabActiveTitle": "クリックしてデフォルトの新しいタブページに戻す",
    "newtabInactiveText": "新しいタブを有効にする",
    "newtabInactiveTitle": "CanvasTab を新しいタブページとして有効にする",
    "newtabStatusActive": "CanvasTab が接管中",
    "newtabStatusInactive": "システムデフォルトの新しいタブ",
    "theme_dark": "ミッドナイトダーク",
    "theme_light": "ライトグラス",
    "theme_aurora": "ネオンオーロラ",
    "theme_ocean": "ディープオーシャン",
    "theme_forest": "フォレストグリーン",
    "theme_sunset": "サンセットオレンジ",
    "theme_sakura": "サクラローズ",
    "theme_cyberpunk": "サイバーパンクネオン",
    "theme_auto": "自動 (昼/夜)"
  },
  "ko": {
    "ctxAdd": "새 하위 폴더 생성",
    "ctxRename": "폴더 이름 바꾸기",
    "ctxDelete": "폴더 삭제",
    "appName": "📌 비주얼 북마크",
    "manageMode": "🗃️ 관리 모드",
    "visualMode": "🎨 비주얼",
    "viewCard": "🎴 카드",
    "viewList": "📝 목록",
    "viewIcon": "📱 아이콘",
    "searchPlaceholder": "북마크, 링크 또는 폴더 검색...",
    "loadingFolders": "폴더 로드 중...",
    "versionTag": "v2.5.0 | 슬라이드쇼 배경",
    "allBookmarks": "모든 북마크",
    "folderStatsAll": "총 {count}개의 북마크 링크 수집됨",
    "folderStatsFolder": "{folders}개 폴더, {links}개 링크 포함",
    "folderStatsVisual": "비주얼 모드 | {folders}개 폴더, {links}개 링크",
    "emptyState": "하위 폴더나 북마크 링크가 없습니다~",
    "modalFolderTitle": "폴더 내용",
    "folderCardCount": "{count}개 항목",
    "statsSearch": "검색 | {folders}개 폴더, {links}개 링크 발견",
    "tooltipBack": "이전으로",
    "tooltipClose": "닫기",
    "drawerTitle": "제어 센터",
    "secMode": "대시보드 모드",
    "secModeDesc": "간편 관리 모드와 테두리 없는 비주얼 대시보드 간 전환",
    "secLayout": "검색바 레이아웃",
    "secLayoutDesc": "검색창 위치 및 대시보드 표시 상태 설정",
    "layoutGoogleVisual": "검색 + 대시보드",
    "layoutGoogleCollapse": "검색 + 슬라이드바",
    "layoutPureVisual": "클래식 북마크바",
    "secView": "북마크 스타일",
    "secViewDesc": "북마크 카드 그리드 레이아웃 전환",
    "secTheme": "개인화 테마",
    "secThemeDesc": "시스템 글로벌 색상 테마 선택",
    "secLang": "언어",
    "secWallpaper": "배경 화면 설정",
    "wallpaperDrawerDesc": "배경 활성화, 표시 모드, 투명도 및 슬라이드쇼 설정은 갤러리에서 관리됩니다.",
    "btnUploadBg": "배경 업로드",
    "btnManageBg": "갤러리 관리",
    "newtabStatusLabel": "새 탭 페이지 상태",
    "btnHomepageReset": "헤더 버튼 복원",
    "btnNewtabToggle": "기본 새 탭으로 복구",
    "btnDeadLink": "데드 링크 체크",
    "btnCreateFolder": "새 폴더",
    "brandLogoSubtitle": "브라우저 북마크 캔버스",
    "googleVoiceTitle": "음성 검색",
    "googleLensTitle": "이미지 검색",
    "googleAiModeText": "AI 모드",
    "googleAiModeTitle": "화면 모드 전환",
    "btnNewtabToggleEnable": "CanvasTab 새 탭 활성화",
    "newtabActiveNormal": "새 탭 활성화됨",
    "newtabActiveHover": "비활성화",
    "newtabActiveTitle": "클릭하여 기본 새 탭 페이지로 복원",
    "newtabInactiveText": "새 탭 활성화",
    "newtabInactiveTitle": "CanvasTab을 새 탭 페이지로 설정",
    "newtabStatusActive": "CanvasTab이 제어 중",
    "newtabStatusInactive": "시스템 기본 새 탭",
    "theme_dark": "미드나잇 다크",
    "theme_light": "라이트 글래스",
    "theme_aurora": "네온 오로라",
    "theme_ocean": "딥 오션",
    "theme_forest": "포레스트 그린",
    "theme_sunset": "선셋 오렌지",
    "theme_sakura": "사쿠라 로즈",
    "theme_cyberpunk": "사이버펑크 네온",
    "theme_auto": "자동 (주간/야간)"
  },
  "fr": {
    "ctxAdd": "Créer un sous-dossier",
    "ctxRename": "Renommer le dossier",
    "ctxDelete": "Supprimer le dossier",
    "appName": "📌 Signets Visuels",
    "manageMode": "🗃️ Gestion",
    "visualMode": "🎨 Visuel",
    "viewCard": "🎴 Cartes",
    "viewList": "📝 Liste",
    "viewIcon": "📱 Icônes",
    "searchPlaceholder": "Rechercher des favoris, liens ou dossiers...",
    "loadingFolders": "Chargement des dossiers...",
    "versionTag": "v2.5.0 | Diaporama",
    "allBookmarks": "Tous les signets",
    "folderStatsAll": "Total de {count} liens collectés",
    "folderStatsFolder": "Contient {folders} dossiers, {links} liens",
    "folderStatsVisual": "Mode Visuel | {folders} dossiers, {links} liens",
    "emptyState": "Aucun sous-dossier ou signet trouvé ici~",
    "modalFolderTitle": "Contenu du dossier",
    "folderCardCount": "{count} éléments",
    "statsSearch": "Recherche | {folders} dossiers, {links} liens trouvés",
    "tooltipBack": "Retour",
    "tooltipClose": "Fermer",
    "drawerTitle": "Centre de Contrôle",
    "secMode": "Mode de Tableau de Bord",
    "secModeDesc": "Basculez entre gestionnaire simplifié et visuel sans bordure",
    "secLayout": "Disposition de Recherche",
    "secLayoutDesc": "Ajuster la position de recherche et la visibilité du panneau",
    "layoutGoogleVisual": "Recherche + Panneau",
    "layoutGoogleCollapse": "Recherche + Tiroir",
    "layoutPureVisual": "Barre de Favoris Classique",
    "secView": "Style de Favoris",
    "secViewDesc": "Changer la disposition de la grille des favoris",
    "secTheme": "Thème Personnalisé",
    "secThemeDesc": "Sélectionner le thème de couleur global du système",
    "secLang": "Langue",
    "secWallpaper": "Paramètres de Fond d'Écran",
    "wallpaperDrawerDesc": "L'affichage, les modes, la clarté et le diaporama se gèrent dans la galerie.",
    "btnUploadBg": "Téléverser Fond",
    "btnManageBg": "Gérer la Galerie",
    "newtabStatusLabel": "État du Nouvel Onglet",
    "btnHomepageReset": "Restaurer le Bouton d'En-tête",
    "btnNewtabToggle": "Restaurer le Nouvel Onglet par Diaporama",
    "btnDeadLink": "Vérificateur de Liens Morts",
    "btnCreateFolder": "Nouveau Dossier",
    "brandLogoSubtitle": "Canevas de Favoris de Navigateur",
    "googleVoiceTitle": "Recherche vocale",
    "googleLensTitle": "Recherche par image",
    "googleAiModeText": "Mode IA",
    "googleAiModeTitle": "Basculer le mode d'affichage",
    "btnNewtabToggleEnable": "Activer CanvasTab Nouvel Onglet",
    "newtabActiveNormal": "Nouvel onglet activé",
    "newtabActiveHover": "Désactiver",
    "newtabActiveTitle": "Cliquez pour restaurer la page de nouvel onglet par défaut",
    "newtabInactiveText": "Activer nouvel onglet",
    "newtabInactiveTitle": "Activer CanvasTab comme page de nouvel onglet",
    "newtabStatusActive": "Pris en charge par CanvasTab",
    "newtabStatusInactive": "Nouvel onglet par défaut du système",
    "theme_dark": "Sombre de Minuit",
    "theme_light": "Verre Clair",
    "theme_aurora": "Aurore Néon",
    "theme_ocean": "Océan Profond",
    "theme_forest": "Forêt Verte",
    "theme_sunset": "Orange Couchant",
    "theme_sakura": "Rose Sakura",
    "theme_cyberpunk": "Néon Cyberpunk",
    "theme_auto": "Auto (Jour/Nuit)"
  },
  "de": {
    "ctxAdd": "Unterordner erstellen",
    "ctxRename": "Ordner umbenennen",
    "ctxDelete": "Ordner löschen",
    "appName": "📌 Visuelle Lesezeichen",
    "manageMode": "🗃️ Verwaltung",
    "visualMode": "🎨 Visuell",
    "viewCard": "🎴 Karten",
    "viewList": "📝 Liste",
    "viewIcon": "📱 Symbole",
    "searchPlaceholder": "Lesezeichen, Links oder Ordner suchen...",
    "loadingFolders": "Ordner werden geladen...",
    "versionTag": "v2.5.0 | Hintergrund-Diashow",
    "allBookmarks": "Alle Lesezeichen",
    "folderStatsAll": "Insgesamt {count} Links gesammelt",
    "folderStatsFolder": "Enthält {folders} Ordner, {links} Links",
    "folderStatsVisual": "Visuelle Ansicht | {folders} Ordner, {links} Links",
    "emptyState": "Keine Unterordner oder Lesezeichen-Links gefunden~",
    "modalFolderTitle": "Ordnerinhalt",
    "folderCardCount": "{count} Elemente",
    "statsSearch": "Suche | {folders} Ordner, {links} Links gefunden",
    "tooltipBack": "Zurück",
    "tooltipClose": "Schließen",
    "drawerTitle": "Kontrollzentrum",
    "secMode": "Dashboard-Modus",
    "secModeDesc": "Zwischen vereinfachtem Verwalter und randlosem visuellen Board wechseln",
    "secLayout": "Suchleisten-Layout",
    "secLayoutDesc": "Suchfeldposition und Sichtbarkeit des Dashboards anpassen",
    "layoutGoogleVisual": "Suche + Board",
    "layoutGoogleCollapse": "Suche + Schublade",
    "layoutPureVisual": "Klassische Lesezeichenleiste",
    "secView": "Lesezeichen-Stil",
    "secViewDesc": "Layout der Lesezeichenkarten wechseln",
    "secTheme": "Personalisiertes Thema",
    "secThemeDesc": "Wählen Sie das globale Systemfarbthema",
    "secLang": "Sprache",
    "secWallpaper": "Hintergrundbildeinstellungen",
    "wallpaperDrawerDesc": "Anzeige, Modi, Klarheit und Diashow-Einstellungen werden in der Galerie verwaltet.",
    "btnUploadBg": "Hintergrund Hochladen",
    "btnManageBg": "Galerie Verwalten",
    "newtabStatusLabel": "Neuer-Tab-Status",
    "btnHomepageReset": "Kopfzeilenschaltfläche Wiederherstellen",
    "btnNewtabToggle": "Standard-Neuer-Tab Wiederherstellen",
    "btnDeadLink": "Tote Links Prüfen",
    "btnCreateFolder": "Neuer Ordner",
    "brandLogoSubtitle": "Browser-Lesezeichen-Leinwand",
    "googleVoiceTitle": "Sprachsuche",
    "googleLensTitle": "Bildersuche",
    "googleAiModeText": "KI-Modus",
    "googleAiModeTitle": "Anzeigemodus wechseln",
    "btnNewtabToggleEnable": "CanvasTab Neuer Tab Aktivieren",
    "newtabActiveNormal": "Neuer Tab aktiviert",
    "newtabActiveHover": "Deaktivieren",
    "newtabActiveTitle": "Klicken Sie hier, um die Standard-Neuer-Tab-Seite wiederherzustellen",
    "newtabInactiveText": "Neuer Tab aktivieren",
    "newtabInactiveTitle": "CanvasTab als Neuer-Tab-Seite aktivieren",
    "newtabStatusActive": "Von CanvasTab übernommen",
    "newtabStatusInactive": "Systemstandard-Neuer-Tab",
    "theme_dark": "Mitternachts Dunkelheit",
    "theme_light": "Helles Glas",
    "theme_aurora": "Neon-Aurora",
    "theme_ocean": "Tiefsee",
    "theme_forest": "Waldgrün",
    "theme_sunset": "Sonnenuntergang Orange",
    "theme_sakura": "Kirschblütenrosa",
    "theme_cyberpunk": "Cyberpunk Neon",
    "theme_auto": "Auto (Tag/Nacht)"
  },
  "it": {
    "ctxAdd": "Nuova sottocartella",
    "ctxRename": "Rinomina cartella",
    "ctxDelete": "Elimina cartella",
    "appName": "📌 CanvasTab Segnalibri",
    "manageMode": "🗃️ Gestisci",
    "visualMode": "🎨 Visuale",
    "viewCard": "🎴 Schede",
    "viewList": "📝 Lista",
    "viewIcon": "📱 Icone",
    "searchPlaceholder": "Cerca segnalibri, link o cartelle...",
    "loadingFolders": "Caricamento cartelle...",
    "versionTag": "v2.5.0 | Presentazione sfondo",
    "allBookmarks": "Tutti i segnalibri",
    "folderStatsAll": "Totale di {count} collegamenti raccolti",
    "folderStatsFolder": "Contiene {folders} cartelle, {links} link",
    "folderStatsVisual": "Vista Visuale | {folders} cartelle, {links} link",
    "emptyState": "Nessuna sottocartella o link trovato qui~",
    "modalFolderTitle": "Contenuto della cartella",
    "folderCardCount": "{count} elementi",
    "statsSearch": "Ricerca | Trovate {folders} cartelle, {links} link",
    "tooltipBack": "Torna su",
    "tooltipClose": "Chiudi",
    "drawerTitle": "Centro di controllo",
    "secMode": "Modalità Dashboard",
    "secModeDesc": "Passa dal gestore semplificato alla dashboard visuale senza bordi",
    "secLayout": "Layout barra di ricerca",
    "secLayoutDesc": "Regola la posizione della barra di ricerca e la visibilità della dashboard",
    "layoutGoogleVisual": "Ricerca + Dashboard",
    "layoutGoogleCollapse": "Ricerca + Pannello",
    "layoutPureVisual": "Barra dei segnalibri classica",
    "secView": "Stile segnalibro",
    "secViewDesc": "Cambia il layout della griglia dei segnalibri",
    "secTheme": "Tema personalizzato",
    "secThemeDesc": "Seleziona il tema colore globale del sistema",
    "secLang": "Lingua",
    "secWallpaper": "Impostazioni dello sfondo",
    "wallpaperDrawerDesc": "Interruttori, modalità, trasparenza e riproduzione automatica si gestiscono nella galleria.",
    "btnUploadBg": "Carica sfondo",
    "btnManageBg": "Gestisci galleria",
    "newtabStatusLabel": "Stato Nuova Scheda",
    "btnHomepageReset": "Ripristina pulsante intestazione",
    "btnNewtabToggle": "Ripristina Nuova Scheda predefinita",
    "btnDeadLink": "Verifica link interrotti",
    "btnCreateFolder": "Nuova cartella",
    "brandLogoSubtitle": "Tela dei segnalibri del browser",
    "googleVoiceTitle": "Ricerca vocale",
    "googleLensTitle": "Cerca tramite immagine",
    "googleAiModeText": "Modalità IA",
    "googleAiModeTitle": "Cambia modalità di visualizzazione",
    "btnNewtabToggleEnable": "Attiva CanvasTab Nuova Scheda",
    "newtabActiveNormal": "Nuova Scheda attivata",
    "newtabActiveHover": "Disattiva",
    "newtabActiveTitle": "Clicca per ripristinare la pagina Nuova Scheda di sistema",
    "newtabInactiveText": "Attiva Nuova Scheda",
    "newtabInactiveTitle": "Imposta CanvasTab come pagina Nuova Scheda",
    "newtabStatusActive": "Gestito da CanvasTab",
    "newtabStatusInactive": "Nuova Scheda predefinita di sistema",
    "theme_dark": "Buio di Mezzanotte",
    "theme_light": "Vetro Chiaro",
    "theme_aurora": "Aurora al Neon",
    "theme_ocean": "Oceano Profondo",
    "theme_forest": "Verde Foresta",
    "theme_sunset": "Arancione Tramonto",
    "theme_sakura": "Rosa Sakura",
    "theme_cyberpunk": "Neon Cyberpunk",
    "theme_auto": "Auto (Giorno/Notte)"
  },
  "ru": {
    "ctxAdd": "Создать подпапку",
    "ctxRename": "Переименовать папку",
    "ctxDelete": "Удалить эту папку",
    "appName": "📌 Визуальные закладки CanvasTab",
    "manageMode": "🗃️ Управление",
    "visualMode": "🎨 Визуал",
    "viewCard": "🎴 Карточки",
    "viewList": "📝 Список",
    "viewIcon": "📱 Значки",
    "searchPlaceholder": "Поиск закладок, ссылок или папок...",
    "loadingFolders": "Загрузка папок...",
    "versionTag": "v2.5.0 | Слайд-шоу обоев",
    "allBookmarks": "Все закладки",
    "folderStatsAll": "Всего собрано {count} ссылок",
    "folderStatsFolder": "Содержит {folders} папок, {links} ссылок",
    "folderStatsVisual": "Визуальный режим | {folders} папок, {links} ссылок",
    "emptyState": "Здесь нет подпапок или закладок~",
    "modalFolderTitle": "Содержимое папки",
    "folderCardCount": "{count} элементов",
    "statsSearch": "Поиск | Найдено {folders} папок, {links} ссылок",
    "tooltipBack": "Назад к родителю",
    "tooltipClose": "Закрыть окно",
    "drawerTitle": "Центр управления",
    "secMode": "Режим панели",
    "secModeDesc": "Переключение между упрощенным менеджером и безрамочной панелью",
    "secLayout": "Макет панели поиска",
    "secLayoutDesc": "Настройка положения строки поиска и отображения панели",
    "layoutGoogleVisual": "Поиск + Панель",
    "layoutGoogleCollapse": "Поиск + Выдвижной список",
    "layoutPureVisual": "Классическая панель закладок",
    "secView": "Стиль закладок",
    "secViewDesc": "Переключение сетки карточек закладок",
    "secTheme": "Персональная тема",
    "secThemeDesc": "Выбор глобальной цветовой схемы системы",
    "secLang": "Язык",
    "secWallpaper": "Настройки фоновых обоев",
    "wallpaperDrawerDesc": "Включение, режимы показа, четкость и слайд-шоу настраиваются в галерее.",
    "btnUploadBg": "Загрузить обои",
    "btnManageBg": "Управление галереей",
    "newtabStatusLabel": "Состояние новой вкладки",
    "btnHomepageReset": "Восстановить кнопку в шапке",
    "btnNewtabToggle": "Восстановить стандартную новую вкладку",
    "btnDeadLink": "Проверка битых ссылок",
    "btnCreateFolder": "Создать папку",
    "brandLogoSubtitle": "Холст закладок браузера",
    "googleVoiceTitle": "Голосовой поиск",
    "googleLensTitle": "Поиск по картинке",
    "googleAiModeText": "Режим ИИ",
    "googleAiModeTitle": "Смена режима отображения",
    "btnNewtabToggleEnable": "Включить CanvasTab на новой вкладке",
    "newtabActiveNormal": "Новая вкладка активирована",
    "newtabActiveHover": "Отключить",
    "newtabActiveTitle": "Нажмите для возврата к стандартной новой вкладке",
    "newtabInactiveText": "Активировать новую вкладку",
    "newtabInactiveTitle": "Использовать CanvasTab как новую вкладку",
    "newtabStatusActive": "Управляется CanvasTab",
    "newtabStatusInactive": "Системная новая вкладка по умолчанию",
    "theme_dark": "Полуночная тьма",
    "theme_light": "Светлое стекло",
    "theme_aurora": "Неоновая аврора",
    "theme_ocean": "Глубокий океан",
    "theme_forest": "Лесная зелень",
    "theme_sunset": "Закатный оранжевый",
    "theme_sakura": "Розовая сакура",
    "theme_cyberpunk": "Киберпанк неон",
    "theme_auto": "Авто (День/Ночь)"
  },
  "pt": {
    "ctxAdd": "Criar subpasta",
    "ctxRename": "Renomear pasta",
    "ctxDelete": "Excluir pasta",
    "appName": "📌 CanvasTab Favoritos",
    "manageMode": "🗃️ Gerenciar",
    "visualMode": "🎨 Visual",
    "viewCard": "🎴 Cartões",
    "viewList": "📝 Lista",
    "viewIcon": "📱 Ícones",
    "searchPlaceholder": "Pesquisar favoritos, links ou pastas...",
    "loadingFolders": "Carregando pastas...",
    "versionTag": "v2.5.0 | Slideshow de fundo",
    "allBookmarks": "Todos os favoritos",
    "folderStatsAll": "Total de {count} links coletados",
    "folderStatsFolder": "Contém {folders} pastas, {links} links",
    "folderStatsVisual": "Modo Visual | {folders} pastas, {links} links",
    "emptyState": "Nenhuma subpasta ou link encontrado aqui~",
    "modalFolderTitle": "Conteúdo da pasta",
    "folderCardCount": "{count} itens",
    "statsSearch": "Busca | Encontrado {folders} pastas, {links} links",
    "tooltipBack": "Voltar ao topo",
    "tooltipClose": "Fechar",
    "drawerTitle": "Centro de Controle",
    "secMode": "Modo Dashboard",
    "secModeDesc": "Alternar entre gerenciador simplificado e painel visual sem bordas",
    "secLayout": "Layout da barra de pesquisa",
    "secLayoutDesc": "Ajustar posição da barra de pesquisa e visibilidade do painel",
    "layoutGoogleVisual": "Pesquisa + Painel",
    "layoutGoogleCollapse": "Pesquisa + Gaveta",
    "layoutPureVisual": "Barra de favoritos clássica",
    "secView": "Estilo de favorito",
    "secViewDesc": "Alternar visualização em grade dos favoritos",
    "secTheme": "Tema personalizado",
    "secThemeDesc": "Selecionar o tema de cores global do sistema",
    "secLang": "Idioma",
    "secWallpaper": "Configurações de papel de parede",
    "wallpaperDrawerDesc": "Chaveamento, exibição, opacidade e slideshow são controlados na galeria.",
    "btnUploadBg": "Enviar papel de parede",
    "btnManageBg": "Gerenciar galeria",
    "newtabStatusLabel": "Estado da Nova Guia",
    "btnHomepageReset": "Restaurar botão superior",
    "btnNewtabToggle": "Restaurar Nova Guia padrão",
    "btnDeadLink": "Verificador de links quebrados",
    "btnCreateFolder": "Nova pasta",
    "brandLogoSubtitle": "Tela de favoritos do navegador",
    "googleVoiceTitle": "Pesquisa por voz",
    "googleLensTitle": "Pesquisar por imagem",
    "googleAiModeText": "Modo IA",
    "googleAiModeTitle": "Alternar modo de exibição",
    "btnNewtabToggleEnable": "Ativar CanvasTab Nova Guia",
    "newtabActiveNormal": "Nova Guia ativada",
    "newtabActiveHover": "Desativar",
    "newtabActiveTitle": "Clique para restaurar a página Nova Guia de fábrica",
    "newtabInactiveText": "Ativar Nova Guia",
    "newtabInactiveTitle": "Definir CanvasTab como página Nova Guia",
    "newtabStatusActive": "Controlado por CanvasTab",
    "newtabStatusInactive": "Nova Guia padrão do sistema",
    "theme_dark": "Escuro da Meia-Noite",
    "theme_light": "Vidro Claro",
    "theme_aurora": "Aurora de Neon",
    "theme_ocean": "Oceano Profundo",
    "theme_forest": "Verde Floresta",
    "theme_sunset": "Laranja Pôr do Sol",
    "theme_sakura": "Rosa de Sakura",
    "theme_cyberpunk": "Neon Cyberpunk",
    "theme_auto": "Auto (Dia/Noite)"
  },
  "nl": {
    "ctxAdd": "Nieuwe submap",
    "ctxRename": "Hernoem map",
    "ctxDelete": "Verwijder map",
    "appName": "📌 CanvasTab Bladwijzers",
    "manageMode": "🗃️ Beheer",
    "visualMode": "🎨 Visueel",
    "viewCard": "🎴 Kaarten",
    "viewList": "📝 Lijst",
    "viewIcon": "📱 Pictogrammen",
    "searchPlaceholder": "Zoek bladwijzers, links of mappen...",
    "loadingFolders": "Mappen laden...",
    "versionTag": "v2.5.0 | Diavoorstelling achtergrond",
    "allBookmarks": "Alle bladwijzers",
    "folderStatsAll": "Totaal {count} links verzameld",
    "folderStatsFolder": "Bevat {folders} mappen, {links} links",
    "folderStatsVisual": "Visuele modus | {folders} mappen, {links} links",
    "emptyState": "Geen submappen of links gevonden~",
    "modalFolderTitle": "Mapinhoud",
    "folderCardCount": "{count} items",
    "statsSearch": "Zoeken | {folders} mappen, {links} links gevonden",
    "tooltipBack": "Terug naar boven",
    "tooltipClose": "Sluiten",
    "drawerTitle": "Controlecentrum",
    "secMode": "Dashboard-modus",
    "secModeDesc": "Schakelen tussen vereenvoudigd beheer en randloos visueel dashboard",
    "secLayout": "Zoekbalk-indeling",
    "secLayoutDesc": "Pas de zoekbalkpositie en dashboardzichtbaarheid aan",
    "layoutGoogleVisual": "Zoeken + Dashboard",
    "layoutGoogleCollapse": "Zoeken + Zijpaneel",
    "layoutPureVisual": "Klassieke bladwijzerbalk",
    "secView": "Bladwijzerstijl",
    "secViewDesc": "Schakel lay-out van bladwijzerkaarten om",
    "secTheme": "Gepersonaliseerd thema",
    "secThemeDesc": "Selecteer het globale kleurthema van het systeem",
    "secLang": "Taal",
    "secWallpaper": "Achtergrondinstellingen",
    "wallpaperDrawerDesc": "Aan/uit, modi, helderheid en slideshow instellingen worden in de galerij beheerd.",
    "btnUploadBg": "Achtergrond uploaden",
    "btnManageBg": "Galerie beheren",
    "newtabStatusLabel": "Nieuwe Tab status",
    "btnHomepageReset": "Kopknop herstellen",
    "btnNewtabToggle": "Standaard Nieuwe Tab herstellen",
    "btnDeadLink": "Dode link checker",
    "btnCreateFolder": "Nieuwe map",
    "brandLogoSubtitle": "Browser bladwijzer canvas",
    "googleVoiceTitle": "Spraakgestuurd zoeken",
    "googleLensTitle": "Zoeken met afbeelding",
    "googleAiModeText": "AI-modus",
    "googleAiModeTitle": "Weergavemodus wisselen",
    "btnNewtabToggleEnable": "CanvasTab Nieuwe Tab activeren",
    "newtabActiveNormal": "Nieuwe Tab geactiveerd",
    "newtabActiveHover": "Uitschakelen",
    "newtabActiveTitle": "Klik om de standaard Nieuwe Tab-pagina te herstellen",
    "newtabInactiveText": "Nieuwe Tab activeren",
    "newtabInactiveTitle": "Stel CanvasTab in als Nieuwe Tab-pagina",
    "newtabStatusActive": "Beheerd door CanvasTab",
    "newtabStatusInactive": "Standaard systeem Nieuwe Tab",
    "theme_dark": "Middernacht Donker",
    "theme_light": "Licht Glas",
    "theme_aurora": "Neon Aurora",
    "theme_ocean": "Diepe Oceaan",
    "theme_forest": "Bosgroen",
    "theme_sunset": "Zonsondergang Oranje",
    "theme_sakura": "Kersenbloesem Roze",
    "theme_cyberpunk": "Cyberpunk Neon",
    "theme_auto": "Auto (Dag/Nacht)"
  },
  "pl": {
    "ctxAdd": "Nowy podfolder",
    "ctxRename": "Zmień nazwę",
    "ctxDelete": "Usuń folder",
    "appName": "📌 Zakładki Wizualne CanvasTab",
    "manageMode": "🗃️ Menedżer",
    "visualMode": "🎨 Wizualny",
    "viewCard": "🎴 Karty",
    "viewList": "📝 Lista",
    "viewIcon": "📱 Ikony",
    "searchPlaceholder": "Szukaj zakładek, linków lub folderów...",
    "loadingFolders": "Ładowanie folderów...",
    "versionTag": "v2.5.0 | Pokaz slajdów tapet",
    "allBookmarks": "Wszystkie zakładki",
    "folderStatsAll": "Łącznie zebrano {count} linków",
    "folderStatsFolder": "Zawiera {folders} folderów, {links} linków",
    "folderStatsVisual": "Widok Wizualny | {folders} folderów, {links} linków",
    "emptyState": "Brak podfolderów lub linków zakładek~",
    "modalFolderTitle": "Zawartość folderu",
    "folderCardCount": "{count} elementów",
    "statsSearch": "Wyszukiwanie | Znaleziono {folders} folderów, {links} linków",
    "tooltipBack": "W górę",
    "tooltipClose": "Zamknij",
    "drawerTitle": "Centrum sterowania",
    "secMode": "Tryb pulpitu",
    "secModeDesc": "Przełączaj między uproszczonym menedżerem a wizualnym pulpitem bez ramek",
    "secLayout": "Układ paska wyszukiwania",
    "secLayoutDesc": "Dostosuj pozycję paska wyszukiwania i widoczność pulpitu",
    "layoutGoogleVisual": "Wyszukiwanie + Pulpit",
    "layoutGoogleCollapse": "Wyszukiwanie + Szuflada",
    "layoutPureVisual": "Klasyczny pasek zakładek",
    "secView": "Styl zakładek",
    "secViewDesc": "Zmień układ siatki kart zakładek",
    "secTheme": "Personalizacja motywu",
    "secThemeDesc": "Wybierz globalny motyw kolorystyczny systemu",
    "secLang": "Język",
    "secWallpaper": "Ustawienia tapety tła",
    "wallpaperDrawerDesc": "Włączanie, tryby wyświetlania, przezroczystość i pokaz slajdów są zarządzane w galerii.",
    "btnUploadBg": "Prześlij tapetę",
    "btnManageBg": "Zarządzaj galerią",
    "newtabStatusLabel": "Status nowej karty",
    "btnHomepageReset": "Przywróć przycisk nagłówka",
    "btnNewtabToggle": "Przywróć domyślną nową kartę",
    "btnDeadLink": "Sprawdzanie martwych linków",
    "btnCreateFolder": "Nowy folder",
    "brandLogoSubtitle": "Płótno zakładek przeglądarki",
    "googleVoiceTitle": "Wyszukiwanie głosowe",
    "googleLensTitle": "Szukaj za pomocą obrazu",
    "googleAiModeText": "Tryb AI",
    "googleAiModeTitle": "Przełącz tryb wyświetlania",
    "btnNewtabToggleEnable": "Włącz CanvasTab na nowej karcie",
    "newtabActiveNormal": "Nowa karta włączona",
    "newtabActiveHover": "Wyłącz",
    "newtabActiveTitle": "Kliknij, aby przywrócić domyślną nową kartę systemową",
    "newtabInactiveText": "Włącz nową kartę",
    "newtabInactiveTitle": "Ustaw CanvasTab jako stronę nowej karty",
    "newtabStatusActive": "Zarządzane przez CanvasTab",
    "newtabStatusInactive": "Domyślna nowa karta systemowa",
    "theme_dark": "Północna Ciemność",
    "theme_light": "Jasne Szkło",
    "theme_aurora": "Neonowa Aurora",
    "theme_ocean": "Głęboki Ocean",
    "theme_forest": "Leśna Zieleń",
    "theme_sunset": "Pomarańczowy Zachód",
    "theme_sakura": "Różowa Sakura",
    "theme_cyberpunk": "Cyberpunkowy Neon",
    "theme_auto": "Auto (Dzień/Noc)"
  },
  "tr": {
    "ctxAdd": "Alt Klasör Oluştur",
    "ctxRename": "Klasörü Yeniden Adlandır",
    "ctxDelete": "Klasörü Sil",
    "appName": "📌 CanvasTab Yer İmleri",
    "manageMode": "🗃️ Yönetim",
    "visualMode": "🎨 Görsel",
    "viewCard": "🎴 Kart",
    "viewList": "📝 Liste",
    "viewIcon": "📱 Simge",
    "searchPlaceholder": "Yer imlerini, bağlantıları veya klasörleri ara...",
    "loadingFolders": "Klasörler yükleniyor...",
    "versionTag": "v2.5.0 | Duvar Kağıdı Slayt Gösterisi",
    "allBookmarks": "Tüm Yer İmleri",
    "folderStatsAll": "Toplam {count} bağlantı toplandı",
    "folderStatsFolder": "{folders} klasör, {links} bağlantı içeriyor",
    "folderStatsVisual": "Görsel Görünüm | {folders} klasör, {links} bağlantı",
    "emptyState": "Burada alt klasör veya bağlantı bulunamadı~",
    "modalFolderTitle": "Klasör İçeriği",
    "folderCardCount": "{count} öge",
    "statsSearch": "Arama | {folders} klasör, {links} bağlantı bulundu",
    "tooltipBack": "Üst dizine dön",
    "tooltipClose": "Kapat",
    "drawerTitle": "Kontrol Merkezi",
    "secMode": "Kontrol Paneli Modu",
    "secModeDesc": "Basit yönetim ile sınırsız görsel panel arasında geçiş yapın",
    "secLayout": "Arama Çubuğu Düzeni",
    "secLayoutDesc": "Arama kutusu konumunu ve panel görünürlüğünü ayarlayın",
    "layoutGoogleVisual": "Arama + Panel",
    "layoutGoogleCollapse": "Arama + Yan Bölme",
    "layoutPureVisual": "Klasik Yer İmleri Çubuğu",
    "secView": "Yer İmleri Stili",
    "secViewDesc": "Yer imi kartları ızgara düzenini değiştirin",
    "secTheme": "Kişiselleştirilmiş Tema",
    "secThemeDesc": "Sistem genel renk temasını seçin",
    "secLang": "Dil",
    "secWallpaper": "Duvar Kağıdı Arka Plan Ayarları",
    "wallpaperDrawerDesc": "Açma/kapatma, gösterim modları, şeffaflık ve slayt ayarları galeriden yönetilir.",
    "btnUploadBg": "Duvar Kağıdı Yükle",
    "btnManageBg": "Galeriyi Yönet",
    "newtabStatusLabel": "Yeni Sekme Durumu",
    "btnHomepageReset": "Üst Başlık Butonunu Geri Yükle",
    "btnNewtabToggle": "Varsayılan Yeni Sekmeyi Geri Yükle",
    "btnDeadLink": "Kırık Bağlantı Tarayıcı",
    "btnCreateFolder": "Yeni Klasör",
    "brandLogoSubtitle": "Tarayıcı Yer İmleri Tuvali",
    "googleVoiceTitle": "Sesli Arama",
    "googleLensTitle": "Görselle Ara",
    "googleAiModeText": "AI Modu",
    "googleAiModeTitle": "Gösterim modunu değiştir",
    "btnNewtabToggleEnable": "CanvasTab Yeni Sekmesini Etkinleştir",
    "newtabActiveNormal": "Yeni Sekme Etkinleştirildi",
    "newtabActiveHover": "Devre Dışı Bırak",
    "newtabActiveTitle": "Varsayılan tarayıcı yeni sekmesini geri yüklemek için tıklayın",
    "newtabInactiveText": "Yeni Sekmeyi Etkinleştir",
    "newtabInactiveTitle": "CanvasTab'ı yeni sekme sayfası olarak ayarlayın",
    "newtabStatusActive": "CanvasTab tarafından yönetiliyor",
    "newtabStatusInactive": "Sistem Varsayılan Yeni Sekmesi",
    "theme_dark": "Gece Yarısı Karanlığı",
    "theme_light": "Açık Cam",
    "theme_aurora": "Neon Aurora",
    "theme_ocean": "Derin Okyanus",
    "theme_forest": "Orman Yeşili",
    "theme_sunset": "Gün Batımı Turuncusu",
    "theme_sakura": "Kiraz Çiçeği Pembesi",
    "theme_cyberpunk": "Siberpunk Neon",
    "theme_auto": "Otomatik (Gündüz/Gece)"
  },
  "ar": {
    "ctxAdd": "إنشاء مجلد فرعي",
    "ctxRename": "إعادة تسمية المجلد",
    "ctxDelete": "حذف هذا المجلد",
    "appName": "📌 لوحة إشارات CanvasTab",
    "manageMode": "🗃️ إدارة",
    "visualMode": "🎨 مرئي",
    "viewCard": "🎴 بطاقات",
    "viewList": "📝 قائمة",
    "viewIcon": "📱 أيقونات",
    "searchPlaceholder": "البحث عن الإشارات المرجعية، الروابط أو المجلدات...",
    "loadingFolders": "جاري تحميل المجلدات...",
    "versionTag": "v2.5.0 | عرض خلفيات متسلسل",
    "allBookmarks": "جميع الإشارات المرجعية",
    "folderStatsAll": "تم جمع إجمالي {count} من الروابط",
    "folderStatsFolder": "يحتوي على {folders} مجلدات، {links} روابط",
    "folderStatsVisual": "الوضع المرئي | {folders} مجلدات، {links} روابط",
    "emptyState": "لم يتم العثور على مجلدات فرعية أو روابط هنا~",
    "modalFolderTitle": "محتوى المجلد",
    "folderCardCount": "{count} عناصر",
    "statsSearch": "البحث | تم العثور على {folders} مجلدات، {links} روابط",
    "tooltipBack": "العودة للمجلد الأعلى",
    "tooltipClose": "إغلاق",
    "drawerTitle": "مركز التحكم",
    "secMode": "وضع اللوحة",
    "secModeDesc": "التبديل بين المدير المبسط ولوحة التحكم المرئية بدون حدود",
    "secLayout": "مخطط شريط البحث",
    "secLayoutDesc": "ضبط موضع صندوق البحث وظهور اللوحة",
    "layoutGoogleVisual": "البحث + اللوحة",
    "layoutGoogleCollapse": "البحث + الدرج",
    "layoutPureVisual": "شريط الإشارات الكلاسيكي",
    "secView": "نمط الإشارات المرجعية",
    "secViewDesc": "تبديل تخطيط شبكة بطاقات الإشارات",
    "secTheme": "سمة مخصصة",
    "secThemeDesc": "اختر سمة الألوان العامة للنظام",
    "secLang": "اللغة",
    "secWallpaper": "إعدادات خلفية الشاشة",
    "wallpaperDrawerDesc": "تتم إدارة مفاتيح التبديل، وأوضاع العرض، والوضوح، وإعدادات العرض المتسلسل في المعرض.",
    "btnUploadBg": "رفع خلفية",
    "btnManageBg": "إدارة المعرض",
    "newtabStatusLabel": "حالة علامة التبويب الجديدة",
    "btnHomepageReset": "استعادة زر الترويسة",
    "btnNewtabToggle": "استعادة علامة التبويب الافتراضية",
    "btnDeadLink": "فاحص الروابط المعطلة",
    "btnCreateFolder": "مجلد جديد",
    "brandLogoSubtitle": "لوحة إشارات المتصفح المرجعية",
    "googleVoiceTitle": "البحث الصوتي",
    "googleLensTitle": "بحث عبر الصورة",
    "googleAiModeText": "وضع الذكاء الاصطناعي",
    "googleAiModeTitle": "تبديل وضع العرض",
    "btnNewtabToggleEnable": "تفعيل CanvasTab كعلامة تبويب جديدة",
    "newtabActiveNormal": "تم تفعيل علامة التبويب الجديدة",
    "newtabActiveHover": "تعطيل",
    "newtabActiveTitle": "انقر لاستعادة علامة التبويب الافتراضية للنظام",
    "newtabInactiveText": "تفعيل علامة التبويب الجديدة",
    "newtabInactiveTitle": "تعيين CanvasTab كصفحة تبويب جديدة افتراضية",
    "newtabStatusActive": "تدار بواسطة CanvasTab",
    "newtabStatusInactive": "علامة التبويب الجديدة الافتراضية للنظام",
    "theme_dark": "ظلام منتصف الليل",
    "theme_light": "زجاج مضيء",
    "theme_aurora": "شفق النيون",
    "theme_ocean": "المحيط العميق",
    "theme_forest": "غابة خضراء",
    "theme_sunset": "برتقالي الغروب",
    "theme_sakura": "وردي الساكورا",
    "theme_cyberpunk": "نيون سايبربانك",
    "theme_auto": "تلقائي (نهار/ليل)"
  },
  "hi": {
    "ctxAdd": "उप-फ़ोल्डर बनाएं",
    "ctxRename": "फ़ोल्डर का नाम बदलें",
    "ctxDelete": "फ़ोल्डर हटाएँ",
    "appName": "📌 CanvasTab बुकमार्क",
    "manageMode": "🗃️ प्रबंधन",
    "visualMode": "🎨 दृश्य",
    "viewCard": "🎴 कार्ड",
    "viewList": "📝 सूची",
    "viewIcon": "📱 चिह्न",
    "searchPlaceholder": "बुकमार्क, लिंक या फ़ोल्डर खोजें...",
    "loadingFolders": "फ़ोल्डर लोड हो रहे हैं...",
    "versionTag": "v2.5.0 | वॉलपेपर स्लाइड शो",
    "allBookmarks": "सभी बुकमार्क",
    "folderStatsAll": "कुल {count} लिंक एकत्रित किए गए",
    "folderStatsFolder": "इसमें {folders} फ़ोल्डर, {links} लिंक शामिल हैं",
    "folderStatsVisual": "दृश्य मोड | {folders} फ़ोल्डर, {links} लिंक",
    "emptyState": "यहाँ कोई उप-फ़ोल्डर या बुकमार्क लिंक नहीं मिले~",
    "modalFolderTitle": "फ़ोल्डर की सामग्री",
    "folderCardCount": "{count} आइटम",
    "statsSearch": "खोज | {folders} फ़ोल्डर, {links} लिंक मिले",
    "tooltipBack": "मुख्य फ़ोल्डर पर जाएं",
    "tooltipClose": "बंद करें",
    "drawerTitle": "नियंत्रण केंद्र",
    "secMode": "डैशबोर्ड मोड",
    "secModeDesc": "सरल प्रबंधक और बिना बॉर्डर वाले दृश्य डैशबोर्ड के बीच स्विच करें",
    "secLayout": "खोज पट्टी लेआउट",
    "secLayoutDesc": "खोज बॉक्स की स्थिति और डैशबोर्ड की दृश्यता समायोजित करें",
    "layoutGoogleVisual": "खोज + डैशबोर्ड",
    "layoutGoogleCollapse": "खोज + दराज",
    "layoutPureVisual": "क्लासिक बुकमार्क बार",
    "secView": "बुकमार्क शैली",
    "secViewDesc": "बुकमार्क कार्ड ग्रिड लेआउट स्विच करें",
    "secTheme": "व्यक्तिगत थीम",
    "secThemeDesc": "वैश्विक सिस्टम रंग थीम चुनें",
    "secLang": "भाषा",
    "secWallpaper": "वॉलपेपर पृष्ठभूमि सेटिंग्स",
    "wallpaperDrawerDesc": "स्विच, डिस्प्ले मोड, स्पष्टता और स्लाइड शो सेटिंग्स गैलरी में प्रबंधित की जाती हैं।",
    "btnUploadBg": "वॉलपेपर अपलोड करें",
    "btnManageBg": "गैलरी प्रबंधित करें",
    "newtabStatusLabel": "नया टैब स्थिति",
    "btnHomepageReset": "हेडर बटन पुनर्स्थापित करें",
    "btnNewtabToggle": "डिफ़ॉल्ट नया टैब पुनर्स्थापित करें",
    "btnDeadLink": "टूटे लिंक की जाँच",
    "btnCreateFolder": "नया फ़ोल्डर",
    "brandLogoSubtitle": "ब्राउज़र बुकमार्क कैनवास",
    "googleVoiceTitle": "आवाज खोज",
    "googleLensTitle": "छवि द्वारा खोजें",
    "googleAiModeText": "एआई मोड",
    "googleAiModeTitle": "प्रदर्शन मोड टॉगल करें",
    "btnNewtabToggleEnable": "CanvasTab नया टैब सक्षम करें",
    "newtabActiveNormal": "नया टैब सक्षम किया गया",
    "newtabActiveHover": "अक्षम करें",
    "newtabActiveTitle": "सिस्टम डिफ़ॉल्ट नया टैब पृष्ठ पुनर्स्थापित करने के लिए क्लिक करें",
    "newtabInactiveText": "नया टैब सक्षम करें",
    "newtabInactiveTitle": "CanvasTab को अपने नए टैब पृष्ठ के रूप में सेट करें",
    "newtabStatusActive": "CanvasTab द्वारा नियंत्रित",
    "newtabStatusInactive": "सिस्टम डिफ़ॉल्ट नया टैब",
    "theme_dark": "आधी रात का अंधेरा",
    "theme_light": "हल्का कांच",
    "theme_aurora": "नियॉन अरोरा",
    "theme_ocean": "गहरा महासागर",
    "theme_forest": "वन हरा",
    "theme_sunset": "सूर्यास्त नारंगी",
    "theme_sakura": "सकुरा गुलाबी",
    "theme_cyberpunk": "साइबरपंक नियॉन",
    "theme_auto": "ऑटो (दिन/रात)"
  },
  "th": {
    "ctxAdd": "สร้างโฟลเดอร์ย่อย",
    "ctxRename": "เปลี่ยนชื่อโฟลเดอร์",
    "ctxDelete": "ลบโฟลเดอร์นี้",
    "appName": "📌 บุ๊กมาร์ก CanvasTab",
    "manageMode": "🗃️ การจัดการ",
    "visualMode": "🎨 มุมมองภาพ",
    "viewCard": "🎴 การ์ด",
    "viewList": "📝 รายการ",
    "viewIcon": "📱 ไอคอน",
    "searchPlaceholder": "ค้นหาบุ๊กมาร์ก ลิงก์ หรือโฟลเดอร์...",
    "loadingFolders": "กำลังโหลดโฟลเดอร์...",
    "versionTag": "v2.5.0 | สไลด์โชว์พื้นหลัง",
    "allBookmarks": "บุ๊กมาร์กทั้งหมด",
    "folderStatsAll": "รวบรวมลิงก์ทั้งหมด {count} รายการ",
    "folderStatsFolder": "มี {folders} โฟลเดอร์, {links} ลิงก์",
    "folderStatsVisual": "โหมดภาพ | มี {folders} โฟลเดอร์, {links} ลิงก์",
    "emptyState": "ไม่พบโฟลเดอร์ย่อยหรือลิงก์บุ๊กมาร์กที่นี่~",
    "modalFolderTitle": "เนื้อหาโฟลเดอร์",
    "folderCardCount": "{count} รายการ",
    "statsSearch": "ค้นหา | พบ {folders} โฟลเดอร์, {links} ลิงก์",
    "tooltipBack": "กลับไปยังเมนูก่อนหน้า",
    "tooltipClose": "ปิด",
    "drawerTitle": "ศูนย์ควบคุม",
    "secMode": "โหมดแดชบอร์ด",
    "secModeDesc": "สลับระหว่างโหมดจัดการอย่างง่ายและแดชบอร์ดภาพแบบไร้ขอบ",
    "secLayout": "เค้าโครงแถบค้นหา",
    "secLayoutDesc": "ปรับตำแหน่งของช่องค้นหาและการแสดงผลของแดชบอร์ด",
    "layoutGoogleVisual": "ค้นหา + แดชบอร์ด",
    "layoutGoogleCollapse": "ค้นหา + แผงสไลด์",
    "layoutPureVisual": "แถบบุ๊กมาร์กแบบคลาสสิก",
    "secView": "รูปแบบบุ๊กมาร์ก",
    "secViewDesc": "สลับเค้าโครงตารางของการ์ดบุ๊กมาร์ก",
    "secTheme": "ธีมที่ปรับแต่งเอง",
    "secThemeDesc": "เลือกธีมสีหลักของระบบ",
    "secLang": "ภาษา",
    "secWallpaper": "ตั้งค่าพื้นหลังวอลเปเปอร์",
    "wallpaperDrawerDesc": "สวิตช์เปิดปิด, โหมดแสดงผล, ความโปร่งใส และการเล่นอัตโนมัติจะจัดการในแกลเลอรี",
    "btnUploadBg": "อัปโหลดวอลเปเปอร์",
    "btnManageBg": "จัดการแกลเลอรี",
    "newtabStatusLabel": "สถานะแท็บใหม่",
    "btnHomepageReset": "คืนค่าปุ่มส่วนหัว",
    "btnNewtabToggle": "คืนค่าแท็บใหม่เริ่มต้น",
    "btnDeadLink": "ตรวจสอบลิงก์เสีย",
    "btnCreateFolder": "โฟลเดอร์ใหม่",
    "brandLogoSubtitle": "ผืนผ้าใบสะสมบุ๊กมาร์กเบราว์เซอร์",
    "googleVoiceTitle": "ค้นหาด้วยเสียง",
    "googleLensTitle": "ค้นหาด้วยภาพ",
    "googleAiModeText": "โหมด AI",
    "googleAiModeTitle": "สลับโหมดการแสดงผล",
    "btnNewtabToggleEnable": "เปิดใช้งาน CanvasTab แท็บใหม่",
    "newtabActiveNormal": "เปิดใช้งานแท็บใหม่แล้ว",
    "newtabActiveHover": "ปิดใช้งาน",
    "newtabActiveTitle": "คลิกเพื่อกลับไปใช้แท็บใหม่เริ่มต้นของเบราว์เซอร์",
    "newtabInactiveText": "เปิดใช้งานแท็บใหม่",
    "newtabInactiveTitle": "ตั้งค่า CanvasTab เป็นหน้าแท็บใหม่ของคุณ",
    "newtabStatusActive": "ควบคุมโดย CanvasTab",
    "newtabStatusInactive": "แท็บใหม่เริ่มต้นของระบบ",
    "theme_dark": "มืดมิดเที่ยงคืน",
    "theme_light": "กระจกใส",
    "theme_aurora": "แสงเหนือเนออน",
    "theme_ocean": "มหาสมุทรลึก",
    "theme_forest": "เขียวป่าไม้",
    "theme_sunset": "ส้มพระอาทิตย์ตก",
    "theme_sakura": "ชมพูซากุระ",
    "theme_cyberpunk": "ไซเบอร์พังก์นีออน",
    "theme_auto": "อัตโนมัติ (กลางวัน/กลางคืน)"
  },
  "vi": {
    "ctxAdd": "Tạo thư mục con",
    "ctxRename": "Đổi tên thư mục",
    "ctxDelete": "Xóa thư mục này",
    "appName": "📌 Dấu trang CanvasTab",
    "manageMode": "🗃️ Quản lý",
    "visualMode": "🎨 Trực quan",
    "viewCard": "🎴 Thẻ",
    "viewList": "📝 Danh sách",
    "viewIcon": "📱 Biểu tượng",
    "searchPlaceholder": "Tìm kiếm dấu trang, liên kết hoặc thư mục...",
    "loadingFolders": "Đang tải thư mục...",
    "versionTag": "v2.5.0 | Trình chiếu hình nền",
    "allBookmarks": "Tất cả dấu trang",
    "folderStatsAll": "Tổng cộng thu thập {count} liên kết",
    "folderStatsFolder": "Chứa {folders} thư mục, {links} liên kết",
    "folderStatsVisual": "Chế độ Trực quan | {folders} thư mục, {links} liên kết",
    "emptyState": "Không tìm thấy thư mục con hoặc liên kết dấu trang ở đây~",
    "modalFolderTitle": "Nội dung thư mục",
    "folderCardCount": "{count} mục",
    "statsSearch": "Tìm kiếm | Tìm thấy {folders} thư mục, {links} liên kết",
    "tooltipBack": "Trở lại danh mục cha",
    "tooltipClose": "Đóng",
    "drawerTitle": "Trung tâm điều khiển",
    "secMode": "Chế độ Dashboard",
    "secModeDesc": "Chuyển đổi giữa quản lý đơn giản và dashboard trực quan không viền",
    "secLayout": "Bố cục thanh tìm kiếm",
    "secLayoutDesc": "Điều chỉnh vị trí hộp tìm kiếm và hiển thị dashboard",
    "layoutGoogleVisual": "Tìm kiếm + Dashboard",
    "layoutGoogleCollapse": "Tìm kiếm + Ngăn kéo",
    "layoutPureVisual": "Thanh dấu trang cổ điển",
    "secView": "Kiểu dấu trang",
    "secViewDesc": "Chuyển đổi bố cục lưới thẻ dấu trang",
    "secTheme": "Chủ đề cá nhân hóa",
    "secThemeDesc": "Chọn chủ đề màu hệ thống toàn cục",
    "secLang": "Ngôn ngữ",
    "secWallpaper": "Cài đặt hình nền",
    "wallpaperDrawerDesc": "Bật/tắt, chế độ hiển thị, độ trong suốt và trình chiếu được quản lý trong thư viện.",
    "btnUploadBg": "Tải lên hình nền",
    "btnManageBg": "Quản lý thư viện",
    "newtabStatusLabel": "Trạng thái Tab Mới",
    "btnHomepageReset": "Khôi phục nút tiêu đề",
    "btnNewtabToggle": "Khôi phục Tab Mới mặc định",
    "btnDeadLink": "Kiểm tra liên kết chết",
    "btnCreateFolder": "Thư mục mới",
    "brandLogoSubtitle": "Khung vẽ dấu trang trình duyệt",
    "googleVoiceTitle": "Tìm kiếm bằng giọng nói",
    "googleLensTitle": "Tìm kiếm bằng hình ảnh",
    "googleAiModeText": "Chế độ AI",
    "googleAiModeTitle": "Chuyển đổi chế độ hiển thị",
    "btnNewtabToggleEnable": "Kích hoạt CanvasTab Tab Mới",
    "newtabActiveNormal": "Đã kích hoạt Tab Mới",
    "newtabActiveHover": "Tắt kích hoạt",
    "newtabActiveTitle": "Nhấp để khôi phục trang Tab Mới mặc định của hệ thống",
    "newtabInactiveText": "Kích hoạt Tab Mới",
    "newtabInactiveTitle": "Đặt CanvasTab làm trang Tab Mới của bạn",
    "newtabStatusActive": "Được quản lý bởi CanvasTab",
    "newtabStatusInactive": "Tab Mới mặc định của hệ thống",
    "theme_dark": "Tối Đêm",
    "theme_light": "Kính Sáng",
    "theme_aurora": "Cực Quang Neon",
    "theme_ocean": "Đại Dương Sâu",
    "theme_forest": "Xanh Rừng",
    "theme_sunset": "Cam Hoàng Hôn",
    "theme_sakura": "Hồng Anh Đào",
    "theme_cyberpunk": "Cyberpunk Neon",
    "theme_auto": "Tự động (Ngày/Đêm)"
  },
  "id": {
    "ctxAdd": "Buat Subfolder",
    "ctxRename": "Ubah Nama Folder",
    "ctxDelete": "Hapus Folder Ini",
    "appName": "📌 Markah CanvasTab",
    "manageMode": "🗃️ Pengelola",
    "visualMode": "🎨 Visual",
    "viewCard": "🎴 Kartu",
    "viewList": "📝 Daftar",
    "viewIcon": "📱 Ikon",
    "searchPlaceholder": "Cari markah, tautan, atau folder...",
    "loadingFolders": "Memuat folder...",
    "versionTag": "v2.5.0 | Slideshow Latar Belakang",
    "allBookmarks": "Semua Markah",
    "folderStatsAll": "Total {count} tautan terkumpul",
    "folderStatsFolder": "Berisi {folders} folder, {links} tautan",
    "folderStatsVisual": "Mode Visual | {folders} folder, {links} tautan",
    "emptyState": "Tidak ada subfolder atau markah ditemukan di sini~",
    "modalFolderTitle": "Isi Folder",
    "folderCardCount": "{count} item",
    "statsSearch": "Cari | Menemukan {folders} folder, {links} tautan",
    "tooltipBack": "Kembali ke folder induk",
    "tooltipClose": "Tutup",
    "drawerTitle": "Pusat Kontrol",
    "secMode": "Mode Dashboard",
    "secModeDesc": "Beralih antara pengelola sederhana dan dashboard visual tanpa bingkai",
    "secLayout": "Tata Letak Bilah Pencarian",
    "secLayoutDesc": "Sesuaikan posisi kotak pencarian dan visibilitas dashboard",
    "layoutGoogleVisual": "Pencarian + Dashboard",
    "layoutGoogleCollapse": "Pencarian + Laci",
    "layoutPureVisual": "Bilah Markah Klasik",
    "secView": "Gaya Markah",
    "secViewDesc": "Ubah tata letak kisi kartu markah",
    "secTheme": "Tema Personalisasi",
    "secThemeDesc": "Pilih tema warna sistem global",
    "secLang": "Bahasa",
    "secWallpaper": "Pengaturan Latar Belakang",
    "wallpaperDrawerDesc": "Sakelar, mode tampilan, opasitas, dan tayangan salintia dikelola di galeri.",
    "btnUploadBg": "Unggah Wallpaper",
    "btnManageBg": "Kelola Galeri",
    "newtabStatusLabel": "Status Tab Baru",
    "btnHomepageReset": "Pulihkan Tombol Header",
    "btnNewtabToggle": "Pulihkan Tab Baru Bawaan",
    "btnDeadLink": "Pemeriksa Tautan Rusak",
    "btnCreateFolder": "Folder Baru",
    "brandLogoSubtitle": "Kanvas Markah Peramban",
    "googleVoiceTitle": "Pencarian Suara",
    "googleLensTitle": "Cari dengan Gambar",
    "googleAiModeText": "Mode AI",
    "googleAiModeTitle": "Alihkan mode tampilan",
    "btnNewtabToggleEnable": "Aktifkan CanvasTab Tab Baru",
    "newtabActiveNormal": "Tab Baru Diaktifkan",
    "newtabActiveHover": "Nonaktifkan",
    "newtabActiveTitle": "Klik untuk memulihkan halaman Tab Baru bawaan sistem",
    "newtabInactiveText": "Aktifkan Tab Baru",
    "newtabInactiveTitle": "Atur CanvasTab sebagai halaman Tab Baru Anda",
    "newtabStatusActive": "Dikelola oleh CanvasTab",
    "newtabStatusInactive": "Tab Baru Bawaan Sistem",
    "theme_dark": "Gelap Tengah Malam",
    "theme_light": "Kaca Terang",
    "theme_aurora": "Neon Aurora",
    "theme_ocean": "Samudra Dalam",
    "theme_forest": "Hijau Hutan",
    "theme_sunset": "Jingga Senja",
    "theme_sakura": "Merah Muda Sakura",
    "theme_cyberpunk": "Cyberpunk Neon",
    "theme_auto": "Otomatis (Siang/Malam)"
  },
  "ms": {
    "ctxAdd": "Cipta Subfolder",
    "ctxRename": "Namakan Semula Folder",
    "ctxDelete": "Padam Folder Ini",
    "appName": "📌 Penanda Buku CanvasTab",
    "manageMode": "🗃️ Pengurus",
    "visualMode": "🎨 Visual",
    "viewCard": "🎴 Kad",
    "viewList": "📝 Senarai",
    "viewIcon": "📱 Ikon",
    "searchPlaceholder": "Cari penanda buku, pautan, atau folder...",
    "loadingFolders": "Memuatkan folder...",
    "versionTag": "v2.5.0 | Tayangan Slaid Latar Belakang",
    "allBookmarks": "Semua Penanda Buku",
    "folderStatsAll": "Jumlah {count} pautan dikumpulkan",
    "folderStatsFolder": "Mengandungi {folders} folder, {links} pautan",
    "folderStatsVisual": "Mod Visual | {folders} folder, {links} pautan",
    "emptyState": "Tiada subfolder atau pautan penanda buku ditemui~",
    "modalFolderTitle": "Kandungan Folder",
    "folderCardCount": "{count} item",
    "statsSearch": "Carian | Menemui {folders} folder, {links} pautan",
    "tooltipBack": "Kembali ke folder induk",
    "tooltipClose": "Tutup",
    "drawerTitle": "Pusat Kawalan",
    "secMode": "Mod Papan Pemuka",
    "secModeDesc": "Bertukar antara pengurus ringkas dan papan pemuka visual tanpa bingkai",
    "secLayout": "Reka Letak Bilah Carian",
    "secLayoutDesc": "Laraskan kedudukan kotak carian dan kebolehlihatan papan pemuka",
    "layoutGoogleVisual": "Carian + Papan Pemuka",
    "layoutGoogleCollapse": "Carian + Laci",
    "layoutPureVisual": "Bilah Penanda Buku Klasik",
    "secView": "Gaya Penanda Buku",
    "secViewDesc": "Tukar susun atur grid kad penanda buku",
    "secTheme": "Tema Peribadi",
    "secThemeDesc": "Pilih tema warna sistem global",
    "secLang": "Bahasa",
    "secWallpaper": "Tetapan Kertas Dinding",
    "wallpaperDrawerDesc": "Suis, mod paparan, opasiti, dan tayangan slaid diuruskan dalam galeri.",
    "btnUploadBg": "Muat Naik Kertas Dinding",
    "btnManageBg": "Urus Galeri",
    "newtabStatusLabel": "Status Tab Baru",
    "btnHomepageReset": "Pulihkan Butang Pengepala",
    "btnNewtabToggle": "Pulihkan Tab Baru Lalai",
    "btnDeadLink": "Pemeriksa Pautan Rosak",
    "btnCreateFolder": "Folder Baru",
    "brandLogoSubtitle": "Kanvas Penanda Buku Pelayar",
    "googleVoiceTitle": "Carian Suara",
    "googleLensTitle": "Cari dengan Imej",
    "googleAiModeText": "Mod AI",
    "googleAiModeTitle": "Tukar mod paparan",
    "btnNewtabToggleEnable": "Aktifkan CanvasTab Tab Baru",
    "newtabActiveNormal": "Tab Baru Diaktifkan",
    "newtabActiveHover": "Nyahaktifkan",
    "newtabActiveTitle": "Klik untuk memulihkan halaman Tab Baru lalai sistem",
    "newtabInactiveText": "Aktifkan Tab Baru",
    "newtabInactiveTitle": "Tetapkan CanvasTab sebagai halaman Tab Baru anda",
    "newtabStatusActive": "Diuruskan oleh CanvasTab",
    "newtabStatusInactive": "Tab Baru Lalai Sistem",
    "theme_dark": "Gelap Tengah Malam",
    "theme_light": "Kaca Terang",
    "theme_aurora": "Neon Aurora",
    "theme_ocean": "Lautan Dalam",
    "theme_forest": "Hijau Hutan",
    "theme_sunset": "Oren Senja",
    "theme_sakura": "Merah Jambu Sakura",
    "theme_cyberpunk": "Cyberpunk Neon",
    "theme_auto": "Automatik (Siang/Malam)"
  },
  "sv": {
    "ctxAdd": "Skapa undermapp",
    "ctxRename": "Byt namn på mapp",
    "ctxDelete": "Ta bort mappen",
    "appName": "📌 CanvasTab Bokmärken",
    "manageMode": "🗃️ Hantera",
    "visualMode": "🎨 Visuell",
    "viewCard": "🎴 Kort",
    "viewList": "📝 Lista",
    "viewIcon": "📱 Ikoner",
    "searchPlaceholder": "Sök efter bokmärken, länkar eller mappar...",
    "loadingFolders": "Laddar mappar...",
    "versionTag": "v2.5.0 | Bakgrundsbilder bildspel",
    "allBookmarks": "Alla bokmärken",
    "folderStatsAll": "Totalt {count} bokmärkeslänkar samlade",
    "folderStatsFolder": "Innehåller {folders} mappar, {links} länkar",
    "folderStatsVisual": "Visuellt läge | {folders} mappar, {links} länkar",
    "emptyState": "Inga undermappar eller bokmärken hittades här~",
    "modalFolderTitle": "Mappinnehåll",
    "folderCardCount": "{count} objekt",
    "statsSearch": "Sök | Hittade {folders} mappar, {links} länkar",
    "tooltipBack": "Tillbaka till överordnad",
    "tooltipClose": "Stäng fönster",
    "drawerTitle": "Kontrollcenter",
    "secMode": "Puls-läge",
    "secModeDesc": "Växla mellan förenklad hanterare och gränslös visuell instrumentpanel",
    "secLayout": "Sökfältslayout",
    "secLayoutDesc": "Justera sökboxens position och instrumentpanelens synlighet",
    "layoutGoogleVisual": "Sök + Instrumentpanel",
    "layoutGoogleCollapse": "Sök + Låda",
    "layoutPureVisual": "Klassiskt bokmärkesfält",
    "secView": "Bokmärkesstil",
    "secViewDesc": "Växla rutnätslayout för bokmärkeskort",
    "secTheme": "Personligt tema",
    "secThemeDesc": "Välj globalt systemfärgtema",
    "secLang": "Språk",
    "secWallpaper": "Inställningar för bakgrundsbild",
    "wallpaperDrawerDesc": "På/av, visningslägen, opacitet och bildspelsinställningar hanteras i galleriet.",
    "btnUploadBg": "Ladda upp bakgrundsbild",
    "btnManageBg": "Hantera galleri",
    "newtabStatusLabel": "Ny flik-status",
    "btnHomepageReset": "Återställ rubrikknapp",
    "btnNewtabToggle": "Återställ standard ny flik",
    "btnDeadLink": "Kontrollera brutna länkar",
    "btnCreateFolder": "Ny mapp",
    "brandLogoSubtitle": "Browser bokmärkesduk",
    "googleVoiceTitle": "Röstsökning",
    "googleLensTitle": "Sök med bild",
    "googleAiModeText": "AI-läge",
    "googleAiModeTitle": "Växla visningsläge",
    "btnNewtabToggleEnable": "Aktivera CanvasTab Ny Flik",
    "newtabActiveNormal": "Ny flik aktiverad",
    "newtabActiveHover": "Inaktivera",
    "newtabActiveTitle": "Klicka för att återställa systemets standard ny fliksida",
    "newtabInactiveText": "Aktivera Ny Flik",
    "newtabInactiveTitle": "Ställ in CanvasTab som din nya fliksida",
    "newtabStatusActive": "Hanteras av CanvasTab",
    "newtabStatusInactive": "Systemets standard ny flik",
    "theme_dark": "Midnattsmörker",
    "theme_light": "Ljust Glas",
    "theme_aurora": "Neon Aurora",
    "theme_ocean": "Djupt Hav",
    "theme_forest": "Skogsgrön",
    "theme_sunset": "Solnedgångsbrand",
    "theme_sakura": "Körsbärsrosa",
    "theme_cyberpunk": "Cyberpunk Neon",
    "theme_auto": "Auto (Dag/Natt)"
  },
  "no": {
    "ctxAdd": "Opprett undermappe",
    "ctxRename": "Gi nytt navn til mappe",
    "ctxDelete": "Slett mappen",
    "appName": "📌 CanvasTab Bokmerker",
    "manageMode": "🗃️ Administrer",
    "visualMode": "🎨 Visuell",
    "viewCard": "🎴 Kort",
    "viewList": "📝 Liste",
    "viewIcon": "📱 Ikoner",
    "searchPlaceholder": "Søk etter bokmerker, lenker eller mapper...",
    "loadingFolders": "Laster mapper...",
    "versionTag": "v2.5.0 | Bakgrunnsbilde lysbildefremvisning",
    "allBookmarks": "Alle bokmerker",
    "folderStatsAll": "Totalt {count} bokmerkelenker samlet",
    "folderStatsFolder": "Innehåller {folders} mapper, {links} lenker",
    "folderStatsVisual": "Visuell modus | {folders} mapper, {links} lenker",
    "emptyState": "Ingen undermapper eller bokmerker funnet her~",
    "modalFolderTitle": "Mappeinnhold",
    "folderCardCount": "{count} elementer",
    "statsSearch": "Søk | Fant {folders} mapper, {links} lenker",
    "tooltipBack": "Tilbake til overordnet",
    "tooltipClose": "Lukk vindu",
    "drawerTitle": "Kontrollsenter",
    "secMode": "Dashboard-modus",
    "secModeDesc": "Bytt mellom forenklet behandler og grenseløst visuelt dashbord",
    "secLayout": "Søkelinjelayout",
    "secLayoutDesc": "Juster søkeboksposisjon og dashbordsynlighet",
    "layoutGoogleVisual": "Søk + Dashbord",
    "layoutGoogleCollapse": "Søk + Skuff",
    "layoutPureVisual": "Klassisk bokmerkelinje",
    "secView": "Bokmerkestil",
    "secViewDesc": "Bytt rutenettoppsett for bokmerkekort",
    "secTheme": "Personlig tema",
    "secThemeDesc": "Velg globalt systemfargetema",
    "secLang": "Språk",
    "secWallpaper": "Bakgrunnsinnstillinger",
    "wallpaperDrawerDesc": "På/av, visningsmoduser, opasitet og lysbildefremvisning administreres i galleriet.",
    "btnUploadBg": "Last opp bakgrunnsbilde",
    "btnManageBg": "Administrer galleri",
    "newtabStatusLabel": "Ny fane-status",
    "btnHomepageReset": "Gjenopprett overskriftsknapp",
    "btnNewtabToggle": "Gjenopprett standard ny fane",
    "btnDeadLink": "Sjekk døde lenker",
    "btnCreateFolder": "Ny mappe",
    "brandLogoSubtitle": "Nettleser bokmerkeduk",
    "googleVoiceTitle": "Talesøk",
    "googleLensTitle": "Søk med bilde",
    "googleAiModeText": "AI-modus",
    "googleAiModeTitle": "Bytt visningsmodus",
    "btnNewtabToggleEnable": "Aktiver CanvasTab Ny Fane",
    "newtabActiveNormal": "Ny fane aktivert",
    "newtabActiveHover": "Deaktiver",
    "newtabActiveTitle": "Klikk for å gjenopprette systemets standard ny faneside",
    "newtabInactiveText": "Aktiver Ny Fane",
    "newtabInactiveTitle": "Sett CanvasTab som din nye faneside",
    "newtabStatusActive": "Administreres av CanvasTab",
    "newtabStatusInactive": "Systemets standard ny fane",
    "theme_dark": "Midnattsmørke",
    "theme_light": "Lyst Glass",
    "theme_aurora": "Neon Aurora",
    "theme_ocean": "Dypt Hav",
    "theme_forest": "Skogsgrønn",
    "theme_sunset": "Solnedgangsoransje",
    "theme_sakura": "Kirsebærrosa",
    "theme_cyberpunk": "Cyberpunk Neon",
    "theme_auto": "Auto (Dag/Natt)"
  },
  "da": {
    "ctxAdd": "Opret undermappe",
    "ctxRename": "Omdøb mappe",
    "ctxDelete": "Slet mappe",
    "appName": "📌 CanvasTab Bogmærker",
    "manageMode": "🗃️ Håndter",
    "visualMode": "🎨 Visuel",
    "viewCard": "🎴 Kort",
    "viewList": "📝 Liste",
    "viewIcon": "📱 Ikoner",
    "searchPlaceholder": "Søg i bogmærker, links eller mapper...",
    "loadingFolders": "Indlæser mapper...",
    "versionTag": "v2.5.0 | Baggrunds-diasshow",
    "allBookmarks": "Alle bogmærker",
    "folderStatsAll": "I alt {count} bogmærkelinks indsamlet",
    "folderStatsFolder": "Indeholder {folders} mapper, {links} links",
    "folderStatsVisual": "Visuel visning | {folders} mapper, {links} links",
    "emptyState": "Ingen undermapper eller bogmærker fundet her~",
    "modalFolderTitle": "Mappeindhold",
    "folderCardCount": "{count} elementer",
    "statsSearch": "Søg | Fandt {folders} mapper, {links} links",
    "tooltipBack": "Tilbage til overordnet",
    "tooltipClose": "Luk",
    "drawerTitle": "Kontrolcenter",
    "secMode": "Dashboard-tilstand",
    "secModeDesc": "Skift mellem forenklet administrator og grænseløst visuelt dashboard",
    "secLayout": "Søgefelt-layout",
    "secLayoutDesc": "Juster søgefeltets position og dashboardets synlighed",
    "layoutGoogleVisual": "Søg + Dashboard",
    "layoutGoogleCollapse": "Søg + Skuffe",
    "layoutPureVisual": "Klassisk bogmærkelinje",
    "secView": "Bogmærkestil",
    "secViewDesc": "Skift gitterlayout for bogmærkekort",
    "secTheme": "Personligt tema",
    "secThemeDesc": "Vælg globalt systemfarvetema",
    "secLang": "Sprog",
    "secWallpaper": "Indstillinger for baggrundsbillede",
    "wallpaperDrawerDesc": "Til/fra, visningstilstande, klarhed og diasshow-indstillinger administreres i galleriet.",
    "btnUploadBg": "Upload baggrundsbillede",
    "btnManageBg": "Administrer galleri",
    "newtabStatusLabel": "Ny fane-status",
    "btnHomepageReset": "Gendan overskriftsknap",
    "btnNewtabToggle": "Gendan standard ny fane",
    "btnDeadLink": "Tjek for døde links",
    "btnCreateFolder": "Ny mappe",
    "brandLogoSubtitle": "Browser bogmærkedug",
    "googleVoiceTitle": "Stemsøgning",
    "googleLensTitle": "Søg med billede",
    "googleAiModeText": "AI-tilstand",
    "googleAiModeTitle": "Skift visningstilstand",
    "btnNewtabToggleEnable": "Aktivér CanvasTab Ny Fane",
    "newtabActiveNormal": "Ny fane aktiveret",
    "newtabActiveHover": "Deaktivér",
    "newtabActiveTitle": "Klik for at gendanne systemets standard ny faneside",
    "newtabInactiveText": "Aktivér Ny Fane",
    "newtabInactiveTitle": "Indstil CanvasTab som din nye faneside",
    "newtabStatusActive": "Administreres af CanvasTab",
    "newtabStatusInactive": "Systemets standard ny fane",
    "theme_dark": "Midnatssort",
    "theme_light": "Lyst Glas",
    "theme_aurora": "Neon Aurora",
    "theme_ocean": "Dybt Hav",
    "theme_forest": "Skovgrøn",
    "theme_sunset": "Solnedgangsorange",
    "theme_sakura": "Kirsebærrosa",
    "theme_cyberpunk": "Cyberpunk Neon",
    "theme_auto": "Auto (Dag/Nat)"
  },
  "fi": {
    "ctxAdd": "Luo alikansio",
    "ctxRename": "Nimeä kansio uudelleen",
    "ctxDelete": "Poista kansio",
    "appName": "📌 CanvasTab Kirjanmerkit",
    "manageMode": "🗃️ Hallitse",
    "visualMode": "🎨 Visuaalinen",
    "viewCard": "🎴 Kortit",
    "viewList": "📝 Lista",
    "viewIcon": "📱 Kuvakkeet",
    "searchPlaceholder": "Etsi kirjanmerkkejä, linkkejä tai kansioita...",
    "loadingFolders": "Ladataan kansioita...",
    "versionTag": "v2.5.0 | Taustakuvan diaesitys",
    "allBookmarks": "Kaikki kirjanmerkit",
    "folderStatsAll": "Yhteensä {count} kirjanmerkkilinkkiä kerätty",
    "folderStatsFolder": "Sisältää {folders} kansiota, {links} linkkiä",
    "folderStatsVisual": "Visuaalinen tila | {folders} kansiota, {links} linkkiä",
    "emptyState": "Ei alikansioita tai kirjanmerkkejä täällä~",
    "modalFolderTitle": "Kansion sisältö",
    "folderCardCount": "{count} kohdetta",
    "statsSearch": "Haku | Löytyi {folders} kansiota, {links} linkkiä",
    "tooltipBack": "Takaisin yläkansioon",
    "tooltipClose": "Sulje",
    "drawerTitle": "Ohjauskeskus",
    "secMode": "Dashboard-tila",
    "secModeDesc": "Vaihda yksinkertaisen hallinnan ja rajattoman visuaalisen ohjauspaneelin välillä",
    "secLayout": "Hakupalkin asettelu",
    "secLayoutDesc": "Säädä hakukentän sijaintia ja ohjauspaneelin näkyvyyttä",
    "layoutGoogleVisual": "Haku + Ohjauspaneeli",
    "layoutGoogleCollapse": "Haku + Vetolaatikko",
    "layoutPureVisual": "Klassinen kirjanmerkkipalkki",
    "secView": "Kirjanmerkityyli",
    "secViewDesc": "Vaihda kirjanmerkkikorttien ruudukkoasettelua",
    "secTheme": "Personoitu teema",
    "secThemeDesc": "Valitse järjestelmän yleinen väriteema",
    "secLang": "Kieli",
    "secWallpaper": "Taustakuvan asetukset",
    "wallpaperDrawerDesc": "Päälle/pois, näyttötilat, selkeys ja diaesityksen asetukset hallitaan galleriassa.",
    "btnUploadBg": "Lataa taustakuva",
    "btnManageBg": "Hallitse galleriaa",
    "newtabStatusLabel": "Uusi välilehti -tila",
    "btnHomepageReset": "Palauta yläpainike",
    "btnNewtabToggle": "Palauta oletus uusi välilehti",
    "btnDeadLink": "Tarkista kuolleet linkit",
    "btnCreateFolder": "Uusi kansio",
    "brandLogoSubtitle": "Selaimen kirjanmerkkikangas",
    "googleVoiceTitle": "Äänihaku",
    "googleLensTitle": "Hae kuvalla",
    "googleAiModeText": "AI-tila",
    "googleAiModeTitle": "Vaihda näyttötilaa",
    "btnNewtabToggleEnable": "Ota CanvasTab Uusi välilehti käyttöön",
    "newtabActiveNormal": "Uusi välilehti käytössä",
    "newtabActiveHover": "Poista käytöstä",
    "newtabActiveTitle": "Napsauta palauttaaksesi järjestelmän oletusarvoisen uuden välilehden",
    "newtabInactiveText": "Ota uusi välilehti käyttöön",
    "newtabInactiveTitle": "Aseta CanvasTab uuden välilehden sivuksi",
    "newtabStatusActive": "CanvasTabin hallinnassa",
    "newtabStatusInactive": "Järjestelmän oletus uusi välilehti",
    "theme_dark": "Keskiyön Pimeys",
    "theme_light": "Kirkas Lasi",
    "theme_aurora": "Neon Aurora",
    "theme_ocean": "Syvä Meri",
    "theme_forest": "Metsänvihreä",
    "theme_sunset": "Auringonlasku Oranssi",
    "theme_sakura": "Kirsikankukkarosa",
    "theme_cyberpunk": "Cyberpunk Neon",
    "theme_auto": "Automaattinen (Päivä/Yö)"
  },
  "cs": {
    "ctxAdd": "Vytvořit podsložku",
    "ctxRename": "Přejmenovat složku",
    "ctxDelete": "Smazat složku",
    "appName": "📌 Záložky CanvasTab",
    "manageMode": "🗃️ Správce",
    "visualMode": "🎨 Vizuální",
    "viewCard": "🎴 Karty",
    "viewList": "📝 Seznam",
    "viewIcon": "📱 Ikony",
    "searchPlaceholder": "Hledat záložky, odkazy nebo složky...",
    "loadingFolders": "Načítání složek...",
    "versionTag": "v2.5.0 | Prezentace tapet",
    "allBookmarks": "Všechny záložky",
    "folderStatsAll": "Celkem shromážděno {count} odkazů záložek",
    "folderStatsFolder": "Obsahuje {folders} složek, {links} odkazů",
    "folderStatsVisual": "Vizuální režim | {folders} složek, {links} odkazů",
    "emptyState": "Nebyly zde nalezeny žádné podsložky ani záložky~",
    "modalFolderTitle": "Obsah složky",
    "folderCardCount": "{count} položek",
    "statsSearch": "Hledat | Nalezeno {folders} složek, {links} odkazů",
    "tooltipBack": "Zpět do nadřazené složky",
    "tooltipClose": "Zavřít okno",
    "drawerTitle": "Ovládací centrum",
    "secMode": "Režim panelu",
    "secModeDesc": "Přepnout mezi zjednodušeným správcem a bezrámovým vizuálním panelem",
    "secLayout": "Uspořádání vyhledávací lišty",
    "secLayoutDesc": "Upravit pozici vyhledávacího pole a viditelnost panelu",
    "layoutGoogleVisual": "Vyhledávání + Panel",
    "layoutGoogleCollapse": "Vyhledávání + Zásuvka",
    "layoutPureVisual": "Klasická lišta záložek",
    "secView": "Styl záložek",
    "secViewDesc": "Přepnout mřížkové uspořádání karet záložek",
    "secTheme": "Personalizované téma",
    "secThemeDesc": "Vybrat globální barevné téma systému",
    "secLang": "Jazyk",
    "secWallpaper": "Nastavení tapety na pozadí",
    "wallpaperDrawerDesc": "Zapnutí, režimy zobrazení, průhlednost a nastavení prezentace se spravují v galerii.",
    "btnUploadBg": "Nahrát tapetu",
    "btnManageBg": "Spravovat galerii",
    "newtabStatusLabel": "Stav nové karty",
    "btnHomepageReset": "Obnovit horní tlačítko",
    "btnNewtabToggle": "Obnovit výchozí novou kartu",
    "btnDeadLink": "Zkontrolovat nefunkční odkazy",
    "btnCreateFolder": "Nová složka",
    "brandLogoSubtitle": "Plátno se záložkami prohlížeče",
    "googleVoiceTitle": "Hlasové vyhledávání",
    "googleLensTitle": "Hledat podle obrázku",
    "googleAiModeText": "Režim AI",
    "googleAiModeTitle": "Přepnout režim zobrazení",
    "btnNewtabToggleEnable": "Aktivovat CanvasTab Novou kartu",
    "newtabActiveNormal": "Nová karta aktivována",
    "newtabActiveHover": "Deaktivovat",
    "newtabActiveTitle": "Klikněte pro obnovení výchozí systémové stránky nové karty",
    "newtabInactiveText": "Aktivovat Novou kartu",
    "newtabInactiveTitle": "Nastavit CanvasTab jako vaši stránku nové karty",
    "newtabStatusActive": "Spravováno CanvasTabem",
    "newtabStatusInactive": "Výchozí nová karta systému",
    "theme_dark": "Půlnoční Tma",
    "theme_light": "Světlé Sklo",
    "theme_aurora": "Neonová Aurora",
    "theme_ocean": "Hluboký Oceán",
    "theme_forest": "Lesní Zeleň",
    "theme_sunset": "Zapadající Oranžová",
    "theme_sakura": "Třešňová Růžová",
    "theme_cyberpunk": "Cyberpunk Neon",
    "theme_auto": "Auto (Den/Noc)"
  },
  "el": {
    "ctxAdd": "Δημιουργία υποφακέλου",
    "ctxRename": "Μετονομασία φακέλου",
    "ctxDelete": "Διαγραφή φακέλου",
    "appName": "📌 CanvasTab Σελιδοδείκτες",
    "manageMode": "🗃️ Διαχείριση",
    "visualMode": "🎨 Οπτική",
    "viewCard": "🎴 Κάρτες",
    "viewList": "📝 Λίστα",
    "viewIcon": "📱 Εικονίδια",
    "searchPlaceholder": "Αναζήτηση σελιδοδεικτών, συνδέσμων ή φακέλων...",
    "loadingFolders": "Φόρτωση φακέλων...",
    "versionTag": "v2.5.0 | Παρουσίαση φόντου",
    "allBookmarks": "Όλοι οι σελιδοδείκτες",
    "folderStatsAll": "Συνολικά συλλέχθηκαν {count} σύνδεσμοι σελιδοδεικτών",
    "folderStatsFolder": "Περιέχει {folders} φακέλους, {links} συνδέσμους",
    "folderStatsVisual": "Οπτική προβολή | {folders} φάκελοι, {links} σύνδεσμοι",
    "emptyState": "Δεν βρέθηκαν υποφάκελοι ή σύνδεσμοι εδώ~",
    "modalFolderTitle": "Περιεχόμενο φακέλου",
    "folderCardCount": "{count} στοιχεία",
    "statsSearch": "Αναζήτηση | Βρέθηκαν {folders} φάκελοι, {links} σύνδεσμοι",
    "tooltipBack": "Επιστροφή στον γονικό φάκελο",
    "tooltipClose": "Κλείσιμο",
    "drawerTitle": "Κέντρο ελέγχου",
    "secMode": "Λειτουργία Dashboard",
    "secModeDesc": "Εναλλαγή μεταξύ απλής διαχείρισης και οπτικού dashboard χωρίς περιθώρια",
    "secLayout": "Διάταξη γραμμής αναζήτησης",
    "secLayoutDesc": "Προσαρμογή θέσης πλαισίου αναζήτησης και ορατότητας του dashboard",
    "layoutGoogleVisual": "Αναζήτηση + Dashboard",
    "layoutGoogleCollapse": "Αναζήτηση + Συρτάρι",
    "layoutPureVisual": "Κλασική γραμμή σελιδοδεικτών",
    "secView": "Στυλ σελιδοδεικτών",
    "secViewDesc": "Εναλλαγή διάταξης πλέγματος καρτών σελιδοδεικτών",
    "secTheme": "Εξατομικευμένο θέμα",
    "secThemeDesc": "Επιλογή γενικού θέματος χρωμάτων συστήματος",
    "secLang": "Γλώσσα",
    "secWallpaper": "Ρυθμίσεις ταπετσαρίας φόντου",
    "wallpaperDrawerDesc": "Οι διακόπτες, οι λειτουργίες προβολής, η διαφάνεια και οι ρυθμίσεις παρουσίασης διαχειρίζονται στη γκαλερί.",
    "btnUploadBg": "Μεταφόρτωση ταπετσαρίας",
    "btnManageBg": "Διαχείριση γκαλερί",
    "newtabStatusLabel": "Κατάσταση Νέας Καρτέλας",
    "btnHomepageReset": "Επαναφορά κουμπιού κεφαλίδας",
    "btnNewtabToggle": "Επαναφορά προεπιλεγμένης νέας καρτέλας",
    "btnDeadLink": "Έλεγχος νεκρών συνδέσμων",
    "btnCreateFolder": "Νέος φάκελος",
    "brandLogoSubtitle": "Καμβάς σελιδοδεικτών προγράμματος περιήγησης",
    "googleVoiceTitle": "Φωνητική αναζήτηση",
    "googleLensTitle": "Αναζήτηση με εικόνα",
    "googleAiModeText": "Λειτουργία AI",
    "googleAiModeTitle": "Εναλλαγή λειτουργίας προβολής",
    "btnNewtabToggleEnable": "Ενεργοποίηση CanvasTab Νέας Καρτέλας",
    "newtabActiveNormal": "Η νέα καρτέλα ενεργοποιήθηκε",
    "newtabActiveHover": "Απενεργοποίηση",
    "newtabActiveTitle": "Κάντε κλικ για να επαναφέρετε την προεπιλεγμένη σελίδα νέας καρτέλας του συστήματος",
    "newtabInactiveText": "Ενεργοποίηση Νέας Καρτέλας",
    "newtabInactiveTitle": "Ορίστε το CanvasTab ως σελίδα νέας καρτέλας",
    "newtabStatusActive": "Διαχειρίζεται από το CanvasTab",
    "newtabStatusInactive": "Προεπιλεγμένη νέα καρτέλα συστήματος",
    "theme_dark": "Σκοτάδι Μεσάνυχτων",
    "theme_light": "Γυαλί Φωτός",
    "theme_aurora": "Αυγή Νέον",
    "theme_ocean": "Βαθύς Ωκεανός",
    "theme_forest": "Πράσινο Δάσος",
    "theme_sunset": "Πορτοκαλί Ηλιοβασίλεμα",
    "theme_sakura": "Ροζ Σακούρα",
    "theme_cyberpunk": "Cyberpunk Νέον",
    "theme_auto": "Αυτόματο (Ημέρα/Νύχτα)"
  },
  "he": {
    "ctxAdd": "צור תת-תיקייה",
    "ctxRename": "שנה שם תיקייה",
    "ctxDelete": "מחק תיקייה זו",
    "appName": "📌 סימניות CanvasTab",
    "manageMode": "🗃️ ניהול",
    "visualMode": "🎨 ויזואלי",
    "viewCard": "🎴 כרטיסים",
    "viewList": "📝 רשימה",
    "viewIcon": "📱 סמלים",
    "searchPlaceholder": "חיפוש סימניות, קישורים או תיקיות...",
    "loadingFolders": "טוען תיקיות...",
    "versionTag": "v2.5.0 | מצגת רקעים",
    "allBookmarks": "כל הסימניות",
    "folderStatsAll": "סך הכל נאספו {count} קישורי סימניות",
    "folderStatsFolder": "מכיל {folders} תיקיות, {links} קישורים",
    "folderStatsVisual": "מצב ויזואלי | {folders} תיקיות, {links} קישורים",
    "emptyState": "לא נמצאו כאן תתי-תיקיות או קישורי סימניות~",
    "modalFolderTitle": "תוכן התיקייה",
    "folderCardCount": "{count} פריטים",
    "statsSearch": "חיפוש | נמצאו {folders} תיקיות, {links} קישורים",
    "tooltipBack": "חזור לתיקיית האם",
    "tooltipClose": "סגור",
    "drawerTitle": "מרכז בקרה",
    "secMode": "מצב לוח בקרה",
    "secModeDesc": "מעבר בין מנהל פשוט ללוח בקרה ויזואלי ללא שוליים",
    "secLayout": "פריסת סרגל חיפוש",
    "secLayoutDesc": "כוונן את מיקום תיבת החיפוש ואת נראות לוח הבקרה",
    "layoutGoogleVisual": "חיפוש + לוח בקרה",
    "layoutGoogleCollapse": "חיפוש + מגירה",
    "layoutPureVisual": "סרגל סימניות קלאסי",
    "secView": "סגנון סימניות",
    "secViewDesc": "שינוי פריסת רשת כרטיסי הסימניות",
    "secTheme": "ערכת נושא אישית",
    "secThemeDesc": "בחירת ערכת נושא לצבעי המערכת הכללית",
    "secLang": "שפה",
    "secWallpaper": "הגדרות רקע תמונה",
    "wallpaperDrawerDesc": "מתגי הפעלה, מצבי תצוגה, שקיפות והגדרות מצגת מנוהלים בגלריה.",
    "btnUploadBg": "העלה רקע",
    "btnManageBg": "נהל גלריה",
    "newtabStatusLabel": "מצב כרטיסייה חדשה",
    "btnHomepageReset": "שחזר כפתור כותרת",
    "btnNewtabToggle": "שחזר כרטיסייה חדשה כברירת מחדל",
    "btnDeadLink": "בודק קישורים שבורים",
    "btnCreateFolder": "תיקייה חדשה",
    "brandLogoSubtitle": "קנבס סימניות הדפדפן",
    "googleVoiceTitle": "חיפוש קולי",
    "googleLensTitle": "חיפוש לפי תמונה",
    "googleAiModeText": "מצב AI",
    "googleAiModeTitle": "החלף מצב תצוגה",
    "btnNewtabToggleEnable": "הפעל את CanvasTab ככרטיסייה חדשה",
    "newtabActiveNormal": "כרטיסייה חדשה מופעלת",
    "newtabActiveHover": "השבת",
    "newtabActiveTitle": "לחץ כדי לשחזר את דף הכרטיסייה החדשה כברירת מחדל של המערכת",
    "newtabInactiveText": "הפעל כרטיסייה חדשה",
    "newtabInactiveTitle": "הגדר את CanvasTab כדף הכרטיסייה החדשה שלך",
    "newtabStatusActive": "מנוהל על ידי CanvasTab",
    "newtabStatusInactive": "כרטיסיית ברירת מחדל של המערכת",
    "theme_dark": "חושך חצות",
    "theme_light": "זכוכית בהירה",
    "theme_aurora": "אורורה ניאון",
    "theme_ocean": "אוקיינוס עמוק",
    "theme_forest": "ירוק יער",
    "theme_sunset": "כתום שקיעה",
    "theme_sakura": "ורוד סאקורה",
    "theme_cyberpunk": "סייברפאנק ניאון",
    "theme_auto": "אוטומטי (יום/לילה)"
  },
  "hu": {
    "ctxAdd": "Új almappa létrehozása",
    "ctxRename": "Mappa átnevezése",
    "ctxDelete": "Mappa törlése",
    "appName": "📌 CanvasTab Könyvjelzők",
    "manageMode": "🗃️ Kezelés",
    "visualMode": "🎨 Vizuális",
    "viewCard": "🎴 Kártyák",
    "viewList": "📝 Lista",
    "viewIcon": "📱 Ikonok",
    "searchPlaceholder": "Könyvjelzők, linkek vagy mappák keresése...",
    "loadingFolders": "Mappák betöltése...",
    "versionTag": "v2.5.0 | Háttérkép diavetítés",
    "allBookmarks": "Összes könyvjelző",
    "folderStatsAll": "Összesen {count} könyvjelző link összegyűjtve",
    "folderStatsFolder": "{folders} mappát, {links} linket tartalmaz",
    "folderStatsVisual": "Vizuális mód | {folders} mappa, {links} link",
    "emptyState": "Nem találhatók itt almappák vagy könyvjelző linkek~",
    "modalFolderTitle": "Mappa tartalma",
    "folderCardCount": "{count} elem",
    "statsSearch": "Keresés | {folders} mappa, {links} link találva",
    "tooltipBack": "Vissza a szülőmappához",
    "tooltipClose": "Bezárás",
    "drawerTitle": "Vezérlőközpont",
    "secMode": "Vezérlőpult mód",
    "secModeDesc": "Váltás az egyszerűsített kezelő és a keret nélküli vizuális vezérlőpult között",
    "secLayout": "Keresősáv elrendezése",
    "secLayoutDesc": "A keresőmező pozíciójának és a vezérlőpult láthatóságának beállítása",
    "layoutGoogleVisual": "Keresés + Vezérlőpult",
    "layoutGoogleCollapse": "Keresés + Fiók",
    "layoutPureVisual": "Klasszikus könyvjelzősáv",
    "secView": "Könyvjelző stílusa",
    "secViewDesc": "Váltás a könyvjelzőkártyák rácsos elrendezésére",
    "secTheme": "Személyre szabott téma",
    "secThemeDesc": "Rendszerszintű globális színtéma kiválasztása",
    "secLang": "Nyelv",
    "secWallpaper": "Háttérkép beállításai",
    "wallpaperDrawerDesc": "A be/kikapcsolás, a megjelenítési módok, az átlátszóság és a diavetítés beállításai a galériában kezelhetők.",
    "btnUploadBg": "Háttérkép feltöltése",
    "btnManageBg": "Galéria kezelése",
    "newtabStatusLabel": "Új lap állapota",
    "btnHomepageReset": "Fejlécgomb visszaállítása",
    "btnNewtabToggle": "Alapértelmezett új lap visszaállítása",
    "btnDeadLink": "Törött linkek ellenőrzése",
    "btnCreateFolder": "Új mappa",
    "brandLogoSubtitle": "Böngésző könyvjelző vászon",
    "googleVoiceTitle": "Hangalapú keresés",
    "googleLensTitle": "Keresés kép alapján",
    "googleAiModeText": "AI mód",
    "googleAiModeTitle": "Megjelenítési mód váltása",
    "btnNewtabToggleEnable": "CanvasTab Új lap engedélyezése",
    "newtabActiveNormal": "Új lap engedélyezve",
    "newtabActiveHover": "Letiltás",
    "newtabActiveTitle": "Kattintson ide a rendszer alapértelmezett új lap oldalának visszaállításához",
    "newtabInactiveText": "Új lap engedélyezése",
    "newtabInactiveTitle": "Állítsa be a CanvasTab-ot új lapként",
    "newtabStatusActive": "A CanvasTab által felügyelt",
    "newtabStatusInactive": "A rendszer alapértelmezett új lapja",
    "theme_dark": "Éjféli Sötétség",
    "theme_light": "Világos Üveg",
    "theme_aurora": "Neon Aurora",
    "theme_ocean": "Mély Óceán",
    "theme_forest": "Erdőzöld",
    "theme_sunset": "Naplemente Narancs",
    "theme_sakura": "Cseresznyevirág Rózsaszín",
    "theme_cyberpunk": "Cyberpunk Neon",
    "theme_auto": "Auto (Nappal/Éjjel)"
  },
  "ro": {
    "ctxAdd": "Creează subdosar",
    "ctxRename": "Redenumește dosarul",
    "ctxDelete": "Șterge dosarul",
    "appName": "📌 Semne de carte CanvasTab",
    "manageMode": "🗃️ Administrare",
    "visualMode": "🎨 Vizual",
    "viewCard": "🎴 Carduri",
    "viewList": "📝 Listă",
    "viewIcon": "📱 Pictograme",
    "searchPlaceholder": "Caută semne de carte, linkuri sau dosare...",
    "loadingFolders": "Se încarcă dosarele...",
    "versionTag": "v2.5.0 | Prezentare imagini de fundal",
    "allBookmarks": "Toate semnele de carte",
    "folderStatsAll": "Total de {count} linkuri colectate",
    "folderStatsFolder": "Conține {folders} dosare, {links} linkuri",
    "folderStatsVisual": "Mod Vizual | {folders} dosare, {links} linkuri",
    "emptyState": "Nu s-au găsit subdosare sau semne de carte aici~",
    "modalFolderTitle": "Conținutul dosarului",
    "folderCardCount": "{count} elemente",
    "statsSearch": "Căutare | S-au găsit {folders} dosare, {links} linkuri",
    "tooltipBack": "Înapoi la dosarul părinte",
    "tooltipClose": "Închide",
    "drawerTitle": "Centru de control",
    "secMode": "Mod Dashboard",
    "secModeDesc": "Comutați între managerul simplificat și dashboardul vizual fără margini",
    "secLayout": "Băra de căutare layout",
    "secLayoutDesc": "Ajustați poziția căutării și vizibilitatea dashboardului",
    "layoutGoogleVisual": "Căutare + Dashboard",
    "layoutGoogleCollapse": "Căutare + Sertar",
    "layoutPureVisual": "Bara clasică de semne de carte",
    "secView": "Stil semne de carte",
    "secViewDesc": "Schimbați aspectul grilei cardurilor",
    "secTheme": "Temă personalizată",
    "secThemeDesc": "Selectați tema de culori globală a sistemului",
    "secLang": "Limbă",
    "secWallpaper": "Setări imagine de fundal",
    "wallpaperDrawerDesc": "Comutatoarele, modurile de afișare, opacitatea și slideshow-ul se gestionează în galerie.",
    "btnUploadBg": "Încarcă imagine de fundal",
    "btnManageBg": "Administrează galeria",
    "newtabStatusLabel": "Stare Tab Nou",
    "btnHomepageReset": "Restaurează butonul antet",
    "btnNewtabToggle": "Restaurează Tab Nou implicit",
    "btnDeadLink": "Verificare linkuri nefuncționale",
    "btnCreateFolder": "Dosar nou",
    "brandLogoSubtitle": "Pânza de semne de carte a browserului",
    "googleVoiceTitle": "Căutare vocală",
    "googleLensTitle": "Căutare după imagine",
    "googleAiModeText": "Mod AI",
    "googleAiModeTitle": "Comută modul de afișare",
    "btnNewtabToggleEnable": "Activează CanvasTab Tab Nou",
    "newtabActiveNormal": "Tab Nou activat",
    "newtabActiveHover": "Dezactivează",
    "newtabActiveTitle": "Faceți clic pentru a restaura pagina implicită de tab nou a sistemului",
    "newtabInactiveText": "Activează Tab Nou",
    "newtabInactiveTitle": "Setați CanvasTab ca pagină de tab nou",
    "newtabStatusActive": "Administrat de CanvasTab",
    "newtabStatusInactive": "Tab-ul nou implicit al sistemului",
    "theme_dark": "Întuneric de Miez de Nopte",
    "theme_light": "Sticlă Luminoasă",
    "theme_aurora": "Aurora de Neon",
    "theme_ocean": "Ocean Profund",
    "theme_forest": "Verde Pădure",
    "theme_sunset": "Portocaliu Apus",
    "theme_sakura": "Roz Sakura",
    "theme_cyberpunk": "Cyberpunk Neon",
    "theme_auto": "Auto (Zi/Noapte)"
  },
  "uk": {
    "ctxAdd": "Створити підпапку",
    "ctxRename": "Перейменувати папку",
    "ctxDelete": "Видалити цю папку",
    "appName": "📌 Візуальні закладки CanvasTab",
    "manageMode": "🗃️ Менеджер",
    "visualMode": "🎨 Візуальний",
    "viewCard": "🎴 Картки",
    "viewList": "📝 Список",
    "viewIcon": "📱 Значки",
    "searchPlaceholder": "Пошук закладок, посилань або папок...",
    "loadingFolders": "Завантаження папок...",
    "versionTag": "v2.5.0 | Слайд-шоу шпалер",
    "allBookmarks": "Усі закладки",
    "folderStatsAll": "Всього зібрано {count} посилань",
    "folderStatsFolder": "Містить {folders} папок, {links} посилань",
    "folderStatsVisual": "Візуальний режим | {folders} папок, {links} посилань",
    "emptyState": "Тут немає підпапок або закладок~",
    "modalFolderTitle": "Вміст папки",
    "folderCardCount": "{count} елементів",
    "statsSearch": "Пошук | Знайдено {folders} папок, {links} посилань",
    "tooltipBack": "Назад до батьківської папки",
    "tooltipClose": "Закрити",
    "drawerTitle": "Центр управління",
    "secMode": "Режим панелі",
    "secModeDesc": "Перемикання між спрощеним менеджером та безрамочною панеллю",
    "secLayout": "Макет панелі пошуку",
    "secLayoutDesc": "Налаштування положення рядка пошуку та видимості панелі",
    "layoutGoogleVisual": "Пошук + Панель",
    "layoutGoogleCollapse": "Поиск + Висувний список",
    "layoutPureVisual": "Класична панель закладок",
    "secView": "Стиль закладок",
    "secViewDesc": "Перемикання сітки карток закладок",
    "secTheme": "Персональна тема",
    "secThemeDesc": "Вибір глобальної колірної схеми системи",
    "secLang": "Мова",
    "secWallpaper": "Налаштування фонових шпалер",
    "wallpaperDrawerDesc": "Увімкнення, режими відображення, чіткість та слайд-шоу налаштовуються в галереї.",
    "btnUploadBg": "Завантажити шпалери",
    "btnManageBg": "Керування галереєю",
    "newtabStatusLabel": "Стан нової вкладки",
    "btnHomepageReset": "Відновити кнопку в шапці",
    "btnNewtabToggle": "Відновити стандартну нову вкладку",
    "btnDeadLink": "Перевірка битих посилань",
    "btnCreateFolder": "Створити папку",
    "brandLogoSubtitle": "Полотно закладок браузера",
    "googleVoiceTitle": "Голосовий пошук",
    "googleLensTitle": "Пошук за зображенням",
    "googleAiModeText": "Режим ШІ",
    "googleAiModeTitle": "Зміна режиму відображення",
    "btnNewtabToggleEnable": "Увімкнути CanvasTab на новій вкладці",
    "newtabActiveNormal": "Нова вкладка активована",
    "newtabActiveHover": "Вимкнути",
    "newtabActiveTitle": "Натисніть для повернення до стандартної нової вкладки",
    "newtabInactiveText": "Активувати нову вкладку",
    "newtabInactiveTitle": "Використовувати CanvasTab як нову вкладку",
    "newtabStatusActive": "Керується CanvasTab",
    "newtabStatusInactive": "Системна нова вкладка за замовчуванням",
    "theme_dark": "Опівнічна темрява",
    "theme_light": "Світле скло",
    "theme_aurora": "Неонова аврора",
    "theme_ocean": "Глибокий океан",
    "theme_forest": "Лісова зелень",
    "theme_sunset": "Західний помаранчевий",
    "theme_sakura": "Рожева сакура",
    "theme_cyberpunk": "Кіберпанк неон",
    "theme_auto": "Авто (День/Ніч)"
  }
};

// 全局状态管理
const SVGS = {
  logo: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="8" x2="22" y2="12"/><line x1="12" y1="2" x2="22" y2="12"/><polyline points="12 2 20 10 12 18"/><line x1="6" y1="12" x2="12" y2="18"/><line x1="2" y1="22" x2="11" y2="13"/></svg>`,
  folder: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>`,
  star: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  manage: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/></svg>`,
  visual: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z"/></svg>`,
  homepage: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  wallpaper: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>`,
  themeDark: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  themeLight: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
  themeAurora: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>`,
  viewCard: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  viewList: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>`,
  viewIcon: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>`,
  back: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>`,
  close: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  world: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  search: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  add: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  check: `<svg class="svg-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`,
  empty: `<svg class="svg-icon" style="width:48px;height:48px;opacity:0.45;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><line x1="9" y1="14" x2="15" y2="14"/></svg>`
};

const THEMES_LIST = [
  { id: 'auto', name: 'Auto (Day/Night)', nameZh: '日夜自动', color: 'linear-gradient(135deg, #ffffff 50%, #06070a 50%)', bg: '#f0f2f5', accent: '#0d0f18' },
  { id: 'dark', name: 'Midnight Dark', nameZh: '极夜暗黑', color: '#06070a', bg: '#0b0d14', accent: '#8b5cf6' },
  { id: 'light', name: 'Light Glass', nameZh: '晨曦明亮', color: '#ffffff', bg: '#eef2f6', accent: '#6366f1' },
  { id: 'aurora', name: 'Neon Aurora', nameZh: '极光流彩', color: '#ec4899', bg: '#0b0c18', accent: '#ec4899' },
  { id: 'ocean', name: 'Deep Ocean', nameZh: '深海幽蓝', color: '#06b6d4', bg: '#071422', accent: '#06b6d4' },
  { id: 'forest', name: 'Forest Green', nameZh: '森野绿意', color: '#10b981', bg: '#061910', accent: '#10b981' },
  { id: 'sunset', name: 'Sunset Orange', nameZh: '落日余晖', color: '#f97316', bg: '#1a0c0c', accent: '#f97316' },
  { id: 'sakura', name: 'Sakura Rose', nameZh: '樱色浪漫', color: '#db2777', bg: '#1a0a14', accent: '#ec4899' },
  { id: 'cyberpunk', name: 'Cyberpunk Neon', nameZh: '赛博朋克', color: '#facc15', bg: '#041421', accent: '#facc15' }
];

const LANGUAGES_LIST = [
  {
    "id": "zh-CN",
    "name": "简体中文"
  },
  {
    "id": "zh-TW",
    "name": "繁體中文"
  },
  {
    "id": "en",
    "name": "English"
  },
  {
    "id": "ja",
    "name": "日本語"
  },
  {
    "id": "ko",
    "name": "한국어"
  },
  {
    "id": "es",
    "name": "Español"
  },
  {
    "id": "fr",
    "name": "Français"
  },
  {
    "id": "de",
    "name": "Deutsch"
  },
  {
    "id": "it",
    "name": "Italiano"
  },
  {
    "id": "ru",
    "name": "Русский"
  },
  {
    "id": "pt",
    "name": "Português"
  },
  {
    "id": "nl",
    "name": "Nederlands"
  },
  {
    "id": "pl",
    "name": "Polski"
  },
  {
    "id": "tr",
    "name": "Türkçe"
  },
  {
    "id": "ar",
    "name": "العربية"
  },
  {
    "id": "hi",
    "name": "हिन्दी"
  },
  {
    "id": "th",
    "name": "ไทย"
  },
  {
    "id": "vi",
    "name": "Tiếng Việt"
  },
  {
    "id": "id",
    "name": "Bahasa Indonesia"
  },
  {
    "id": "ms",
    "name": "Bahasa Melayu"
  },
  {
    "id": "sv",
    "name": "Svenska"
  },
  {
    "id": "no",
    "name": "Norsk"
  },
  {
    "id": "da",
    "name": "Dansk"
  },
  {
    "id": "fi",
    "name": "Suomi"
  },
  {
    "id": "cs",
    "name": "Čeština"
  },
  {
    "id": "el",
    "name": "Ελληνικά"
  },
  {
    "id": "he",
    "name": "עברית"
  },
  {
    "id": "hu",
    "name": "Magyar"
  },
  {
    "id": "ro",
    "name": "Română"
  },
  {
    "id": "uk",
    "name": "Українська"
  }
];

let currentLang = 'en';
let allFolders = [];
let activeFolderId = null;
let bookmarksCache = {}; // 缓存各文件夹直属链接
let foldersCache = {}; // 缓存各文件夹直属子文件夹
let expandedFolderIds = new Set(['1', '2']); // 缓存树形文件夹的展开折叠状态 (默认展开书签栏和开发资源根节点)
let viewMode = 'card'; // 'card' | 'list' | 'icon'
let currentMode = ''; // 'manage' | 'visual' (极简管理 vs 无界视觉)
let theme = 'dark'; // 'dark' | 'light' | 'aurora' (配色主题)
let autoThemeRefreshTimer = null;

// 背景壁纸与幻灯片控制变量
let wallpaperEnabled = false;
let slideshowEnabled = false;
let wallpaperFit = 'cover'; // 'cover' | 'contain' | 'repeat'
let wallpaperOpacity = 70; // 默认 70% 壁纸不透明度 (10-100)
let customBgList = []; // 存储 Base64 壁纸数组
let currentBgIndex = 0;
let slideshowInterval = null;
let slideshowMode = 'sequential';
let slideshowIntervalSeconds = 12;
let wallpaperManagerSaveTimer = null;

const RECENT_VISITS_STORAGE_KEY = 'recentVisits';
const MAX_RECENT_VISITS = 30;
let recentVisits = [];

const WALLPAPER_PLAYBACK_MODES = ['sequential', 'random'];
const WALLPAPER_INTERVAL_OPTIONS = [5, 10, 12, 15, 30, 60];

// 搜索引擎配置
let currentSearchEngine = 'browser';
let customEngines = [];

// 弹窗状态管理
let modalRootFolderId = null;
let modalActiveFolderId = null;
let visualActiveFolderId = null;
let contextMenuFolderId = null;
let visualContextTarget = null;
const selectedVisualItemKeys = new Set();
let bookmarkMutationInProgress = false;
let isBatchSelectionMode = false;
const BATCH_RENAME_WARN_SUPPRESS_KEY = 'batchRenameWarnSuppress';
let batchRenameWarnSuppress = localStorage.getItem(BATCH_RENAME_WARN_SUPPRESS_KEY) === 'true';
let activeInlineEdit = null;
let currentRenderedOrder = [];
let longPressState = null;
let completedLongPressCard = null;
let longPressGlobalListenersBound = false;
let suppressCardClickUntil = 0;
let moveDialogTargets = [];
let moveDialogSelectedFolderId = null;
let batchRenameTargets = [];
let toastHideTimer = null;
let enhancedDialogsInitialized = false;
let activeDragPayload = null;
let backCardSpringTimer = null;
let pendingCreateFolderContext = null;

// 拖拽悬停触发弹窗/导航的定时器 (Spring-loaded Folders)
let dragHoverTimer = null;
let currentHoveredFolderId = null;

document.addEventListener('DOMContentLoaded', () => {
  setupControlSurface();
  const urlParams = new URLSearchParams(window.location.search);
  const isHomepageMode = urlParams.get('mode') === 'homepage';

  // 第一步：从 chrome.storage.local 恢复状态到 localStorage（解决停用/启用插件后 localStorage 被清空的问题）
  const restoreAndInit = () => {
    // 第二步：如果当前 URL 带有 ?mode=homepage，说明 Chrome 确实在"启动时"加载了此页面
    // 这是最可靠的事实来源，无条件标记为已设置
    if (isHomepageMode) {
      setStorageItem('isHomepageSet', 'true');
    }

    // 第三步：检查 onboarding 引导状态
    const onboardingCompleted = localStorage.getItem('onboarding_completed') === 'true';
    if (!onboardingCompleted) {
      const onboardingOverlay = document.getElementById('onboarding-modal-overlay');
      if (onboardingOverlay) onboardingOverlay.classList.add('active');
    }

    // 第四步：初始化应用
    setupLanguage();
    loadRecentVisits();
    initApp();
    setupEventListeners();
    loadSavedSettings();
  };

  // 尝试从 chrome.storage.local 恢复关键状态
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['isHomepageSet', 'isNewtabDisabled', 'onboarding_completed', BATCH_RENAME_WARN_SUPPRESS_KEY], (data) => {
      if (data.isHomepageSet !== undefined) localStorage.setItem('isHomepageSet', String(data.isHomepageSet));
      if (data.isNewtabDisabled !== undefined) localStorage.setItem('isNewtabDisabled', String(data.isNewtabDisabled));
      if (data.onboarding_completed !== undefined) localStorage.setItem('onboarding_completed', String(data.onboarding_completed));
      if (data[BATCH_RENAME_WARN_SUPPRESS_KEY] !== undefined) {
        const suppressed = String(data[BATCH_RENAME_WARN_SUPPRESS_KEY]) === 'true';
        batchRenameWarnSuppress = suppressed;
        localStorage.setItem(BATCH_RENAME_WARN_SUPPRESS_KEY, String(suppressed));
      }
      restoreAndInit();
    });
  } else {
    restoreAndInit();
  }
});

// 自动识别语言
function setupLanguage() {
  const savedLang = localStorage.getItem('language');
  const browserLang = navigator.language || navigator.userLanguage;
  const targetLang = savedLang || browserLang;
  currentLang = 'en';

  if (targetLang) {
    const langKeys = Object.keys(i18n);
    if (langKeys.includes(targetLang)) {
      currentLang = targetLang;
    } else {
      const prefix = targetLang.split('-')[0];
      if (prefix === 'zh') {
        if (targetLang.toLowerCase().includes('tw') || targetLang.toLowerCase().includes('hk')) {
          currentLang = 'zh-TW';
        } else {
          currentLang = 'zh-CN';
        }
      } else if (langKeys.includes(prefix)) {
        currentLang = prefix;
      }
    }
  }

  applyTranslations();
}

// 动态载入多国语言词条
function applyTranslations() {
  const t = i18n[currentLang];
  const emojiRegex = /^[\u2000-\u2BFF\uFE0F\uD83C-\uD83E\uDC00-\uDFFF\s]+/;
  
  const logoTextEl = document.querySelector('.logo-text');
  if (logoTextEl) {
    const text = t.appName.replace(emojiRegex, '');
    logoTextEl.innerHTML = `${SVGS.logo} <span>${text}</span>`;
  }
  document.querySelector('.version-tag').textContent = t.versionTag;

  // 1. 顶部栏/按钮与输入框翻译
  const txtAddFolderBtn = document.getElementById('txt-add-folder-btn');
  if (txtAddFolderBtn) txtAddFolderBtn.textContent = t.btnCreateFolder;

  const addGlobalBtn = document.getElementById('add-folder-global-btn');
  if (addGlobalBtn) addGlobalBtn.title = t.btnCreateFolder;

  const googleAddFolderText = document.getElementById('google-add-folder-text');
  if (googleAddFolderText) googleAddFolderText.textContent = t.btnCreateFolder;

  const ctxTxtAdd = document.getElementById('ctx-txt-add');
  if (ctxTxtAdd) ctxTxtAdd.textContent = t.ctxAdd;

  const ctxTxtAddSibling = document.getElementById('ctx-txt-add-sibling');
  if (ctxTxtAddSibling) {
    ctxTxtAddSibling.textContent = currentLang.startsWith('zh') ? '新建同级文件夹' : 'Create Sibling Folder';
  }

  const ctxTxtRename = document.getElementById('ctx-txt-rename');
  if (ctxTxtRename) ctxTxtRename.textContent = t.ctxRename;

  const ctxTxtDelete = document.getElementById('ctx-txt-delete');
  if (ctxTxtDelete) ctxTxtDelete.textContent = t.ctxDelete;

  const searchInput = document.getElementById('search-input');
  if (searchInput) searchInput.placeholder = t.searchPlaceholder;
  
  const modalClose = document.getElementById('modal-close');
  if (modalClose) modalClose.title = t.tooltipClose;
  
  const modalBack = document.getElementById('modal-back-btn');
  if (modalBack) modalBack.title = t.tooltipBack;

  // 2. Google 主区大 Logo 与搜索区域翻译
  const brandSubtitle = document.querySelector('.brand-logo-subtitle');
  if (brandSubtitle) brandSubtitle.textContent = t.brandLogoSubtitle;

  const googleSearchInput = document.getElementById('google-search-input');
  if (googleSearchInput) googleSearchInput.placeholder = t.searchPlaceholder;

  const voiceBtn = document.getElementById('google-voice-btn');
  if (voiceBtn) voiceBtn.title = t.googleVoiceTitle;

  const lensBtn = document.getElementById('google-lens-btn');
  if (lensBtn) lensBtn.title = t.googleLensTitle;

  const aiModeText = document.getElementById('google-ai-mode-text');
  if (aiModeText) aiModeText.textContent = t.googleAiModeText;

  const aiModeBtn = document.getElementById('google-ai-mode-btn');
  if (aiModeBtn) aiModeBtn.title = t.googleAiModeTitle;

  const loadingPlaceholder = document.querySelector('.loading-placeholder');
  if (loadingPlaceholder) loadingPlaceholder.textContent = t.loadingFolders;

  const collapseText = document.getElementById('google-collapse-toggle-text');
  if (collapseText) {
    const isOpen = document.body.classList.contains('google-collapse-board-open');
    if (isOpen) {
      collapseText.textContent = currentLang.startsWith('zh') ? '收起书签看板' : 'Hide bookmark board';
    } else {
      collapseText.textContent = currentLang.startsWith('zh') ? '展开书签看板' : 'Show bookmark board';
    }
  }

  // 返回上一级按钮翻译
  const universalBackText = document.querySelector('#universal-folder-back-btn span');
  if (universalBackText) {
    universalBackText.textContent = t.tooltipBack;
  }
  const googleBackText = document.getElementById('google-back-folder-text');
  if (googleBackText) {
    googleBackText.textContent = t.tooltipBack;
  }

  // 3. 侧边滑出控制中心 (Control Drawer) 翻译
  const txtDrawerTitle = document.getElementById('txt-drawer-title');
  if (txtDrawerTitle) txtDrawerTitle.textContent = t.drawerTitle;

  // 看板运行模式
  const txtSecMode = document.getElementById('txt-sec-mode');
  if (txtSecMode) txtSecMode.textContent = t.secMode;
  const txtSecModeDesc = document.getElementById('txt-sec-mode-desc');
  if (txtSecModeDesc) txtSecModeDesc.textContent = t.secModeDesc;

  const setBtnLabel = (selector, textVal) => {
    const btn = document.querySelector(selector);
    if (!btn) return;
    const cleaned = String(textVal || '').replace(/^[\p{Extended_Pictographic}\uFE0F\u200D\s]+/u, '').trim() || textVal;
    const labelEl = btn.querySelector('.drawer-opt-label');
    if (labelEl) labelEl.textContent = cleaned;
    else btn.textContent = cleaned;
  };

  setBtnLabel('#drawer-mode-switcher [data-mode="manage"]', t.manageMode);
  setBtnLabel('#drawer-mode-switcher [data-mode="visual"]', t.visualMode);

  // 搜索栏布局
  const txtSecLayout = document.getElementById('txt-sec-layout');
  if (txtSecLayout) txtSecLayout.textContent = t.secLayout;
  const txtSecLayoutDesc = document.getElementById('txt-sec-layout-desc');
  if (txtSecLayoutDesc) txtSecLayoutDesc.textContent = t.secLayoutDesc;

  setBtnLabel('#drawer-layout-switcher [data-layout="google-visual"]', t.layoutGoogleVisual);
  setBtnLabel('#drawer-layout-switcher [data-layout="google-collapse"]', t.layoutGoogleCollapse);
  setBtnLabel('#drawer-layout-switcher [data-layout="pure-visual"]', t.layoutPureVisual);

  // 书签显示样式
  const txtSecView = document.getElementById('txt-sec-view');
  if (txtSecView) txtSecView.textContent = t.secView;
  const txtSecViewDesc = document.getElementById('txt-sec-view-desc');
  if (txtSecViewDesc) txtSecViewDesc.textContent = t.secViewDesc;

  setBtnLabel('#drawer-view-switcher [data-view="card"]', t.viewCard);
  setBtnLabel('#drawer-view-switcher [data-view="list"]', t.viewList);
  setBtnLabel('#drawer-view-switcher [data-view="icon"]', t.viewIcon);

  // 个性化主题
  const txtSecTheme = document.getElementById('txt-sec-theme');
  if (txtSecTheme) txtSecTheme.textContent = t.secTheme;
  const txtSecThemeDesc = document.getElementById('txt-sec-theme-desc');
  if (txtSecThemeDesc) txtSecThemeDesc.textContent = t.secThemeDesc;

  // 多国语言
  const txtSecLang = document.getElementById('txt-sec-lang');
  if (txtSecLang) txtSecLang.textContent = t.secLang;

  // 壁纸背景设置
  const txtSecWallpaper = document.getElementById('txt-sec-wallpaper');
  if (txtSecWallpaper) txtSecWallpaper.textContent = t.secWallpaper;
  const txtWpDrawerDesc = document.getElementById('txt-wallpaper-drawer-desc');
  if (txtWpDrawerDesc) txtWpDrawerDesc.textContent = t.wallpaperDrawerDesc;

  const btnUploadBgLabel = document.querySelector('#drawer-bg-upload-trigger .drawer-opt-label') || document.getElementById('drawer-bg-upload-trigger');
  if (btnUploadBgLabel) btnUploadBgLabel.textContent = t.btnUploadBg;
  const btnManageBgLabel = document.querySelector('#drawer-bg-manage-btn .drawer-opt-label') || document.getElementById('drawer-bg-manage-btn');
  if (btnManageBgLabel) btnManageBgLabel.textContent = t.btnManageBg;
  const txtSecTools = document.getElementById('txt-sec-tools');
  if (txtSecTools) txtSecTools.textContent = currentLang.startsWith('zh') ? '标签页与工具' : 'Tabs & Tools';
  const cmdInput = document.getElementById('cmd-palette-input');
  if (cmdInput) cmdInput.placeholder = currentLang.startsWith('zh') ? '搜索书签或输入命令...' : 'Search bookmarks or type a command...';
  const cmdHint = currentLang.startsWith('zh') ? '命令面板 (Ctrl/Cmd+K)' : 'Command Palette (Ctrl/Cmd+K)';
  ['cmd-k-trigger-btn', 'search-cmd-k-btn'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.title = cmdHint;
  });

  const newtabStatusRowLabel = document.querySelector('#drawer-homepage-status-row span:first-child');
  if (newtabStatusRowLabel) newtabStatusRowLabel.textContent = t.newtabStatusLabel;

  const btnHomepageReset = document.getElementById('drawer-btn-homepage-reset');
  if (btnHomepageReset) btnHomepageReset.textContent = t.btnHomepageReset;
  const btnNewtabToggle = document.getElementById('drawer-btn-newtab-toggle');
  if (btnNewtabToggle) btnNewtabToggle.textContent = t.btnNewtabToggle;

  const btnDeadLink = document.getElementById('dead-link-check-btn');
  if (btnDeadLink) btnDeadLink.textContent = t.btnDeadLink;

  // 4. 壁纸管理弹窗 (Gallery Manager Modal) 翻译
  const txtWpManagerTitle = document.getElementById('txt-wp-manager-title');
  if (txtWpManagerTitle) txtWpManagerTitle.textContent = currentLang.startsWith('zh') ? '背景壁纸库管理' : 'Wallpaper Gallery';

  const txtWpManagerDesc = document.getElementById('txt-wp-manager-desc');
  if (txtWpManagerDesc) txtWpManagerDesc.textContent = currentLang.startsWith('zh')
    ? '最多可上传 15 张自定义壁纸，支持自动轮播与提取壁纸主色。'
    : 'Upload up to 15 custom wallpapers with auto slideshow and optional adaptive accent color.';

  const wpManagerText = (id, textVal) => {
    const el = document.getElementById(id);
    if (el) el.textContent = textVal;
  };

  wpManagerText('txt-wp-playback-title', currentLang.startsWith('zh') ? '播放设置' : 'Playback settings');
  wpManagerText('txt-wp-playback-desc', currentLang.startsWith('zh') ? '在此配置壁纸自动切换' : 'Configure automatic wallpaper switching.');
  wpManagerText('txt-wp-display-title', currentLang.startsWith('zh') ? '壁纸显示' : 'Wallpaper display');
  wpManagerText('txt-wp-adaptive-accent', currentLang.startsWith('zh') ? '提取壁纸主色' : 'Adaptive accent');
  wpManagerText('wp-manager-quick-upload-btn', t.btnUploadBg);
  wpManagerText('txt-wp-display-desc', t.wallpaperDrawerDesc);
  wpManagerText('txt-wp-enable', currentLang.startsWith('zh') ? '启用壁纸' : 'Enable wallpaper');
  wpManagerText('txt-wp-fit', currentLang.startsWith('zh') ? '背景模式' : 'Background mode');
  wpManagerText('txt-wp-opacity', currentLang.startsWith('zh') ? '壁纸清晰度' : 'Wallpaper clarity');
  wpManagerText('txt-wp-fit-cover', currentLang.startsWith('zh') ? '填充' : 'Cover');
  wpManagerText('txt-wp-fit-contain', currentLang.startsWith('zh') ? '适应' : 'Contain');
  wpManagerText('txt-wp-fit-repeat', currentLang.startsWith('zh') ? '平铺' : 'Tile');
  wpManagerText('txt-wp-auto-switch', currentLang.startsWith('zh') ? '自动切换' : 'Auto switch');
  wpManagerText('txt-wp-playback-mode', currentLang.startsWith('zh') ? '播放模式' : 'Playback mode');
  wpManagerText('txt-wp-playback-interval', currentLang.startsWith('zh') ? '切换间隔' : 'Switch interval');
  wpManagerText('txt-wp-mode-sequential', currentLang.startsWith('zh') ? '顺序播放' : 'Sequential');
  wpManagerText('txt-wp-mode-random', currentLang.startsWith('zh') ? '随机播放' : 'Random');
  wpManagerText('wp-manager-save-btn', currentLang.startsWith('zh') ? '保存设置' : 'Save settings');

  const intervalSelect = document.getElementById('wp-manager-slideshow-interval');
  if (intervalSelect) {
    Array.from(intervalSelect.options).forEach(option => {
      option.textContent = currentLang.startsWith('zh') ? `${option.value} 秒` : `${option.value} seconds`;
    });
  }

  // 5. Onboarding / 欢迎引导弹窗翻译
  const onboardingTitle = document.getElementById('onboarding-title');
  if (onboardingTitle) {
    if (currentLang === 'zh-CN') onboardingTitle.textContent = '🎉 感谢安装 CanvasTab！';
    else if (currentLang === 'zh-TW') onboardingTitle.textContent = '🎉 感謝安裝 CanvasTab！';
    else if (currentLang === 'es') onboardingTitle.textContent = '🎉 ¡Bienvenido a CanvasTab!';
    else if (currentLang === 'ja') onboardingTitle.textContent = '🎉 CanvasTab へようこそ！';
    else if (currentLang === 'ko') onboardingTitle.textContent = '🎉 CanvasTab 설치를 환영합니다!';
    else if (currentLang === 'fr') onboardingTitle.textContent = '🎉 Bienvenue sur CanvasTab !';
    else if (currentLang === 'de') onboardingTitle.textContent = '🎉 Willkommen bei CanvasTab!';
    else onboardingTitle.textContent = '🎉 Welcome to CanvasTab!';
  }

  const onboardingDesc = document.getElementById('onboarding-desc');
  if (onboardingDesc) {
    if (currentLang === 'zh-CN') onboardingDesc.innerHTML = '本插件已就绪。为了符合你的浏览习惯，请选择是否将本看板作为你的<b>默认新标签页</b>？';
    else if (currentLang === 'zh-TW') onboardingDesc.innerHTML = '本插件已就緒。為了符合你的瀏覽習慣，請選擇是否将本看板作為你的<b>預設新分頁</b>？';
    else if (currentLang === 'es') onboardingDesc.innerHTML = 'La extensión está lista. Para adaptarse a tus habits de navigation, ¿deseas configurar CanvasTab como tu <b>nueva pestaña predeterminada</b>?';
    else if (currentLang === 'ja') onboardingDesc.innerHTML = '拡張機能の準備ができました。ブラウジングの習慣に合わせて、CanvasTab を<b>デフォルトの新しいタブページ</b>に設定しますか？';
    else if (currentLang === 'ko') onboardingDesc.innerHTML = '확장 프로그램이 준비되었습니다. 브라우징 습관에 맞추어 CanvasTab을 <b>기본 새 탭 페이지</b>로 설정하시겠습니까?';
    else if (currentLang === 'fr') onboardingDesc.innerHTML = 'L\'extension est prête. Pour s\'adapter à vos habitudes de navigation, souhaitez-vous définir CanvasTab comme <b>nouvel onglet par défaut</b> ?';
    else if (currentLang === 'de') onboardingDesc.innerHTML = 'Die Erweiterung ist bereit. Möchten Sie CanvasTab als <b>Standard-Neuer-Tab-Seite</b> festlegen, um sie an Ihre Surfgewohnheiten anzupassen?';
    else onboardingDesc.innerHTML = 'CanvasTab is ready. To match your browsing habits, would you like to set CanvasTab as your <b>default new tab page</b>?';
  }

  const btnOnboardingKeep = document.getElementById('btn-onboarding-keep');
  if (btnOnboardingKeep) {
    if (currentLang === 'zh-CN') btnOnboardingKeep.textContent = '✨ 是的，设置为新标签页';
    else if (currentLang === 'zh-TW') btnOnboardingKeep.textContent = '✨ 是的，設置為新分頁';
    else if (currentLang === 'es') btnOnboardingKeep.textContent = '✨ Sí, establecer como nueva pestaña';
    else if (currentLang === 'ja') btnOnboardingKeep.textContent = '✨ はい、新しいタブページに設定する';
    else if (currentLang === 'ko') btnOnboardingKeep.textContent = '✨ 예, 새 탭 페이지로 설정';
    else if (currentLang === 'fr') btnOnboardingKeep.textContent = '✨ Oui, définir comme nouvel onglet';
    else if (currentLang === 'de') btnOnboardingKeep.textContent = '✨ Ja, als Neuer-Tab-Seite festlegen';
    else btnOnboardingKeep.textContent = '✨ Yes, set as new tab page';
  }

  const btnOnboardingHomepage = document.getElementById('btn-onboarding-homepage');
  if (btnOnboardingHomepage) {
    if (currentLang === 'zh-CN') btnOnboardingHomepage.textContent = '否';
    else if (currentLang === 'zh-TW') btnOnboardingHomepage.textContent = '否';
    else if (currentLang === 'es') btnOnboardingHomepage.textContent = 'No';
    else if (currentLang === 'ja') btnOnboardingHomepage.textContent = 'いいえ';
    else if (currentLang === 'ko') btnOnboardingHomepage.textContent = '아니오';
    else if (currentLang === 'fr') btnOnboardingHomepage.textContent = 'Non';
    else if (currentLang === 'de') btnOnboardingHomepage.textContent = 'Nein';
    else btnOnboardingHomepage.textContent = 'No';
  }

  renderRecentVisits();

  // 渲染新标签页接管状态 (指示器与按钮)
  checkNewtabVisibility();

  // 动态渲染语言和主题下拉菜单内容
  renderLanguageSelector();
  renderThemeSelector();
}

// 检测并切换顶部“新标签页接管”按钮的显示状态与面板指示器状态
function checkNewtabVisibility() {
  // 同步判定：基于当前 localStorage 立即渲染
  const isDisabled = localStorage.getItem('isNewtabDisabled') === 'true';
  renderNewtabState(!isDisabled);

  // 异步自愈：从 chrome.storage.local 二次校验，若有差异则自动修正 UI
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['isNewtabDisabled'], (data) => {
      const storedDisabled = data.isNewtabDisabled === true || data.isNewtabDisabled === 'true';
      if (storedDisabled !== isDisabled) {
        localStorage.setItem('isNewtabDisabled', String(storedDisabled));
        renderNewtabState(!storedDisabled);
      }
    });
  }
}

// 根据新标签页启用状态渲染按钮、指示灯和面板的实际 UI
function renderNewtabState(isEnabled) {
  const btn = document.getElementById('header-set-homepage-btn');
  const statusDot = document.getElementById('drawer-homepage-status-dot') || document.getElementById('homepage-status-dot');
  const statusText = document.getElementById('drawer-homepage-status-text') || document.getElementById('homepage-status-text');
  const resetBtn = document.getElementById('btn-homepage-reset');
  const drawerNewtabToggle = document.getElementById('drawer-btn-newtab-toggle');
  const t = i18n[currentLang] || i18n.en;

  // 1. 已接管时隐藏顶部绿色勾选按钮以精简界面；未接管时显示方便一键开启
  const floatingGroup = document.getElementById('floating-control-group');
  if (floatingGroup) {
    floatingGroup.classList.toggle('is-homepage-taken-over', Boolean(isEnabled));
  }
  if (btn) {
    btn.style.display = isEnabled ? 'none' : 'flex';
    if (isEnabled) {
      btn.classList.add('is-homepage-active'); // 复用原本的 CSS 高亮样式
      btn.innerHTML = `
        <span class="btn-icon">${SVGS.check}</span>
        <span class="btn-text-normal">${t.newtabActiveNormal}</span>
        <span class="btn-text-hover" style="display: none;">${t.newtabActiveHover}</span>
      `;
      btn.title = t.newtabActiveTitle;
    } else {
      btn.classList.remove('is-homepage-active');
      btn.innerHTML = `
        <span class="btn-icon">${SVGS.homepage}</span>
        <span class="btn-text">${t.newtabInactiveText}</span>
      `;
      btn.title = t.newtabInactiveTitle;
    }
  }

  // 2. 更新壁纸设置面板中的指示器状态
  if (statusDot && statusText) {
    if (isEnabled) {
      statusDot.style.backgroundColor = '#10b981'; // 亮绿灯
      statusText.textContent = t.newtabStatusActive;
      statusText.style.color = '#10b981';
    } else {
      statusDot.style.backgroundColor = '#9ca3af'; // 灰色
      statusText.textContent = t.newtabStatusInactive;
      statusText.style.color = 'var(--text-secondary)';
    }
  }

  // 3. 更新设置侧栏底部的接管状态控制按钮文本
  if (drawerNewtabToggle) {
    drawerNewtabToggle.textContent = isEnabled ? t.btnNewtabToggle : t.btnNewtabToggleEnable;
  }

  // 隐藏无用的主页重置按钮
  if (resetBtn) {
    resetBtn.style.display = 'none';
  }
}

// 加载用户配置
function loadSavedSettings() {
  checkNewtabVisibility();

  const savedMode = localStorage.getItem('viewMode') || 'card';
  setViewMode(savedMode);

  const savedMainMode = localStorage.getItem('mainMode') || 'manage';
  setMainMode(savedMainMode);

  const savedTheme = localStorage.getItem('theme') || 'auto';
  setTheme(savedTheme);

  // 加载独立壁纸参数
  wallpaperEnabled = localStorage.getItem('wallpaperEnabled') === 'true';
  slideshowEnabled = localStorage.getItem('slideshowEnabled') === 'true';
  wallpaperFit = localStorage.getItem('wallpaperFit') || 'cover';
  const savedWallpaperOpacityVal = localStorage.getItem('wallpaperOpacity');
  wallpaperOpacity = (savedWallpaperOpacityVal !== null && !isNaN(Number(savedWallpaperOpacityVal))) 
    ? Math.max(0, Math.min(100, Number(savedWallpaperOpacityVal))) 
    : 70;
  currentBgIndex = parseInt(localStorage.getItem('currentBgIndex') || '0', 10);
  const savedSlideshowMode = localStorage.getItem('slideshowMode');
  slideshowMode = WALLPAPER_PLAYBACK_MODES.includes(savedSlideshowMode) ? savedSlideshowMode : 'sequential';
  const savedSlideshowInterval = Number(localStorage.getItem('slideshowIntervalSeconds'));
  slideshowIntervalSeconds = WALLPAPER_INTERVAL_OPTIONS.includes(savedSlideshowInterval) ? savedSlideshowInterval : 12;
  
  try {
    customBgList = JSON.parse(localStorage.getItem('customBgList')) || [];
  } catch(e) {
    customBgList = [];
  }

  // 同步控件 UI 状态
  syncWallpaperManagerControls();

  // 加载搜索引擎配置
  currentSearchEngine = localStorage.getItem('searchEngine') || 'bookmarks';
  try {
    customEngines = JSON.parse(localStorage.getItem('customSearchEngines')) || [];
  } catch(e) {
    customEngines = [];
  }
  renderSearchEngineSelector();

  applyBackgroundSettings();
  // setupEventListeners runs before this persisted-state restore. Re-sync so the
  // first time the drawer is opened it reflects the actual saved modes.
  /* removed duplicate dialog init */
  syncDrawerControls();
}

// 初始化应用
function initApp() {
  if (typeof chrome !== 'undefined' && chrome.bookmarks) {
    loadBookmarksTree();
    setupSyncListeners();
  } else {
    loadMockData();
  }
}

// 加载书签树
function loadBookmarksTree() {
  chrome.bookmarks.getTree((bookmarkTreeNodes) => {
    allFolders = [];
    bookmarksCache = {};
    foldersCache = {};
    
    parseBookmarkNode(bookmarkTreeNodes[0]);

    // 清理已不存在的文件夹展开状态缓存
    const validIds = new Set(allFolders.map(f => f.id));
    expandedFolderIds.forEach(id => {
      if (id !== '1' && id !== '2' && !validIds.has(id)) {
        expandedFolderIds.delete(id);
      }
    });

    const allBookmarks = getAllFlatBookmarks();
    bookmarksCache['all'] = allBookmarks;
    foldersCache['all'] = []; 

    // 动态初始化默认选中的文件夹（优先选书签栏 '1'，否则取第一个根级文件夹）
    if (!activeFolderId) {
      const rootFoldersList = allFolders.filter(folder => 
        folder.parentId === '0' || 
        folder.parentId === 'root' || 
        !allFolders.some(f => f.id === folder.parentId)
      );
      if (rootFoldersList.length > 0) {
        const bookmarkBar = rootFoldersList.find(f => f.id === '1');
        activeFolderId = bookmarkBar ? bookmarkBar.id : rootFoldersList[0].id;
      } else {
        activeFolderId = '1';
      }
    }

    if (isOtherBookmarksFolder(activeFolderId)) activeFolderId = '1';

    renderSidebar();

    const modalOverlay = document.getElementById('folder-modal-overlay');
    if (modalOverlay && modalOverlay.classList.contains('active') && modalActiveFolderId) {
      loadModalFolderContent(modalActiveFolderId);
    } else {
      // A bookmark refresh is not folder navigation: retain an active batch
      // session when its current card surface is refreshed.
      refreshMainView(true);
    }
  });
}

// 递归解析节点
function parseBookmarkNode(node) {
  if (node.children) {
    if (node.id !== '0') {
      allFolders.push({
        id: node.id,
        title: node.title || (node.id === '1' ? (currentLang.startsWith('zh') ? '书签栏' : 'Bookmark Bar') : node.id === '2' ? (currentLang.startsWith('zh') ? '其他书签' : 'Other Bookmarks') : 'Folder'),
        parentId: node.parentId
      });
    }

    const subFolders = node.children.filter(child => child.children);
    const links = node.children.filter(child => !child.children);

    foldersCache[node.id] = subFolders;
    bookmarksCache[node.id] = links;

    node.children.forEach(child => parseBookmarkNode(child));
  }
}

// 获取全部书签
function getAllFlatBookmarks() {
  let list = [];
  Object.keys(bookmarksCache).forEach(key => {
    if (key !== 'all') {
      list = list.concat(bookmarksCache[key]);
    }
  });
  const uniqueList = [];
  const visitedUrls = new Set();
  list.forEach(item => {
    if (!visitedUrls.has(item.url)) {
      visitedUrls.add(item.url);
      uniqueList.push(item);
    }
  });
  return uniqueList;
}

function isOtherBookmarksFolder(folderOrId) {
  const folder = typeof folderOrId === 'object'
    ? folderOrId
    : allFolders.find(item => item.id === folderOrId);
  if (!folder || folder.id !== '2') return false;

  // Chrome 的系统目录 ID 为 2；演示数据也使用了该 ID，因此仅在真实书签 API 环境中隐藏它。
  if (typeof chrome !== 'undefined' && chrome.bookmarks?.getTree) return true;
  return folder.title === '其他书签' || folder.title === 'Other Bookmarks';
}

function getOtherBookmarksFolderId() {
  return allFolders.find(isOtherBookmarksFolder)?.id || null;
}

function getOtherBookmarksFlat() {
  const folderId = getOtherBookmarksFolderId();
  if (!folderId) return [];

  const result = [];
  const visitedFolders = new Set();
  const collect = currentFolderId => {
    if (visitedFolders.has(currentFolderId)) return;
    visitedFolders.add(currentFolderId);

    result.push(...(bookmarksCache[currentFolderId] || []));
    (foldersCache[currentFolderId] || []).forEach(child => collect(child.id));
  };

  collect(folderId);
  return result;
}

function mergeUniqueBookmarks(...bookmarkLists) {
  const seen = new Set();
  return bookmarkLists.flat().filter(bookmark => {
    const key = bookmark.id || bookmark.url;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getDisplayBookmarksForFolder(folderId) {
  const currentBookmarks = bookmarksCache[folderId] || [];
  const otherBookmarksFolderId = getOtherBookmarksFolderId();
  if (folderId !== '1' || !otherBookmarksFolderId) return currentBookmarks;

  return mergeUniqueBookmarks(currentBookmarks, getOtherBookmarksFlat());
}

// 渲染树形侧边栏
function renderSidebar() {
  const folderList = document.getElementById('folder-list');
  folderList.innerHTML = '';

  // 查找根级文件夹 (parentId === '0' 或不在 allFolders 的 parentId 列表中)
  const rootFolders = allFolders.filter(folder => 
    folder.parentId === '0' || 
    folder.parentId === 'root' || 
    !allFolders.some(f => f.id === folder.parentId)
  ).filter(folder => !isOtherBookmarksFolder(folder));

  rootFolders.forEach(folder => {
    const treeNode = buildFolderTreeNode(folder);
    folderList.appendChild(treeNode);
  });

  if (activeFolderId) {
    expandToFolder(activeFolderId);
  }
}

// 递归构建树节点
function buildFolderTreeNode(folder) {
  const nodeEl = document.createElement('div');
  nodeEl.className = 'folder-tree-node';
  nodeEl.id = `node-${folder.id}`;

  const linkCount = getDisplayBookmarksForFolder(folder.id).length;
  const subFolders = foldersCache[folder.id] || [];
  const iconSvg = folder.id === '1' ? SVGS.star : SVGS.folder;

  let countBadge = '';
  if (linkCount > 0 || subFolders.length > 0) {
    countBadge = ` (${linkCount + subFolders.length})`;
  }

  // 构建栏目本身
  const itemEl = document.createElement('div');
  itemEl.className = 'folder-item';
  if (folder.id === activeFolderId) itemEl.classList.add('active');
  itemEl.dataset.id = folder.id;

  const hasSubfolders = subFolders.length > 0;
  const isCurrentlyExpanded = expandedFolderIds.has(folder.id);
  const toggleSymbol = hasSubfolders ? (isCurrentlyExpanded ? '▲' : '▼') : '';
  const toggleClass = hasSubfolders ? (isCurrentlyExpanded ? ' expanded' : '') : ' leaf';

  const isSystemFolder = folder.id === '0' || folder.id === '1' || folder.id === '2' || folder.id === '3' || folder.parentId === '0' || folder.parentId === 'root';

  itemEl.innerHTML = `
    <span class="folder-toggle${toggleClass}">${toggleSymbol}</span>
    <span class="folder-icon">${iconSvg}</span>
    <span style="flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin-right: 4px;">${escapeHtml(folder.title)}${countBadge}</span>
    <div class="folder-actions" style="display: flex; gap: 4px; align-items: center; opacity: 0; transition: opacity 0.2s ease;">
      <button class="sidebar-action-btn add-subfolder-btn" title="${currentLang.startsWith('zh') ? '新建子文件夹' : 'Create Subfolder'}" data-id="${folder.id}">
        <svg style="width:12px;height:12px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
      </button>
      ${!isSystemFolder ? `
      <button class="sidebar-action-btn rename-folder-btn" title="${currentLang.startsWith('zh') ? '重命名文件夹' : 'Rename Folder'}" data-id="${folder.id}">
        <svg style="width:12px;height:12px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
      </button>
      <button class="sidebar-action-btn delete-folder-btn" title="${currentLang.startsWith('zh') ? '删除此文件夹' : 'Delete Folder'}" data-id="${folder.id}">
        <svg style="width:12px;height:12px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
      </button>
      ` : ''}
    </div>
  `;

  // 支持拖拽自身（非系统文件夹）
  if (folder.id !== 'all' && !isSystemFolder) {
    itemEl.draggable = true;
    itemEl.addEventListener('dragstart', (e) => {
      e.stopPropagation();
      captureDragPayload('folder', folder.id);
      e.dataTransfer.setData('folderId', folder.id);
      itemEl.classList.add('dragging');
    });
    itemEl.addEventListener('dragend', () => {
      itemEl.classList.remove('dragging');
      clearTimeout(dragHoverTimer);
      currentHoveredFolderId = null;
    });
  }

  // 点击选中目录，并且如果有子目录则同时执行展开/折叠
  const toggleEl = itemEl.querySelector('.folder-toggle');
  itemEl.addEventListener('click', (e) => {
    // 排除点击动作按钮
    if (e.target.closest('.sidebar-action-btn')) return;
    
    visualActiveFolderId = null;
  closeFolderModal();
    setMainMode('manage');
    selectFolder(folder.id, true);

    if (hasSubfolders) {
      const childrenContainer = nodeEl.querySelector('.folder-children');
      if (childrenContainer) {
        const isCollapsed = childrenContainer.classList.toggle('collapsed');
        if (isCollapsed) {
          toggleEl.classList.remove('expanded');
          toggleEl.textContent = '▼'; // 收起时显示向下 ▼
          expandedFolderIds.delete(folder.id);
        } else {
          toggleEl.classList.add('expanded');
          toggleEl.textContent = '▲'; // 展开时显示向上 ▲
          expandedFolderIds.add(folder.id);
        }
      }
    }
  });

  // 支持拖拽接收
  if (folder.id !== 'all') {
    itemEl.addEventListener('dragover', (e) => {
      e.preventDefault();
      itemEl.classList.add('drag-over');

      if (currentHoveredFolderId !== folder.id) {
        clearTimeout(dragHoverTimer);
        currentHoveredFolderId = folder.id;
        dragHoverTimer = setTimeout(() => {
          currentHoveredFolderId = null;
          setMainMode('manage');
          selectFolder(folder.id);
        }, 800);
      }
    });

    itemEl.addEventListener('dragleave', () => {
      itemEl.classList.remove('drag-over');
      if (currentHoveredFolderId === folder.id) {
        clearTimeout(dragHoverTimer);
        currentHoveredFolderId = null;
      }
    });

    itemEl.addEventListener('drop', (e) => {
      e.preventDefault();
      itemEl.classList.remove('drag-over');
      clearTimeout(dragHoverTimer);
      currentHoveredFolderId = null;

      const droppedTargets = resolveDroppedTargets(e.dataTransfer);
      activeDragPayload = null;
      if (droppedTargets.length) {
        moveMultipleItems(droppedTargets, folder.id);
        return;
      }
      const bookmarkId = e.dataTransfer.getData('bookmarkId');
      const draggedFolderId = e.dataTransfer.getData('folderId');
      if (bookmarkId && bookmarkId !== folder.id) {
        moveBookmark(bookmarkId, folder.id);
      } else if (draggedFolderId && draggedFolderId !== folder.id) {
        if (!isDescendant(draggedFolderId, folder.id)) {
          moveFolder(draggedFolderId, folder.id);
        }
      }
    });
  }

  nodeEl.appendChild(itemEl);

  // 递归子级
  if (hasSubfolders) {
    const childrenContainer = document.createElement('div');
    childrenContainer.className = `folder-children${isCurrentlyExpanded ? '' : ' collapsed'}`;
    childrenContainer.id = `children-${folder.id}`;

    subFolders.forEach(sub => {
      const subFolderData = allFolders.find(f => f.id === sub.id);
      if (subFolderData) {
        const childNode = buildFolderTreeNode(subFolderData);
        childrenContainer.appendChild(childNode);
      }
    });

    nodeEl.appendChild(childrenContainer);
  }

  return nodeEl;
}

// 自动向父级展开树以显示当前选中目录
function expandToFolder(folderId) {
  let currentId = folderId;
  while (currentId) {
    const folder = allFolders.find(f => f.id === currentId);
    if (folder) {
      expandedFolderIds.add(folder.id); // 保证其状态被记录在展开缓存中
      const nodeEl = document.getElementById(`node-${folder.id}`);
      if (nodeEl) {
        const toggle = nodeEl.querySelector(`.folder-item[data-id="${folder.id}"] > .folder-toggle`);
        const childrenContainer = document.getElementById(`children-${folder.id}`);
        if (toggle && childrenContainer) {
          toggle.classList.add('expanded');
          toggle.textContent = '▲';
          childrenContainer.classList.remove('collapsed');
        }
      }
      currentId = folder.parentId;
    } else {
      break;
    }
  }
}

// ================= 主运行模式切换 =================
function setMainMode(mode) {
  if (!['manage', 'visual'].includes(mode)) mode = 'manage';
  if (currentMode === mode) {
    document.querySelectorAll('#drawer-mode-switcher .drawer-opt-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.mode === mode);
    });
    return;
  }
  clearBatchSelectionForNavigation();
  visualActiveFolderId = null;
  currentMode = mode;
  localStorage.setItem('mainMode', mode);

  document.querySelectorAll('.mode-btn').forEach(btn => {
    if (btn.dataset.mode === mode) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
  document.querySelectorAll('#drawer-mode-switcher .drawer-opt-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });

  const sidebar = document.getElementById('sidebar');

  if (mode === 'visual') {
    if (sidebar) sidebar.classList.add('collapsed');
    loadVisualRootLayer();
  } else {
    if (sidebar) sidebar.classList.remove('collapsed');
    if (!activeFolderId) activeFolderId = '1';
    selectFolder(activeFolderId);
  }
}

function refreshMainView(preserveBatchSelection = false) {
  if (currentMode === 'visual') {
    if (visualActiveFolderId) {
      openVisualFolderInPlace(visualActiveFolderId, preserveBatchSelection);
    } else {
      loadVisualRootLayer();
    }
  } else {
    selectFolder(activeFolderId || '1', false, preserveBatchSelection);
  }
}

function openVisualFolderInPlace(folderId, preserveBatchSelection = false) {
  if (!preserveBatchSelection) clearBatchSelectionForNavigation();
  visualActiveFolderId = folderId;

  const statsEl = document.getElementById('folder-stats');
  if (statsEl) {
    const foldersCount = isOtherBookmarksFolder(folderId) ? 0 : (foldersCache[folderId] || []).length;
    const linksCount = getDisplayBookmarksForFolder(folderId).length;
    statsEl.textContent = i18n[currentLang].folderStatsFolder
      .replace('{folders}', foldersCount)
      .replace('{links}', linksCount);
  }

  const displaySubFolders = isOtherBookmarksFolder(folderId) ? [] : (foldersCache[folderId] || []);
  renderItems(displaySubFolders, getDisplayBookmarksForFolder(folderId), 'cards-grid');
  updateBackFolderButtons();
}

// 渲染无界视觉首层
function loadVisualRootLayer() {
  visualActiveFolderId = null;
  closeFolderModal();

  // 动态获取所有的根级目录（避免不同账户或浏览器下的根级目录 ID 不为 '1', '2', '3'）
  const rootFoldersList = allFolders.filter(folder => 
    folder.parentId === '0' || 
    folder.parentId === 'root' || 
    !allFolders.some(f => f.id === folder.parentId)
  );

  let rootFolders = [];
  let rootBookmarks = [];

  rootFoldersList.filter(folder => !isOtherBookmarksFolder(folder)).forEach(folder => {
    if (foldersCache[folder.id]) {
      rootFolders = rootFolders.concat(foldersCache[folder.id]);
    }
    if (bookmarksCache[folder.id]) {
      rootBookmarks = rootBookmarks.concat(bookmarksCache[folder.id]);
    }
  });

  rootBookmarks = mergeUniqueBookmarks(rootBookmarks, getOtherBookmarksFlat());

  const statsEl = document.getElementById('folder-stats');
  if (statsEl) {
    statsEl.textContent = i18n[currentLang].folderStatsVisual
      .replace('{folders}', rootFolders.length)
      .replace('{links}', rootBookmarks.length);
  }

  renderItems(rootFolders, rootBookmarks, 'cards-grid');
}

// 选中具体目录
function selectFolder(id, fromSidebar = false, preserveBatchSelection = false) {
  if (!preserveBatchSelection) clearBatchSelectionForNavigation();
  activeFolderId = id;
  
  if (id) {
    if (fromSidebar) {
      // 侧边栏点击：只展开其所有父级以展示结构线，不改变当前选中目录自身的折叠状态（防止与下面的折叠切换逻辑冲突）
      const folder = allFolders.find(f => f.id === id);
      if (folder && folder.parentId) {
        expandToFolder(folder.parentId);
      }
    } else {
      // 外部卡片点击或初始化：强制将自身及其父目录全部展开
      expandToFolder(id);
    }
  }
  
  document.querySelectorAll('.folder-item').forEach(item => {
    if (item.dataset.id === id) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });

  const statsEl = document.getElementById('folder-stats');
  const t = i18n[currentLang];

  if (id === 'all') {
    // "所有书签"已移除，但保留分支以防被其他代码引用
    // 降级为显示书签栏内容
    id = '1';
    activeFolderId = '1';
  }

  if (statsEl) {
    const foldersCount = (foldersCache[id] || []).length;
    const linksCount = getDisplayBookmarksForFolder(id).length;
    statsEl.textContent = t.folderStatsFolder.replace('{folders}', foldersCount).replace('{links}', linksCount);
  }
  const displaySubFolders = isOtherBookmarksFolder(id) ? [] : (foldersCache[id] || []);
  renderItems(displaySubFolders, getDisplayBookmarksForFolder(id), 'cards-grid');
  updateBackFolderButtons();
}

// 统一渲染网格列表
function getBookmarkHostname(url) {
  try {
    return new URL(url).hostname;
  } catch (err) {
    return '';
  }
}

function getBookmarkFaviconUrl(url, hostname = getBookmarkHostname(url)) {
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.id) {
    const faviconUrl = new URL(`chrome-extension://${chrome.runtime.id}/_favicon/`);
    faviconUrl.searchParams.set('pageUrl', url);
    faviconUrl.searchParams.set('size', '32');
    return faviconUrl.toString();
  }
  return hostname ? `https://www.google.com/s2/favicons?domain=${hostname}&sz=32` : '';
}

function getRecentVisitsLabels() {
  if (currentLang === 'zh-TW') return { title: '最近訪問', clear: '清除' };
  if (currentLang.startsWith('zh')) return { title: '最近访问', clear: '清空' };
  return { title: 'Recent visits', clear: 'Clear' };
}

function loadRecentVisits() {
  try {
    const saved = JSON.parse(localStorage.getItem(RECENT_VISITS_STORAGE_KEY) || '[]');
    recentVisits = Array.isArray(saved)
      ? saved.filter(item => item && typeof item.url === 'string' && /^https?:\/\//i.test(item.url)).slice(0, MAX_RECENT_VISITS)
      : [];
  } catch (err) {
    recentVisits = [];
  }
  renderRecentVisits();
}

function saveRecentVisits() {
  setStorageItem(RECENT_VISITS_STORAGE_KEY, JSON.stringify(recentVisits));
}

function recordRecentVisit(bookmark) {
  const url = String(bookmark?.url || '').trim();
  if (!/^https?:\/\//i.test(url)) return;

  const hostname = getBookmarkHostname(url);
  const visit = {
    url,
    title: String(bookmark?.title || hostname || url).trim(),
    hostname,
    visitedAt: Date.now()
  };

  recentVisits = [visit, ...recentVisits.filter(item => item.url !== url)].slice(0, MAX_RECENT_VISITS);
  saveRecentVisits();
  renderRecentVisits();
}

function clearRecentVisits() {
  recentVisits = [];
  saveRecentVisits();
  renderRecentVisits();
}

function renderRecentVisits() {
  const section = document.getElementById('recent-visits');
  const list = document.getElementById('recent-visits-list');
  const title = document.getElementById('recent-visits-title');
  const clearButton = document.getElementById('clear-recent-visits');
  if (!section || !list) return;

  const labels = getRecentVisitsLabels();
  if (title) title.textContent = labels.title;
  if (clearButton) clearButton.textContent = labels.clear;

  section.hidden = recentVisits.length === 0;
  list.innerHTML = '';
  recentVisits.forEach(item => {
    const hostname = item.hostname || getBookmarkHostname(item.url);
    const card = document.createElement('a');
    card.className = 'recent-visit-card';
    card.href = item.url;
    card.target = '_blank';
    card.rel = 'noopener noreferrer';
    card.title = item.title;
    card.innerHTML = `
      <span class="recent-visit-favicon">
        <img src="${escapeHtml(getBookmarkFaviconUrl(item.url, hostname))}" alt="" data-fallback-display="flex">
        <span class="recent-visit-fallback">${escapeHtml((item.title || '?').charAt(0).toUpperCase())}</span>
      </span>
      <span class="recent-visit-copy">
        <strong>${escapeHtml(item.title || hostname || item.url)}</strong>
        <small>${escapeHtml(hostname || item.url)}</small>
      </span>
    `;
    card.addEventListener('click', () => recordRecentVisit(item));
    list.appendChild(card);
  });
}

function renderItems(subFolders, bookmarks, targetContainerId = 'cards-grid') {
  const grid = document.getElementById(targetContainerId);
  if (!grid) return;

  grid.innerHTML = '';
  grid.scrollTop = 0;

  const searchInput = document.getElementById('search-input');
  const googleSearchInput = document.getElementById('google-search-input');
  const isSearching = (searchInput && searchInput.value.trim() !== '') || 
                      (googleSearchInput && googleSearchInput.value.trim() !== '');
  const isVisualManagementSurface = currentMode === 'visual' &&
    (targetContainerId === 'cards-grid' || targetContainerId === 'modal-cards-grid');
  const isBatchManagementSurface = targetContainerId === 'cards-grid' ||
    (currentMode === 'visual' && targetContainerId === 'modal-cards-grid');
  if (isBatchManagementSurface) {
    currentRenderedOrder = [
      ...subFolders.filter(folder => !isSystemFolderNode(folder)).map(folder => ({ type: 'folder', id: folder.id })),
      ...bookmarks.map(bookmark => ({ type: 'bookmark', id: bookmark.id }))
    ];
  }
  renderBatchModeToolbar(grid, targetContainerId, isBatchManagementSurface);

  if (isSearching && subFolders.length === 0 && bookmarks.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${SVGS.empty}</div>
        <p>${i18n[currentLang].emptyState}</p>
      </div>
    `;
    return;
  }

  const isVisualInPlaceFolder = !isSearching &&
    targetContainerId === 'cards-grid' &&
    currentMode === 'visual' &&
    Boolean(visualActiveFolderId);
  const isManageSubfolder = !isSearching &&
    targetContainerId === 'cards-grid' &&
    currentMode === 'manage' &&
    activeFolderId &&
    !['1', '2', '3', 'root', '0'].includes(activeFolderId) &&
    Boolean(getFolderById(activeFolderId)?.parentId);
  const showVisualBackCard = !isSearching &&
    (isVisualInPlaceFolder || isManageSubfolder || (
    targetContainerId === 'modal-cards-grid' &&
    currentMode === 'visual' &&
    Boolean(modalActiveFolderId)));
  const animationOffset = isSearching ? 0 : (showVisualBackCard ? 2 : 1);

  // Every visual-folder level keeps navigation in its card grid: put it before creation.
  if (showVisualBackCard) {
    const backFolderCard = document.createElement('button');
    backFolderCard.type = 'button';
    backFolderCard.className = 'new-folder-card back-folder-card';
    backFolderCard.setAttribute('aria-label', i18n[currentLang].tooltipBack);
    backFolderCard.innerHTML = `
      <div class="new-folder-card-icon">${SVGS.back}</div>
      <div class="new-folder-card-label">${i18n[currentLang].tooltipBack}</div>
    `;
    backFolderCard.addEventListener('click', () => {
      if (targetContainerId !== 'modal-cards-grid') {
        if (currentMode === 'visual' && visualActiveFolderId) {
          const currentFolder = getFolderById(visualActiveFolderId);
          const parentId = currentFolder?.parentId;
          if (!parentId || ['0', '1', '2', '3', 'root'].includes(parentId)) {
            loadVisualRootLayer();
          } else {
            openVisualFolderInPlace(parentId);
          }
          return;
        }
        const currentFolder = getFolderById(activeFolderId);
        if (currentFolder?.parentId) selectFolder(currentFolder.parentId);
        return;
      }
      if (modalActiveFolderId === modalRootFolderId) {
        return; // Handled by unified Escape handler above
      } else {
        handleModalBack();
      }
    });
    attachBackCardDragAndDrop(backFolderCard, targetContainerId);
    grid.appendChild(backFolderCard);
  }

  // 1. 如果非搜索状态，在导航卡片后追加“新建文件夹”卡片
  if (!isSearching) {
    const newFolderCard = document.createElement('div');
    newFolderCard.className = 'new-folder-card';
    newFolderCard.innerHTML = `
      <div class="new-folder-card-icon">${SVGS.add}</div>
      <div class="new-folder-card-label">${currentLang.startsWith('zh') ? '新建文件夹' : 'New Folder'}</div>
    `;
    
    newFolderCard.addEventListener('click', () => {
      let parentId = '1';
      if (targetContainerId === 'modal-cards-grid') {
        parentId = modalActiveFolderId || '1';
      } else if (currentMode === 'visual' && visualActiveFolderId) {
        handleCreateSubfolder(visualActiveFolderId);
        return;
      } else if (currentMode === 'manage') {
        parentId = activeFolderId || '1';
      } else {
        parentId = '1';
      }

      // A visual folder is rendered inside the modal. Create directly in that modal's
      // active folder instead of routing through the root-level global action.
      if (targetContainerId === 'modal-cards-grid') {
        handleCreateSubfolder(parentId);
        return;
      }
      
      const addGlobalBtn = document.getElementById('add-folder-global-btn');
      if (addGlobalBtn) {
        activeFolderId = parentId;
        addGlobalBtn.click();
      }
    });
    
    attachNewFolderCardDragAndDrop(newFolderCard, targetContainerId);
    grid.appendChild(newFolderCard);
  }

  // 2. 优先渲染子文件夹
  subFolders.forEach((folder, index) => {
    const card = document.createElement('div');
    card.className = 'folder-card';
    card.dataset.type = 'folder';
    card.dataset.id = folder.id;
    card.style.animationDelay = `${(index + animationOffset) * 20}ms`;

    const subItemCount = (foldersCache[folder.id] || []).length + (bookmarksCache[folder.id] || []).length;
    const textBadge = i18n[currentLang].folderCardCount.replace('{count}', subItemCount);

    const isSystemFolder = isSystemFolderNode(folder);
    const isSelected = selectedVisualItemKeys.has(getVisualItemKey('folder', folder.id));
    const folderPreviewItems = getFolderPreviewBookmarks(folder.id, 4);
    const folderIconHtml = folderPreviewItems.length >= 2
      ? `<div class="folder-mosaic-grid" aria-hidden="true">${folderPreviewItems.map(item => {
          const h = getBookmarkHostname(item.url);
          const fUrl = getBookmarkFaviconUrl(item.url, h);
          const ch = escapeHtml((item.title || h || '?').charAt(0).toUpperCase());
          return `<span class="folder-mosaic-cell"><img class="folder-mosaic-img" src="${fUrl}" data-fallback-display="inline" alt=""><span class="folder-mosaic-letter" style="display:none;">${ch}</span></span>`;
        }).join('')}</div>`
      : folderPreviewItems.length === 1
        ? (() => {
            const item = folderPreviewItems[0];
            const h = getBookmarkHostname(item.url);
            const fUrl = getBookmarkFaviconUrl(item.url, h);
            const ch = escapeHtml((item.title || h || '?').charAt(0).toUpperCase());
            return `<div class="folder-single-preview" aria-hidden="true"><img src="${fUrl}" data-fallback-display="inline" alt=""><span class="folder-single-preview-letter" style="display:none;">${ch}</span></div>`;
          })()
        : `<div class="favicon-wrapper"><span class="favicon-fallback">${SVGS.folder}</span></div>`;

    card.innerHTML = `
      <div class="card-actions card-action-pill">
        <button class="card-action-btn add-subfolder-btn" type="button" title="${currentLang.startsWith('zh') ? '新建子文件夹' : 'Create Subfolder'}" data-id="${folder.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </button>
        ${!isSystemFolder ? `
        <button class="card-action-btn rename-folder-btn" type="button" title="${currentLang.startsWith('zh') ? '重命名文件夹' : 'Rename Folder'}" data-id="${folder.id}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
        </button>
        ${isVisualManagementSurface ? `
          <button class="visual-delete-corner" type="button" title="${currentLang.startsWith('zh') ? '删除此文件夹' : 'Delete folder'}" aria-label="${currentLang.startsWith('zh') ? '删除此文件夹' : 'Delete folder'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button>
        ` : `
          <button class="card-action-btn delete-folder-btn" type="button" title="${currentLang.startsWith('zh') ? '删除此文件夹' : 'Delete Folder'}" data-id="${folder.id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
          </button>
        `}
        ` : ''}
      </div>
      ${isBatchManagementSurface && !isSystemFolder ? `<span class="visual-selection-marker ${isSelected ? 'is-selected' : ''}" aria-hidden="true">${SVGS.check}</span>` : ''}
      <div class="card-top">
        ${folderIconHtml}
        <div class="bookmark-title">${escapeHtml(folder.title || '...')}</div>
      </div>
      <div class="folder-card-indicator">${textBadge}</div>
    `;

    // 拖拽自身
    card.draggable = true;
    card.addEventListener('dragstart', (e) => {
      e.stopPropagation();
      captureDragPayload('folder', folder.id);
      e.dataTransfer.setData('folderId', folder.id);
      card.classList.add('dragging');
    });
    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
      clearTimeout(dragHoverTimer);
      currentHoveredFolderId = null;
    });

    // 拖拽悬停自动展开
    card.addEventListener('dragover', (e) => {
      e.preventDefault();
      card.classList.add('drag-over');

      if (currentHoveredFolderId !== folder.id) {
        clearTimeout(dragHoverTimer);
        currentHoveredFolderId = folder.id;
        dragHoverTimer = setTimeout(() => {
          currentHoveredFolderId = null;
          if (targetContainerId === 'modal-cards-grid') {
            navigateInsideModal(folder.id, folder.title, true);
          } else {
            if (currentMode === 'manage') selectFolder(folder.id, false, true);
            else openVisualFolderInPlace(folder.id, true);
          }
        }, 800);
      }
    });

    card.addEventListener('dragleave', () => {
      card.classList.remove('drag-over');
      if (currentHoveredFolderId === folder.id) {
        clearTimeout(dragHoverTimer);
        currentHoveredFolderId = null;
      }
    });

    card.addEventListener('drop', (e) => {
      e.preventDefault();
      card.classList.remove('drag-over');
      clearTimeout(dragHoverTimer);
      currentHoveredFolderId = null;

      const droppedTargets = resolveDroppedTargets(e.dataTransfer);
      activeDragPayload = null;
      if (droppedTargets.length) {
        moveMultipleItems(droppedTargets, folder.id);
        return;
      }
      const bookmarkId = e.dataTransfer.getData('bookmarkId');
      const draggedFolderId = e.dataTransfer.getData('folderId');
      if (bookmarkId && bookmarkId !== folder.id) {
        moveBookmark(bookmarkId, folder.id);
      } else if (draggedFolderId && draggedFolderId !== folder.id) {
        if (!isDescendant(draggedFolderId, folder.id)) {
          moveFolder(draggedFolderId, folder.id);
        }
      }
    });

    card.addEventListener('click', (e) => {
      // 排除点击动作按钮
      if (e.target.closest('.card-action-btn, .visual-delete-corner, .inline-edit-form')) return;
      if (Date.now() < suppressCardClickUntil || card.classList.contains('is-inline-editing')) {
        e.preventDefault();
        e.stopPropagation();
        return;
      }

      e.preventDefault();
      if (isBatchSelectionMode && isBatchManagementSurface && !isSystemFolder) {
        toggleVisualItemSelection('folder', folder.id);
        return;
      }
      if (targetContainerId === 'modal-cards-grid') {
        navigateInsideModal(folder.id, folder.title);
      } else {
        if (currentMode === 'manage') {
          selectFolder(folder.id);
        } else {
          openVisualFolderInPlace(folder.id);
        }
      }
    });

    grid.appendChild(card);

    if (isVisualManagementSurface && !isSystemFolder) {
      card.classList.toggle('is-visual-selected', isSelected);
      card.classList.add('visual-management-card');
      card.classList.toggle('is-batch-selectable', isBatchSelectionMode);
      const delBtn = card.querySelector('.visual-delete-corner');
      if (delBtn) delBtn.addEventListener('click', event => {
        event.preventDefault();
        event.stopPropagation();
        handleDeleteVisualFolder(folder.id);
      });
    } else if (isBatchManagementSurface && !isSystemFolder) {
      card.classList.toggle('is-visual-selected', isSelected);
      card.classList.add('visual-management-card');
      card.classList.toggle('is-batch-selectable', isBatchSelectionMode);
    }
    if (isBatchManagementSurface && !isSystemFolder) {
      attachLongPressToCard(card, 'folder', folder.id);
      card.addEventListener('contextmenu', event => showVisualContextMenu(event, {
        type: 'folder', id: folder.id, title: folder.title, cardEl: card
      }));
    }
  });
  // 3. 渲染网页书签
  bookmarks.forEach((bookmark, index) => {
    const isManagedBookmarkSurface = isBatchManagementSurface;
    const card = document.createElement(isManagedBookmarkSurface ? 'div' : 'a');
    card.className = 'bookmark-card';
    card.dataset.type = 'bookmark';
    card.dataset.id = bookmark.id;
    if (!isManagedBookmarkSurface) {
      card.href = bookmark.url;
      card.target = '_blank';
    }
    card.title = bookmark.title;
    card.style.animationDelay = `${(subFolders.length + index + animationOffset) * 20}ms`;

    card.draggable = true;
    card.addEventListener('dragstart', (e) => {
      cancelLongPressTimer();
      if (isBatchSelectionMode && isBatchManagementSurface && selectedVisualItemKeys.has(getVisualItemKey('bookmark', bookmark.id))) {
        const keys = getNormalizedVisualSelection().map(item => getVisualItemKey(item.type, item.id));
        if (keys.length) e.dataTransfer.setData('batchKeys', JSON.stringify(keys));
      }
      captureDragPayload('bookmark', bookmark.id);
      e.dataTransfer.setData('bookmarkId', bookmark.id);
      card.classList.add('dragging');
      
      if (targetContainerId === 'modal-cards-grid') {
        const modal = document.getElementById('folder-modal');
        if (modal) modal.style.opacity = '0.45';
      }
    });

    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
      clearTimeout(dragHoverTimer);
      currentHoveredFolderId = null;
      
      const modal = document.getElementById('folder-modal');
      if (modal) modal.style.opacity = '1';
    });

    let hostname = getBookmarkHostname(bookmark.url);
    if (!hostname) hostname = bookmark.url.startsWith('javascript:') ? 'Script Link' : 'Local Link';

    const faviconUrl = getBookmarkFaviconUrl(bookmark.url, hostname);

    const initial = bookmark.title ? bookmark.title.charAt(0).toUpperCase() : '?';

    const isSelected = selectedVisualItemKeys.has(getVisualItemKey('bookmark', bookmark.id));
    const bookmarkCardContent = `
      <div class="card-top">
        <div class="favicon-wrapper">
          <img class="favicon-img" src="${faviconUrl}" data-fallback-display="flex" alt="">
          <span class="favicon-fallback" style="display: none;">${initial}</span>
        </div>
        <div class="bookmark-title">${escapeHtml(bookmark.title || 'No Title')}</div>
      </div>
      <div class="card-bottom">${escapeHtml(hostname)}</div>
    `;

    const editBookmarkBtnHtml = isBatchManagementSurface
      ? `<div class="card-actions card-action-pill">
          <button class="card-action-btn edit-card-btn" type="button" title="${currentLang.startsWith('zh') ? '编辑名称与链接' : 'Edit'}" data-id="${bookmark.id}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
          </button>
          ${isVisualManagementSurface ? `<button class="visual-delete-corner" type="button" title="${currentLang.startsWith('zh') ? '删除此链接' : 'Delete link'}" aria-label="${currentLang.startsWith('zh') ? '删除此链接' : 'Delete link'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg></button>` : ''}
        </div>`
      : '';
    card.innerHTML = isManagedBookmarkSurface
      ? `${editBookmarkBtnHtml}<a class="visual-bookmark-link" href="${escapeHtml(bookmark.url)}" target="_blank" rel="noopener">${bookmarkCardContent}</a><span class="visual-selection-marker ${isSelected ? 'is-selected' : ''}" aria-hidden="true">${SVGS.check}</span>`
      : bookmarkCardContent;

    if (isManagedBookmarkSurface) {
      card.classList.toggle('is-visual-selected', isSelected);
      card.classList.add('visual-management-card');
      card.classList.toggle('is-batch-selectable', isBatchSelectionMode);
      card.querySelector('.visual-bookmark-link').addEventListener('click', event => {
        if (Date.now() < suppressCardClickUntil || card.classList.contains('is-inline-editing')) {
          event.preventDefault();
          event.stopPropagation();
          return;
        }
        if (isBatchSelectionMode && isBatchManagementSurface) {
          event.preventDefault();
          toggleVisualItemSelection('bookmark', bookmark.id);
          return;
        }
        recordRecentVisit(bookmark);
      });
      if (isVisualManagementSurface) {
        const delBtn = card.querySelector('.visual-delete-corner');
        if (delBtn) delBtn.addEventListener('click', event => {
          event.preventDefault();
          event.stopPropagation();
          handleDeleteBookmark(bookmark.id);
        });
      }
    } else {
      card.addEventListener('click', () => recordRecentVisit(bookmark));
    }

    if (isBatchManagementSurface) {
      attachLongPressToCard(card, 'bookmark', bookmark.id);
      card.addEventListener('contextmenu', event => showVisualContextMenu(event, {
        type: 'bookmark', id: bookmark.id, title: bookmark.title, url: bookmark.url, cardEl: card
      }));
    }

    grid.appendChild(card);
  });
}

// 移动文件夹
function moveFolder(draggedFolderId, targetFolderId) {
  if (typeof chrome !== 'undefined' && chrome.bookmarks) {
    chrome.bookmarks.move(draggedFolderId, { parentId: targetFolderId }, () => {
      loadBookmarksTree();
    });
  } else {
    if (moveMockFolder(draggedFolderId, targetFolderId)) {
      renderSidebar();
      refreshVisualManagementSurface();
      const isZh = currentLang.startsWith('zh');
      showToast(isZh ? '已移动文件夹' : 'Moved folder');
    }
  }
}

// 检查是否为后代节点以防止循环移动
function isDescendant(parentId, childId) {
  let temp = allFolders.find(f => f.id === childId);
  while (temp && temp.parentId) {
    if (temp.parentId === parentId) return true;
    temp = allFolders.find(f => f.id === temp.parentId);
  }
  return false;
}

function isSystemFolderNode(folder) {
  return !folder || folder.id === '0' || folder.id === '1' || folder.id === '2' || folder.id === '3' ||
    folder.parentId === '0' || folder.parentId === 'root';
}

function getVisualItemKey(type, id) {
  return `${type}:${id}`;
}

function getBookmarkById(bookmarkId) {
  for (const [parentId, bookmarks] of Object.entries(bookmarksCache)) {
    if (parentId === 'all') continue;
    const bookmark = bookmarks.find(item => item.id === bookmarkId);
    if (bookmark) return { ...bookmark, parentId };
  }
  return null;
}

function getVisualTarget(type, id) {
  if (type === 'folder') {
    const folder = getFolderById(id);
    return folder && !isSystemFolderNode(folder) ? { type, id, item: folder } : null;
  }
  const bookmark = getBookmarkById(id);
  return bookmark ? { type, id, item: bookmark } : null;
}

function clearBatchSelectionForNavigation() {
  isBatchSelectionMode = false;
  selectedVisualItemKeys.clear();
  activeInlineEdit = null;
}

function refreshVisualManagementSurface() {
  const modalOverlay = document.getElementById('folder-modal-overlay');
  if (modalOverlay?.classList.contains('active') && modalActiveFolderId) {
    loadModalFolderContent(modalActiveFolderId);
  } else if (currentMode === 'visual') {
    if (visualActiveFolderId) openVisualFolderInPlace(visualActiveFolderId, true);
    else loadVisualRootLayer();
  } else {
    selectFolder(activeFolderId || '1', false, true);
  }
}

function getActiveCardSurfaceGrid() {
  const modalOverlay = document.getElementById('folder-modal-overlay');
  if (modalOverlay?.classList.contains('active') && modalActiveFolderId) {
    return { grid: document.getElementById('modal-cards-grid'), id: 'modal-cards-grid' };
  }
  return { grid: document.getElementById('cards-grid'), id: 'cards-grid' };
}

function syncBatchModeInPlace() {
  const { grid, id } = getActiveCardSurfaceGrid();
  if (!grid) return;
  grid.querySelectorAll('.bookmark-card[data-id], .folder-card[data-id]').forEach(card => {
    const type = card.dataset.type;
    const itemId = card.dataset.id;
    if (!type || !itemId) return;
    if (type === 'folder') {
      const folder = getFolderById(itemId);
      if (isSystemFolderNode(folder)) return;
    }
    const isSel = isBatchSelectionMode && selectedVisualItemKeys.has(getVisualItemKey(type, itemId));
    card.classList.toggle('is-batch-selectable', isBatchSelectionMode);
    card.classList.toggle('is-visual-selected', isSel);
    const marker = card.querySelector('.visual-selection-marker');
    if (marker) marker.classList.toggle('is-selected', isSel);
  });
  const isBatchSurface = id === 'cards-grid' || (currentMode === 'visual' && id === 'modal-cards-grid');
  renderBatchModeToolbar(grid, id, isBatchSurface);
}

function toggleVisualItemSelection(type, id) {
  const target = getVisualTarget(type, id);
  if (!target) return;
  const key = getVisualItemKey(type, id);
  if (selectedVisualItemKeys.has(key)) selectedVisualItemKeys.delete(key);
  else selectedVisualItemKeys.add(key);
  syncBatchModeInPlace();
}

function enterBatchSelection() {
  isBatchSelectionMode = true;
  syncBatchModeInPlace();
}

function exitBatchSelection() {
  clearBatchSelectionForNavigation();
  syncBatchModeInPlace();
}

function renderBatchModeToolbar(grid, targetContainerId, isBatchManagementSurface) {
  const toolbarId = `batch-mode-toolbar-${targetContainerId}`;
  const previousToolbar = document.getElementById(toolbarId);
  if (!isBatchManagementSurface) {
    previousToolbar?.remove();
    return;
  }

  const isZh = currentLang.startsWith('zh');
  const orderedSelected = getOrderedSelectedTargets();
  const selectedCount = orderedSelected.length;
  const selectedBookmarksCount = orderedSelected.filter(item => item.type === 'bookmark').length;
  const allSelected = currentRenderedOrder.length > 0 && currentRenderedOrder.every(item =>
    selectedVisualItemKeys.has(getVisualItemKey(item.type, item.id))
  );
  const viewIdx = viewMode === 'list' ? 1 : (viewMode === 'icon' ? 2 : 0);

  let toolbar = previousToolbar;
  if (!toolbar || toolbar.dataset.toolbarBuilt !== '1') {
    toolbar = toolbar || document.createElement('div');
    toolbar.id = toolbarId;
    toolbar.dataset.toolbarBuilt = '1';
    toolbar.innerHTML = `
      <div class="mode-segmented-control" role="group" aria-label="${isZh ? '操作模式切换' : 'Operation mode'}">
        <span class="mode-seg-indicator" aria-hidden="true"></span>
        <button type="button" class="mode-seg-btn" data-batch-mode-action="browse"></button>
        <button type="button" class="mode-seg-btn" data-batch-mode-action="batch"></button>
      </div>
      <div class="quick-view-switcher" data-view-idx="${viewIdx}" role="group" aria-label="${isZh ? '视图样式切换' : 'View mode'}">
        <span class="quick-view-indicator" aria-hidden="true"></span>
        <button type="button" class="quick-view-btn" data-quick-view="card" title="${isZh ? '卡片视图 (Alt+1)' : 'Card view (Alt+1)'}" aria-label="${isZh ? '卡片视图' : 'Card view'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5"/></svg></button>
        <button type="button" class="quick-view-btn" data-quick-view="list" title="${isZh ? '列表视图 (Alt+2)' : 'List view (Alt+2)'}" aria-label="${isZh ? '列表视图' : 'List view'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="8" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="20" y2="12"/><line x1="8" y1="18" x2="20" y2="18"/><circle cx="4.5" cy="6" r="1"/><circle cx="4.5" cy="12" r="1"/><circle cx="4.5" cy="18" r="1"/></svg></button>
        <button type="button" class="quick-view-btn" data-quick-view="icon" title="${isZh ? '图标视图 (Alt+3)' : 'Icon view (Alt+3)'}" aria-label="${isZh ? '图标视图' : 'Icon view'}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="2.2"/><circle cx="12" cy="6" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="6" cy="12" r="2.2"/><circle cx="12" cy="12" r="2.2"/><circle cx="18" cy="12" r="2.2"/><circle cx="6" cy="18" r="2.2"/><circle cx="12" cy="18" r="2.2"/><circle cx="18" cy="18" r="2.2"/></svg></button>
      </div>
      <div class="mode-bar-dynamic-slot"></div>
    `;
    toolbar.onclick = event => {
      const qv = event.target.closest('[data-quick-view]')?.dataset.quickView;
      if (qv) {
        setViewMode(qv);
        return;
      }
      const action = event.target.closest('[data-batch-mode-action]')?.dataset.batchModeAction;
      if (!action) return;
      if (action === 'browse' || action === 'exit') exitBatchSelection();
      else if (action === 'batch') enterBatchSelection();
      else if (action === 'toggle-all') toggleSelectAllCurrentItems();
      else if (action === 'rename') openBatchRenameDialog();
      else if (action === 'move') {
        const targets = getOrderedSelectedTargets();
        if (targets.length) openMoveItemsDialog(targets);
      } else if (action === 'open') handleBatchOpenSelected();
      else if (action === 'delete') handleDeleteSelectedVisualItems();
    };
  }

  toolbar.className = `batch-mode-toolbar ${isBatchSelectionMode ? 'is-active' : ''}`;
  if (!toolbar.parentElement || toolbar.nextElementSibling !== grid) {
    grid.before(toolbar);
  }

  // Update persistent sliding mode pill in-place (triggers smooth FLIP slide!)
  const segCtrl = toolbar.querySelector('.mode-segmented-control');
  if (segCtrl) segCtrl.classList.toggle('is-batch', isBatchSelectionMode);
  const browseBtn = toolbar.querySelector('[data-batch-mode-action="browse"]');
  const batchBtn = toolbar.querySelector('[data-batch-mode-action="batch"]');
  if (browseBtn) {
    browseBtn.classList.toggle('is-active', !isBatchSelectionMode);
    browseBtn.setAttribute('aria-pressed', String(!isBatchSelectionMode));
    browseBtn.textContent = isZh ? '浏览模式' : 'Browse';
  }
  if (batchBtn) {
    batchBtn.classList.toggle('is-active', isBatchSelectionMode);
    batchBtn.setAttribute('aria-pressed', String(isBatchSelectionMode));
    batchBtn.textContent = isZh ? '批量模式' : 'Batch';
  }

  // Update persistent quick view switcher pill in-place
  const qvCtrl = toolbar.querySelector('.quick-view-switcher');
  if (qvCtrl) {
    qvCtrl.setAttribute('data-view-idx', String(viewIdx));
    qvCtrl.querySelectorAll('.quick-view-btn').forEach(btn => {
      const active = btn.dataset.quickView === viewMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  // Update dynamic slot (breadcrumbs + contextual batch actions or hint)
  const slot = toolbar.querySelector('.mode-bar-dynamic-slot');
  if (slot) {
    const trail = getCurrentBreadcrumbTrail(targetContainerId);
    const breadcrumbHtml = trail.length > 0
      ? `<nav class="breadcrumb-trail" aria-label="${isZh ? '文件夹路径' : 'Folder path'}">${trail.map((crumb, idx) => {
          const isCurrent = idx === trail.length - 1;
          const sep = idx > 0 ? '<span class="breadcrumb-sep" aria-hidden="true">/</span>' : '';
          return `${sep}<button type="button" class="breadcrumb-item ${isCurrent ? 'is-current' : ''}" data-crumb-id="${escapeHtml(String(crumb.id || ''))}" data-crumb-root="${crumb.isRoot ? '1' : '0'}" ${isCurrent ? 'aria-current="page"' : ''}>${escapeHtml(crumb.title)}</button>`;
        }).join('')}</nav>`
      : '';

    if (isBatchSelectionMode) {
      slot.innerHTML = `
        ${breadcrumbHtml}
        <span class="batch-selection-count">${isZh ? `已选 ${selectedCount} 项` : `${selectedCount} selected`}</span>
        <span class="mode-bar-divider" aria-hidden="true"></span>
        <div class="batch-actions-group">
          <button type="button" class="batch-action-btn" data-batch-mode-action="toggle-all" ${currentRenderedOrder.length ? '' : 'disabled'}>
            ${allSelected ? (isZh ? '取消全选' : 'Clear all') : (isZh ? '全选' : 'Select all')}
          </button>
          <button type="button" class="batch-action-btn" data-batch-mode-action="rename" ${selectedCount ? '' : 'disabled'}>
            ${isZh ? '批量改名' : 'Batch rename'}
          </button>
          <button type="button" class="batch-action-btn" data-batch-mode-action="move" ${selectedCount ? '' : 'disabled'}>
            ${isZh ? '移动到…' : 'Move to…'}
          </button>
          <button type="button" class="batch-action-btn" data-batch-mode-action="open" ${selectedBookmarksCount ? '' : 'disabled'}>
            ${isZh ? '批量打开' : 'Open links'}
          </button>
          <button type="button" class="batch-action-btn is-danger" data-batch-mode-action="delete" ${selectedCount ? '' : 'disabled'}>
            ${isZh ? '删除已选' : 'Delete'}
          </button>
          <button type="button" class="batch-action-btn" data-batch-mode-action="exit">
            ${isZh ? '退出' : 'Exit'} <kbd class="batch-action-kbd">Esc</kbd>
          </button>
        </div>
      `;
    } else {
      slot.innerHTML = `
        ${breadcrumbHtml ? `<span class="mode-bar-divider" aria-hidden="true"></span>${breadcrumbHtml}` : ''}
        <span class="mode-bar-divider" aria-hidden="true"></span>
        <span class="mode-bar-hint">${isZh ? '⌘K 命令 · 右键编辑 · 长按多选' : '⌘K commands · Right-click edit · Hold to select'}</span>
      `;
    }
    bindBreadcrumbInteractions(slot, targetContainerId);
  }

  if (targetContainerId === 'cards-grid') {
    syncMobileBatchDock(selectedCount, selectedBookmarksCount);
  }
}

function getNormalizedVisualSelection() {
  const rawTargets = Array.from(selectedVisualItemKeys)
    .map(key => {
      const [type, id] = key.split(':');
      return getVisualTarget(type, id);
    })
    .filter(Boolean);
  const folderIds = new Set(rawTargets.filter(target => target.type === 'folder').map(target => target.id));
  const keptFolderIds = new Set(Array.from(folderIds).filter(folderId => {
    let current = getFolderById(folderId);
    while (current?.parentId) {
      if (folderIds.has(current.parentId)) return false;
      current = getFolderById(current.parentId);
    }
    return true;
  }));
  return rawTargets.filter(target => {
    if (target.type === 'folder') return keptFolderIds.has(target.id);
    let current = getFolderById(target.item.parentId);
    while (current) {
      if (keptFolderIds.has(current.id)) return false;
      current = getFolderById(current.parentId);
    }
    return true;
  });
}

function getFolderTreeImpact(folderId, visited = new Set()) {
  if (visited.has(folderId)) return { folders: 0, bookmarks: 0 };
  visited.add(folderId);
  const childImpact = (foldersCache[folderId] || []).reduce((total, child) => {
    const impact = getFolderTreeImpact(child.id, visited);
    return { folders: total.folders + impact.folders, bookmarks: total.bookmarks + impact.bookmarks };
  }, { folders: 1, bookmarks: (bookmarksCache[folderId] || []).length });
  return childImpact;
}

function getFolderById(folderId) {
  return allFolders.find(folder => folder.id === folderId) || null;
}

function getSiblingFolderParentId(folderId) {
  const folder = getFolderById(folderId);
  if (!folder) return null;
  return folder.parentId || (currentMode === 'visual' ? '1' : activeFolderId || '1');
}

function handleRenameFolder(folderId) {
  const folder = getFolderById(folderId);
  if (!folder) return;

  const isZh = currentLang.startsWith('zh');
  const promptMsg = isZh ? '请输入新的文件夹名称：' : 'Enter a new folder name:';
  const folderName = prompt(promptMsg, folder.title);
  const nextTitle = folderName?.trim();
  if (!nextTitle || nextTitle === folder.title) return;

  if (typeof chrome !== 'undefined' && chrome.bookmarks?.update) {
    chrome.bookmarks.update(folderId, { title: nextTitle }, () => {
      loadBookmarksTree();
    });
    return;
  }

  folder.title = nextTitle;
  Object.values(foldersCache).forEach(children => {
    children.forEach(child => {
      if (child.id === folderId) child.title = nextTitle;
    });
  });
  renderSidebar();
  refreshMainView();
}

function handleCreateSiblingFolder(folderId) {
  const parentId = getSiblingFolderParentId(folderId);
  if (parentId) handleCreateSubfolder(parentId);
}

// 删除文件夹
function handleDeleteFolder(folderId) {
  const folder = allFolders.find(f => f.id === folderId);
  if (!folder) return;

  const isZh = currentLang.startsWith('zh');
  const confirmMsg = isZh 
    ? `确定要删除文件夹 "${folder.title}" 及其包含的所有书签吗？` 
    : `Are you sure you want to delete the folder "${folder.title}" and all its bookmarks?`;

  if (confirm(confirmMsg)) {
    if (typeof chrome !== 'undefined' && chrome.bookmarks) {
      chrome.bookmarks.removeTree(folderId, () => {
        loadBookmarksTree();
      });
    } else {
      // Mock mode
      allFolders = allFolders.filter(f => f.id !== folderId);
      delete foldersCache[folderId];
      delete bookmarksCache[folderId];
      // remove from parent
      for (const parentId in foldersCache) {
        foldersCache[parentId] = foldersCache[parentId].filter(f => f.id !== folderId);
      }
      renderSidebar();
      refreshMainView();
    }
  }
}

function handleDeleteVisualFolder(folderId) {
  const target = getVisualTarget('folder', folderId);
  if (target) requestVisualDeletion([target]);
}

function handleDeleteBookmark(bookmarkId) {
  const target = getVisualTarget('bookmark', bookmarkId);
  if (target) requestVisualDeletion([target]);
}

function requestVisualDeletion(targets) {
  if (!targets.length) return;

  const impact = targets.reduce((total, target) => {
    if (target.type === 'bookmark') return { folders: total.folders, bookmarks: total.bookmarks + 1 };
    const folderImpact = getFolderTreeImpact(target.id);
    return {
      folders: total.folders + folderImpact.folders,
      bookmarks: total.bookmarks + folderImpact.bookmarks
    };
  }, { folders: 0, bookmarks: 0 });
  const itemCount = impact.folders + impact.bookmarks;
  const isZh = currentLang.startsWith('zh');
  const message = isZh
    ? `确定永久删除 ${impact.folders} 个文件夹和 ${impact.bookmarks} 个链接（共 ${itemCount} 项）吗？`
    : `Permanently delete ${impact.folders} folders and ${impact.bookmarks} links (${itemCount} items total)?`;
  if (!confirm(message)) return;

  bookmarkMutationInProgress = true;
  let remaining = targets.length;
  const complete = () => {
    remaining -= 1;
    if (remaining > 0) return;
    selectedVisualItemKeys.clear();
    bookmarkMutationInProgress = false;
    if (typeof chrome !== 'undefined' && chrome.bookmarks) loadBookmarksTree();
    else refreshVisualManagementSurface();
  };

  targets.forEach(target => {
    if (typeof chrome !== 'undefined' && chrome.bookmarks) {
      if (target.type === 'folder') chrome.bookmarks.removeTree(target.id, complete);
      else chrome.bookmarks.remove(target.id, complete);
      return;
    }
    if (target.type === 'folder') removeMockFolderTree(target.id);
    else removeMockBookmark(target.id);
    complete();
  });
}

function removeMockBookmark(bookmarkId) {
  Object.keys(bookmarksCache).forEach(parentId => {
    if (parentId !== 'all') {
      bookmarksCache[parentId] = bookmarksCache[parentId].filter(bookmark => bookmark.id !== bookmarkId);
    }
  });
  bookmarksCache.all = getAllFlatBookmarks();
}

function removeMockFolderTree(folderId) {
  const folderIds = new Set();
  const collect = id => {
    if (folderIds.has(id)) return;
    folderIds.add(id);
    (foldersCache[id] || []).forEach(child => collect(child.id));
  };
  collect(folderId);
  allFolders = allFolders.filter(folder => !folderIds.has(folder.id));
  Object.keys(foldersCache).forEach(parentId => {
    foldersCache[parentId] = (foldersCache[parentId] || []).filter(folder => !folderIds.has(folder.id));
    if (folderIds.has(parentId)) delete foldersCache[parentId];
  });
  Object.keys(bookmarksCache).forEach(parentId => {
    if (folderIds.has(parentId)) delete bookmarksCache[parentId];
  });
  bookmarksCache.all = getAllFlatBookmarks();
}

function handleDeleteSelectedVisualItems() {
  requestVisualDeletion(getNormalizedVisualSelection());
}

// 创建文件夹
function handleCreateSubfolder(parentFolderId) {
  const isZh = currentLang.startsWith('zh');
  const promptMsg = isZh ? '请输入新建文件夹的名称：' : 'Please enter new folder name:';
  const defaultName = isZh ? '新建文件夹' : 'New Folder';
  
  const folderName = prompt(promptMsg, defaultName);
  if (folderName && folderName.trim()) {
    const finalTitle = folderName.trim();
    if (typeof chrome !== 'undefined' && chrome.bookmarks) {
      chrome.bookmarks.create({
        parentId: parentFolderId,
        title: finalTitle
      }, () => {
        loadBookmarksTree();
      });
    } else {
      // Mock mode
      const newId = `custom-${Date.now()}`;
      allFolders.push({
        id: newId,
        title: finalTitle,
        parentId: parentFolderId
      });
      if (!foldersCache[parentFolderId]) {
        foldersCache[parentFolderId] = [];
      }
      foldersCache[parentFolderId].push({ id: newId, title: finalTitle });
      foldersCache[newId] = [];
      bookmarksCache[newId] = [];
      renderSidebar();
      const modalOverlay = document.getElementById('folder-modal-overlay');
      if (modalOverlay && modalOverlay.classList.contains('active') && modalActiveFolderId) {
        loadModalFolderContent(modalActiveFolderId);
      } else {
        refreshMainView();
      }
    }
  }
}

// 移动书签核心逻辑
function moveBookmark(bookmarkId, targetFolderId) {
  if (typeof chrome !== 'undefined' && chrome.bookmarks) {
    chrome.bookmarks.move(bookmarkId, { parentId: targetFolderId }, () => {
      loadBookmarksTree();
    });
  } else {
    if (moveMockBookmark(bookmarkId, targetFolderId)) {
      renderSidebar();
      refreshVisualManagementSurface();
      showToast(currentLang.startsWith('zh') ? '已移动书签' : 'Moved bookmark');
    }
    /* legacy mock block removed */
    return;
    let foundBookmark = null;
    
    for (const folderId in bookmarksCache) {
      if (folderId === 'all') continue;
      const index = bookmarksCache[folderId].findIndex(b => b.id === bookmarkId);
      if (index !== -1) {
        foundBookmark = bookmarksCache[folderId][index];
        bookmarksCache[folderId].splice(index, 1);
        break;
      }
    }

    if (foundBookmark) {
      if (!bookmarksCache[targetFolderId]) {
        bookmarksCache[targetFolderId] = [];
      }
      bookmarksCache[targetFolderId].push(foundBookmark);

      const allBookmarks = getAllFlatBookmarks();
      bookmarksCache['all'] = allBookmarks;

      renderSidebar();
      refreshMainView();
      
      const modalOverlay = document.getElementById('folder-modal-overlay');
      if (modalOverlay && modalOverlay.classList.contains('active') && modalActiveFolderId) {
        loadModalFolderContent(modalActiveFolderId);
      }
    }
  }
}

// ================= 主题控制 (性能优化：瞬间秒切消除卡顿) =================
function setTheme(newTheme, originEvent = null) {
  const applyThemeCore = () => {
    theme = newTheme;
    if (autoThemeRefreshTimer) {
      clearTimeout(autoThemeRefreshTimer);
      autoThemeRefreshTimer = null;
    }

    // 临时挂载禁用 transition 类，消除百余张卡片背景/阴影渐变卡顿
    document.body.classList.add('disable-transitions');

    let appliedTheme = newTheme;
    if (newTheme === 'auto') {
      const now = new Date();
      const hour = now.getHours();
      appliedTheme = (hour >= 6 && hour < 18) ? 'light' : 'dark';
      const nextBoundary = new Date(now);
      if (hour < 6) nextBoundary.setHours(6, 0, 0, 0);
      else if (hour < 18) nextBoundary.setHours(18, 0, 0, 0);
      else {
        nextBoundary.setDate(nextBoundary.getDate() + 1);
        nextBoundary.setHours(6, 0, 0, 0);
      }
      autoThemeRefreshTimer = setTimeout(() => setTheme('auto'), Math.max(1000, nextBoundary - now));
    }

    document.body.setAttribute('data-theme', appliedTheme);
    localStorage.setItem('theme', newTheme);
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ theme: newTheme });
    }

    // Invariant: immediately re-sync control-drawer theme button active states
    document.querySelectorAll('#drawer-theme-grid .theme-dot-btn').forEach(themeBtn => {
      themeBtn.classList.toggle('active', themeBtn.dataset.theme === newTheme);
    });

    document.body.offsetHeight;
    requestAnimationFrame(() => {
      document.body.classList.remove('disable-transitions');
    });

    const container = document.getElementById('theme-dropdown-container');
    if (container) container.classList.remove('active');
    const btn = document.getElementById('theme-toggle-btn');
    if (btn) btn.classList.remove('active');

    renderThemeSelector();
  };

  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canVt = typeof document.startViewTransition === 'function' && !reduced;
  if (!canVt) {
    applyThemeCore();
    return;
  }

  let x = lastPointerCoords.x;
  let y = lastPointerCoords.y;
  if (originEvent && typeof originEvent.clientX === 'number' && (originEvent.clientX || originEvent.clientY)) {
    x = originEvent.clientX;
    y = originEvent.clientY;
  } else if (originEvent?.currentTarget?.getBoundingClientRect) {
    const r = originEvent.currentTarget.getBoundingClientRect();
    x = r.left + r.width / 2;
    y = r.top + r.height / 2;
  }
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const root = document.documentElement;
  root.dataset.vtKind = 'theme';
  root.style.setProperty('--vt-x', `${x}px`);
  root.style.setProperty('--vt-y', `${y}px`);
  root.style.setProperty('--vt-r', `${Math.ceil(radius)}px`);

  try {
    const vt = document.startViewTransition(() => applyThemeCore());
    vt.finished.finally(() => {
      if (root.dataset.vtKind === 'theme') delete root.dataset.vtKind;
    });
  } catch (_) {
    if (root.dataset.vtKind === 'theme') delete root.dataset.vtKind;
    applyThemeCore();
  }
}

// ================= 语言和主题下拉菜单控制 =================
function renderLanguageSelector() {
  const menu = document.getElementById('lang-dropdown-menu');
  if (!menu) return;

  menu.innerHTML = '';
  LANGUAGES_LIST.forEach(lang => {
    const item = document.createElement('div');
    item.className = 'dropdown-item';
    if (lang.id === currentLang) item.classList.add('active');
    item.textContent = lang.name;
    item.addEventListener('click', () => {
      selectLanguage(lang.id);
    });
    menu.appendChild(item);
  });
}

function selectLanguage(langId) {
  currentLang = langId;
  localStorage.setItem('language', langId);
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.set({ language: langId });
  }

  // 收起下拉
  const container = document.getElementById('lang-dropdown-container');
  if (container) container.classList.remove('active');
  const btn = document.getElementById('lang-toggle-btn');
  if (btn) btn.classList.remove('active');

  applyTranslations();
  renderLanguageSelector();
  renderThemeSelector(); // 重新渲染主题列表以更新语言翻译
  refreshMainView();
  renderSearchEngineSelector();
}

function renderThemeSelector() {
  const menu = document.getElementById('theme-dropdown-menu');
  if (!menu) return;

  menu.innerHTML = '';
  THEMES_LIST.forEach(t => {
    const item = document.createElement('div');
    item.className = 'dropdown-item';
    if (t.id === theme) item.classList.add('active');
    
    // 主题原点指示色
    const dot = document.createElement('span');
    dot.className = 'theme-dot';
    dot.style.background = t.color;
    
    const textSpan = document.createElement('span');
    const langPack = i18n[currentLang] || i18n.en;
    textSpan.textContent = langPack['theme_' + t.id] || t.name;

    item.appendChild(dot);
    item.appendChild(textSpan);
    
    item.addEventListener('click', () => {
      setTheme(t.id);
    });
    menu.appendChild(item);
  });
}

// ================= 壁纸与幻灯片核心业务逻辑 (应用到独立底层图层) =================
function setWallpaperManagerDirty(isDirty) {
  const saveBtn = document.getElementById('wp-manager-save-btn');
  if (!saveBtn) return;
  saveBtn.disabled = !isDirty;
  saveBtn.classList.toggle('is-dirty', isDirty);
}

function syncWallpaperManagerPlaybackControls() {
  const slideshowToggle = document.getElementById('wp-manager-slideshow-toggle');
  const modeSelect = document.getElementById('wp-manager-slideshow-mode');
  const intervalSelect = document.getElementById('wp-manager-slideshow-interval');
  const isEnabled = slideshowToggle ? slideshowToggle.checked : slideshowEnabled;
  if (modeSelect) modeSelect.disabled = !isEnabled;
  if (intervalSelect) intervalSelect.disabled = !isEnabled;
}

function syncWallpaperManagerControls() {
  const enableToggle = document.getElementById('wp-manager-enable-toggle');
  const fitSelect = document.getElementById('wp-manager-fit-select');
  const opacitySlider = document.getElementById('wp-manager-opacity-slider');
  const opacityValue = document.getElementById('wp-manager-opacity-value');
  const slideshowToggle = document.getElementById('wp-manager-slideshow-toggle');
  const modeSelect = document.getElementById('wp-manager-slideshow-mode');
  const intervalSelect = document.getElementById('wp-manager-slideshow-interval');

  if (enableToggle) enableToggle.checked = wallpaperEnabled;
  if (fitSelect) fitSelect.value = wallpaperFit;
  if (opacitySlider) opacitySlider.value = wallpaperOpacity;
  if (opacityValue) opacityValue.textContent = `${wallpaperOpacity}%`;
  if (slideshowToggle) slideshowToggle.checked = slideshowEnabled;
  if (modeSelect) modeSelect.value = slideshowMode;
  if (intervalSelect) intervalSelect.value = String(slideshowIntervalSeconds);

  syncWallpaperManagerPlaybackControls();
  setWallpaperManagerDirty(false);
}

function showWallpaperManagerSaveStatus(message) {
  const status = document.getElementById('wp-manager-save-status');
  if (!status) return;
  if (wallpaperManagerSaveTimer) clearTimeout(wallpaperManagerSaveTimer);
  status.textContent = message;
  status.classList.add('is-visible');
  wallpaperManagerSaveTimer = setTimeout(() => {
    status.classList.remove('is-visible');
  }, 2200);
}

function saveWallpaperManagerSettings() {
  const enableToggle = document.getElementById('wp-manager-enable-toggle');
  const fitSelect = document.getElementById('wp-manager-fit-select');
  const opacitySlider = document.getElementById('wp-manager-opacity-slider');
  const slideshowToggle = document.getElementById('wp-manager-slideshow-toggle');
  const modeSelect = document.getElementById('wp-manager-slideshow-mode');
  const intervalSelect = document.getElementById('wp-manager-slideshow-interval');

  wallpaperEnabled = Boolean(enableToggle?.checked);
  wallpaperFit = ['cover', 'contain', 'repeat'].includes(fitSelect?.value) ? fitSelect.value : 'cover';
  const selectedOpacity = Number(opacitySlider?.value);
  wallpaperOpacity = Number.isFinite(selectedOpacity) ? Math.max(0, Math.min(100, selectedOpacity)) : 70;
  slideshowEnabled = Boolean(slideshowToggle?.checked);
  slideshowMode = WALLPAPER_PLAYBACK_MODES.includes(modeSelect?.value) ? modeSelect.value : 'sequential';
  const selectedInterval = Number(intervalSelect?.value);
  slideshowIntervalSeconds = WALLPAPER_INTERVAL_OPTIONS.includes(selectedInterval) ? selectedInterval : 12;

  applyBackgroundSettings();
  /* removed duplicate dialog init */
  syncDrawerControls();
  setWallpaperManagerDirty(false);
  showWallpaperManagerSaveStatus(currentLang.startsWith('zh') ? '设置已保存' : 'Settings saved');
}

function applyBackgroundSettings() {
  // 1. 保存壁纸设置
  setStorageItem('wallpaperEnabled', wallpaperEnabled);
  setStorageItem('slideshowEnabled', slideshowEnabled);
  setStorageItem('wallpaperFit', wallpaperFit);
  setStorageItem('wallpaperOpacity', wallpaperOpacity);
  setStorageItem('currentBgIndex', currentBgIndex);
  setStorageItem('customBgList', JSON.stringify(customBgList));
  setStorageItem('slideshowMode', slideshowMode);
  setStorageItem('slideshowIntervalSeconds', slideshowIntervalSeconds);

  // 2. 状态映射到 body，便于切换磨砂模糊等效果
  const hasWallpaperState = wallpaperEnabled && customBgList.length > 0;
  document.body.classList.toggle('has-wallpaper', hasWallpaperState);

  // 3. 应用背景与适应样式到独立的 wallpaper-overlay 节点上
  const wpOverlay = document.getElementById('wallpaper-overlay');
  const wpMask = document.getElementById('wallpaper-mask');
  if (wpOverlay) {
    if (hasWallpaperState) {
      if (currentBgIndex >= customBgList.length) {
        currentBgIndex = 0;
      }
      const currentBg = customBgList[currentBgIndex];
      wpOverlay.style.backgroundImage = `url(${currentBg})`;
      wpOverlay.style.opacity = 1; // 独立背景层始终保持 100% 不透明度
      
      // 平铺模式映射
      if (wallpaperFit === 'cover') {
        wpOverlay.style.backgroundSize = 'cover';
        wpOverlay.style.backgroundRepeat = 'no-repeat';
      } else if (wallpaperFit === 'contain') {
        wpOverlay.style.backgroundSize = 'contain';
        wpOverlay.style.backgroundRepeat = 'no-repeat';
      } else if (wallpaperFit === 'repeat') {
        wpOverlay.style.backgroundSize = 'auto';
        wpOverlay.style.backgroundRepeat = 'repeat';
      }
    } else {
      wpOverlay.style.backgroundImage = 'none';
      wpOverlay.style.opacity = 0;
    }
  }
  updateWallpaperManagerPreview();
  applyAdaptiveWallpaperAccent(hasWallpaperState ? customBgList[currentBgIndex] : null);

  // 独立控制遮罩层的透明度，彻底避免触发全局布局计算，保障性能
  if (wpMask) {
    if (hasWallpaperState) {
      const maskOpacity = 0.90 - (wallpaperOpacity / 100) * 0.90;
      wpMask.style.opacity = maskOpacity;
    } else {
      wpMask.style.opacity = 0;
    }
  }

  // 4. 重载自动幻灯定时器
  clearInterval(slideshowInterval);
  if (hasWallpaperState && slideshowEnabled && customBgList.length > 1) {
    slideshowInterval = setInterval(nextSlide, slideshowIntervalSeconds * 1000);
  }

  // 5. 更新缩略图网络
  renderThumbnails();
}

// ================= 搜索引擎动态渲染与更新 =================
function renderSearchEngineSelector() {
  const dropdown = document.getElementById('engine-dropdown');
  const currentIconEl = document.getElementById('engine-current-icon');
  const googleDropdown = document.getElementById('google-engine-dropdown');
  const googleCurrentIconEl = document.getElementById('google-engine-current-icon');
  
  if (!dropdown || !currentIconEl) return;

  dropdown.innerHTML = '';
  if (googleDropdown) googleDropdown.innerHTML = '';

  // 默认网页搜索引擎列表
  const defaultEngines = [
    { id: 'browser', name: currentLang.startsWith('zh') ? '默认浏览器' : 'Default Browser', iconSvg: SVGS.world },
    { id: 'google', name: 'Google', iconSvg: SVGS.search },
    { id: 'bing', name: 'Bing', iconSvg: SVGS.search }
  ];

  // 合并默认和自定义搜索引擎
  const allEngines = [...defaultEngines, ...customEngines];

  // 校验当前选中的引擎是否有效，失效则回退 browser (默认浏览器)
  const activeEngineExists = allEngines.some(e => e.id === currentSearchEngine);
  if (!activeEngineExists) {
    currentSearchEngine = 'browser';
    localStorage.setItem('searchEngine', 'browser');
  }

  // 渲染所有引擎选项
  allEngines.forEach(engine => {
    const iconHtml = engine.iconSvg || `<span>${engine.icon || '🔍'}</span>`;
    
    // 1. 经典下拉菜单选项
    const opt = document.createElement('div');
    opt.className = 'engine-option';
    if (engine.id === currentSearchEngine) {
      opt.classList.add('active');
      currentIconEl.innerHTML = iconHtml; // 更新当前选中的图标
    }
    opt.dataset.engine = engine.id;
    if (engine.id.startsWith('custom-')) {
      opt.innerHTML = `
        <div class="engine-info-wrap">
          <span class="engine-icon-wrapper">${iconHtml}</span> <span>${escapeHtml(engine.name)}</span>
        </div>
        <span class="engine-delete-btn" title="${currentLang.startsWith('zh') ? '删除此引擎' : 'Delete Engine'}">&times;</span>
      `;
      opt.querySelector('.engine-delete-btn').addEventListener('click', (e) => {
        e.stopPropagation();
        deleteCustomSearchEngine(engine.id);
      });
    } else {
      opt.innerHTML = `<span class="engine-icon-wrapper">${iconHtml}</span> <span>${engine.name}</span>`;
    }
    opt.addEventListener('click', (e) => {
      e.stopPropagation();
      selectSearchEngine(engine.id);
    });
    dropdown.appendChild(opt);

    // 2. Google 下拉菜单选项
    if (googleDropdown && googleCurrentIconEl) {
      const gOpt = document.createElement('div');
      gOpt.className = 'engine-option';
      if (engine.id === currentSearchEngine) {
        gOpt.classList.add('active');
        googleCurrentIconEl.innerHTML = iconHtml;
      }
      gOpt.dataset.engine = engine.id;
      if (engine.id.startsWith('custom-')) {
        gOpt.innerHTML = `
          <div class="engine-info-wrap">
            <span class="engine-icon-wrapper">${iconHtml}</span> <span>${escapeHtml(engine.name)}</span>
          </div>
          <span class="engine-delete-btn" title="${currentLang.startsWith('zh') ? '删除此引擎' : 'Delete Engine'}">&times;</span>
        `;
        gOpt.querySelector('.engine-delete-btn').addEventListener('click', (e) => {
          e.stopPropagation();
          deleteCustomSearchEngine(engine.id);
        });
      } else {
        gOpt.innerHTML = `<span class="engine-icon-wrapper">${iconHtml}</span> <span>${escapeHtml(engine.name)}</span>`;
      }
      gOpt.addEventListener('click', (e) => {
        e.stopPropagation();
        selectSearchEngine(engine.id);
      });
      googleDropdown.appendChild(gOpt);
    }
  });

  // 追加“自定义新增按钮”
  const addBtn = document.createElement('div');
  addBtn.className = 'engine-option custom-add-btn';
  addBtn.innerHTML = `<span class="engine-icon-wrapper">${SVGS.add}</span> <span>${currentLang.startsWith('zh') ? '自定义追加' : 'Add Custom'}</span>`;
  addBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    promptAddCustomEngine();
  });
  dropdown.appendChild(addBtn);

  if (googleDropdown) {
    const gAddBtn = document.createElement('div');
    gAddBtn.className = 'engine-option custom-add-btn';
    gAddBtn.innerHTML = `<span class="engine-icon-wrapper">${SVGS.add}</span> <span>${currentLang.startsWith('zh') ? '自定义追加' : 'Add Custom'}</span>`;
    gAddBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      promptAddCustomEngine();
    });
    googleDropdown.appendChild(gAddBtn);
  }

  // 动态更新搜索输入框 Placeholder
  const searchInput = document.getElementById('search-input');
  const googleSearchInput = document.getElementById('google-search-input');
  const activeEngine = allEngines.find(e => e.id === currentSearchEngine);
  const name = activeEngine ? activeEngine.name : 'Web';
  const placeholderText = currentLang.startsWith('zh') ? `在 ${name} 或书签中搜索...` : `Search in ${name} or bookmarks...`;
  
  if (searchInput) searchInput.placeholder = placeholderText;
  if (googleSearchInput) googleSearchInput.placeholder = placeholderText;
}

function selectSearchEngine(engineId) {
  currentSearchEngine = engineId;
  localStorage.setItem('searchEngine', engineId);
  
  // 收起下拉菜单
  const selector = document.getElementById('search-engine-selector');
  if (selector) selector.classList.remove('active');
  const googleSelector = document.getElementById('google-search-engine-selector');
  if (googleSelector) googleSelector.classList.remove('active');

  renderSearchEngineSelector();

  // 聚焦当前显示的输入框
  const searchInput = document.getElementById('search-input');
  if (searchInput && window.getComputedStyle(searchInput).display !== 'none') {
    searchInput.focus();
  }
  const googleSearchInput = document.getElementById('google-search-input');
  if (googleSearchInput && window.getComputedStyle(googleSearchInput).display !== 'none') {
    googleSearchInput.focus();
  }
}

// 自定义搜索引擎添加弹窗 (带智能自动纠错与详尽实例引导)
function promptAddCustomEngine() {
  const name = prompt(
    currentLang.startsWith('zh') 
      ? '请输入搜索引擎名称 (例如: B站, 淘宝, GitHub):' 
      : 'Enter search engine name (e.g. Bilibili, Taobao, GitHub):'
  );
  if (!name) return;

  // 详尽的范例引导提示
  const examplePrompt = currentLang.startsWith('zh')
    ? '请输入搜索 URL（使用 %s 代替你的搜索词）\n\n常用网站范例：\n- 百度：https://www.baidu.com/s?wd=%s\n- 淘宝：https://s.taobao.com/search?q=%s\n- B站：https://search.bilibili.com/all?keyword=%s\n- 知乎：https://www.zhihu.com/search?q=%s'
    : 'Enter search URL (use %s for query)\n\nExamples:\n- Google: https://www.google.com/search?q=%s\n- GitHub: https://github.com/search?q=%s\n- YouTube: https://www.youtube.com/results?search_query=%s';

  const url = prompt(examplePrompt);
  if (!url) return;

  let finalUrl = url.trim();
  
  // 【超级友好优化】：如果用户只输入了域名或主页，自动根据常见大厂域名补全其搜索查询字段
  if (!finalUrl.includes('%s')) {
    const lowerUrl = finalUrl.toLowerCase();
    if (lowerUrl.includes('baidu.com')) {
      finalUrl = 'https://www.baidu.com/s?wd=%s';
    } else if (lowerUrl.includes('google.com')) {
      finalUrl = 'https://www.google.com/search?q=%s';
    } else if (lowerUrl.includes('bing.com')) {
      finalUrl = 'https://www.bing.com/search?q=%s';
    } else if (lowerUrl.includes('github.com')) {
      finalUrl = 'https://github.com/search?q=%s';
    } else if (lowerUrl.includes('bilibili.com')) {
      finalUrl = 'https://search.bilibili.com/all?keyword=%s';
    } else if (lowerUrl.includes('taobao.com')) {
      finalUrl = 'https://s.taobao.com/search?q=%s';
    } else if (lowerUrl.includes('zhihu.com')) {
      finalUrl = 'https://www.zhihu.com/search?type=content&q=%s';
    } else if (lowerUrl.includes('youtube.com')) {
      finalUrl = 'https://www.youtube.com/results?search_query=%s';
    }
  }

  // 再次校验，如果仍然缺失占位符，弹出友好警告格式
  if (!finalUrl.includes('%s')) {
    const errorMsg = currentLang.startsWith('zh')
      ? '添加失败！输入的 URL 必须包含 %s 占位符，以便我们能将你的搜索词填入链接中。\n\n正确范例：https://www.baidu.com/s?wd=%s'
      : 'Failed! URL must contain %s placeholder to insert your search query.\n\nCorrect Example: https://www.google.com/search?q=%s';
    alert(errorMsg);
    return;
  }

  const newEngine = {
    id: `custom-${Date.now()}`,
    name: name.trim(),
    url: finalUrl,
    icon: '🌐'
  };

  customEngines.push(newEngine);
  localStorage.setItem('customSearchEngines', JSON.stringify(customEngines));

  selectSearchEngine(newEngine.id);
}

// 删除自定义搜索引擎
function deleteCustomSearchEngine(engineId) {
  customEngines = customEngines.filter(e => e.id !== engineId);
  localStorage.setItem('customSearchEngines', JSON.stringify(customEngines));

  // 如果被删的恰好是当前选中的引擎，则回退为默认浏览器搜索引擎
  if (currentSearchEngine === engineId) {
    selectSearchEngine('browser');
  } else {
    renderSearchEngineSelector();
  }
}

// 执行网页搜索
function triggerWebSearch(query) {
  if (currentSearchEngine === 'browser') {
    if (typeof chrome !== 'undefined' && chrome.search && chrome.search.query) {
      chrome.search.query({ text: query, disposition: 'NEW_TAB' });
    } else {
      window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank');
    }
  } else if (currentSearchEngine === 'google') {
    window.open(`https://www.google.com/search?q=${encodeURIComponent(query)}`, '_blank');
  } else if (currentSearchEngine === 'bing') {
    window.open(`https://www.bing.com/search?q=${encodeURIComponent(query)}`, '_blank');
  } else {
    // 自定义搜索引擎
    const engine = customEngines.find(e => e.id === currentSearchEngine);
    if (engine && engine.url) {
      const searchUrl = engine.url.replace('%s', encodeURIComponent(query));
      window.open(searchUrl, '_blank');
    }
  }
}

// 幻灯下一张
function nextSlide() {
  if (customBgList.length <= 1) return;
  if (slideshowMode === 'random') {
    const candidates = customBgList.map((_, index) => index).filter(index => index !== currentBgIndex);
    currentBgIndex = candidates[Math.floor(Math.random() * candidates.length)];
  } else {
    currentBgIndex = (currentBgIndex + 1) % customBgList.length;
  }
  setStorageItem('currentBgIndex', currentBgIndex);
  
  const currentBg = customBgList[currentBgIndex];
  const wpOverlay = document.getElementById('wallpaper-overlay');
  if (wpOverlay) {
    wpOverlay.style.backgroundImage = `url(${currentBg})`;
  }

  // 刷新高亮缩略图状态
  const thumbs = document.querySelectorAll('.thumb-wrapper');
  thumbs.forEach((t, index) => {
    if (index === currentBgIndex) {
      t.classList.add('active');
    } else {
      t.classList.remove('active');
    }
  });
}

// 处理上传
function handleBgUploads(files) {
  const pendingFiles = Array.from(files);
  let processedCount = 0;

  pendingFiles.forEach(file => {
    if (customBgList.length >= 15) {
      alert(currentLang.startsWith('zh') ? "最多仅支持添加 15 张幻灯片背景哦！" : "Maximum 15 wallpapers supported!");
      return;
    }

    const reader = new FileReader();
    reader.onload = function(event) {
      const img = new Image();
      img.onload = function() {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const maxDim = 1920;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        try {
          const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.75);
          customBgList.push(compressedDataUrl);
          
          processedCount++;
          if (processedCount === pendingFiles.length || customBgList.length >= 15) {
            currentBgIndex = customBgList.length - 1; 
            wallpaperEnabled = true;
            applyBackgroundSettings();
            /* removed duplicate dialog init */
  syncDrawerControls();
          }
        } catch (err) {
          console.error("Canvas compression error", err);
        }
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// 删除壁纸
function deleteWallpaper(index, e) {
  if (e) e.stopPropagation();
  
  customBgList.splice(index, 1);
  if (currentBgIndex >= customBgList.length) {
    currentBgIndex = 0;
  }
  applyBackgroundSettings();
}

// 渲染壁纸管理卡片
function renderThumbnails() {
  const grid = document.getElementById('wp-manager-grid');
  if (!grid) return;

  grid.innerHTML = '';
  customBgList.forEach((bg, index) => {
    const card = document.createElement('div');
    card.className = 'wp-card';
    if (index === currentBgIndex) card.classList.add('active');
    
    card.innerHTML = `
      <div class="wp-card-preview" title="${currentLang.startsWith('zh') ? '设为背景' : 'Set as Background'}">
        <img src="${bg}" class="wp-card-img">
        <span class="wp-card-active-badge">${currentLang.startsWith('zh') ? '使用中' : 'Active'}</span>
        <button class="thumb-preview" style="left: auto; right: 8px; top: 8px;" title="${currentLang.startsWith('zh') ? '预览大图' : 'Preview Image'}">🔍</button>
      </div>
      <div class="wp-card-actions">
        <button class="wp-card-btn wp-card-delete-btn">${currentLang.startsWith('zh') ? '删除' : 'Delete'}</button>
      </div>
    `;

    // Click on preview to select
    card.querySelector('.wp-card-preview').addEventListener('click', (e) => {
      if (e.target.closest('.thumb-preview')) return;
      currentBgIndex = index;
      applyBackgroundSettings();
      renderThumbnails(); // Re-render to update active states
    });

    // Click on zoom button to view lightbox
    card.querySelector('.thumb-preview').addEventListener('click', (e) => {
      e.stopPropagation();
      showImageLightbox(bg);
    });

    // Click on delete button to delete
    card.querySelector('.wp-card-delete-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      deleteWallpaper(index, e);
    });

    grid.appendChild(card);
  });
}

// 实时更新壁纸预览，不直接修改持久化的全局变量 wallpaperOpacity，从而支持“取消/关闭”弹窗时无缝回滚
function applyWallpaperPreview() {
  const enableToggle = document.getElementById('wp-manager-enable-toggle');
  const fitSelect = document.getElementById('wp-manager-fit-select');
  const opacitySlider = document.getElementById('wp-manager-opacity-slider');
  
  const isPreviewEnabled = enableToggle ? enableToggle.checked : wallpaperEnabled;
  const previewOpacity = opacitySlider ? Number(opacitySlider.value) : wallpaperOpacity;
  const previewFit = fitSelect ? fitSelect.value : wallpaperFit;
  
  const hasWallpaperState = isPreviewEnabled && customBgList.length > 0;
  
  const wpOverlay = document.getElementById('wallpaper-overlay');
  const wpMask = document.getElementById('wallpaper-mask');
  
  if (wpOverlay) {
    if (hasWallpaperState) {
      let bgIndex = currentBgIndex;
      if (bgIndex >= customBgList.length) {
        bgIndex = 0;
      }
      const currentBg = customBgList[bgIndex];
      wpOverlay.style.backgroundImage = `url(${currentBg})`;
      wpOverlay.style.opacity = 1;
      
      if (previewFit === 'cover') {
        wpOverlay.style.backgroundSize = 'cover';
        wpOverlay.style.backgroundRepeat = 'no-repeat';
      } else if (previewFit === 'contain') {
        wpOverlay.style.backgroundSize = 'contain';
        wpOverlay.style.backgroundRepeat = 'no-repeat';
      } else if (previewFit === 'repeat') {
        wpOverlay.style.backgroundSize = 'auto';
        wpOverlay.style.backgroundRepeat = 'repeat';
      }
    } else {
      wpOverlay.style.backgroundImage = 'none';
      wpOverlay.style.opacity = 0;
    }
  }
  
  if (wpMask) {
    if (hasWallpaperState) {
      wpMask.style.opacity = 0.90 - (previewOpacity / 100) * 0.90;
    } else {
      wpMask.style.opacity = 0;
    }
  }
}

// 弹出大图预览小窗口
function showImageLightbox(imgSrc) {
  let overlay = document.getElementById('lightbox-overlay');
  if (overlay) overlay.remove();

  overlay = document.createElement('div');
  overlay.id = 'lightbox-overlay';
  overlay.style.position = 'fixed';
  overlay.style.top = '0';
  overlay.style.left = '0';
  overlay.style.width = '100vw';
  overlay.style.height = '100vh';
  overlay.style.background = 'rgba(0, 0, 0, 0.85)';
  overlay.style.display = 'flex';
  overlay.style.alignItems = 'center';
  overlay.style.justifyContent = 'center';
  overlay.style.zIndex = '3000';
  overlay.style.opacity = '0';
  overlay.style.transition = 'opacity 0.25s ease';
  
  const container = document.createElement('div');
  container.style.position = 'relative';
  container.style.maxWidth = '90vw';
  container.style.maxHeight = '90vh';
  container.style.display = 'flex';
  container.style.alignItems = 'center';
  container.style.justifyContent = 'center';
  container.style.transform = 'scale(0.9)';
  container.style.transition = 'transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)';
  
  const img = document.createElement('img');
  img.src = imgSrc;
  img.style.maxWidth = '100%';
  img.style.maxHeight = '90vh';
  img.style.borderRadius = '8px';
  img.style.boxShadow = '0 10px 30px rgba(0, 0, 0, 0.5)';
  img.style.objectFit = 'contain';

  const closeBtn = document.createElement('button');
  closeBtn.innerHTML = '&times;';
  closeBtn.style.position = 'absolute';
  closeBtn.style.top = '-20px';
  closeBtn.style.right = '-20px';
  closeBtn.style.width = '36px';
  closeBtn.style.height = '36px';
  closeBtn.style.background = 'rgba(255, 255, 255, 0.9)';
  closeBtn.style.color = '#333333';
  closeBtn.style.border = 'none';
  closeBtn.style.borderRadius = '50%';
  closeBtn.style.fontSize = '24px';
  closeBtn.style.fontWeight = 'bold';
  closeBtn.style.cursor = 'pointer';
  closeBtn.style.display = 'flex';
  closeBtn.style.alignItems = 'center';
  closeBtn.style.justifyContent = 'center';
  closeBtn.style.boxShadow = '0 4px 10px rgba(0, 0, 0, 0.3)';
  closeBtn.style.transition = 'background 0.2s, transform 0.2s';
  closeBtn.style.zIndex = '3100';

  closeBtn.addEventListener('mouseenter', () => {
    closeBtn.style.background = '#ffffff';
    closeBtn.style.transform = 'scale(1.1)';
  });
  closeBtn.addEventListener('mouseleave', () => {
    closeBtn.style.background = 'rgba(255, 255, 255, 0.9)';
    closeBtn.style.transform = 'scale(1)';
  });

  const closeLightbox = () => {
    overlay.style.opacity = '0';
    container.style.transform = 'scale(0.9)';
    setTimeout(() => {
      overlay.remove();
    }, 250);
  };

  closeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
  });

  overlay.addEventListener('click', () => {
    closeLightbox();
  });

  container.appendChild(img);
  container.appendChild(closeBtn);
  overlay.appendChild(container);
  document.body.appendChild(overlay);

  requestAnimationFrame(() => {
    overlay.style.opacity = '1';
    container.style.transform = 'scale(1)';
  });
}

// ================= 视图模式控制 =================
function setViewMode(mode) {
  if (!['card', 'list', 'icon'].includes(mode)) mode = 'card';
  viewMode = mode;
  localStorage.setItem('viewMode', mode);

  // 1. 立即同步所有视图按钮与模式栏内的 FLIP 滑块
  document.querySelectorAll('.view-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === mode);
  });
  document.querySelectorAll('#drawer-view-switcher .drawer-opt-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === mode);
  });
  const viewIdx = mode === 'list' ? 1 : (mode === 'icon' ? 2 : 0);
  document.querySelectorAll('.quick-view-switcher').forEach(sw => {
    sw.setAttribute('data-view-idx', String(viewIdx));
    sw.querySelectorAll('.quick-view-btn').forEach(btn => {
      const active = btn.dataset.quickView === mode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  });

  const grid = document.getElementById('cards-grid');
  const modalGrid = document.getElementById('modal-cards-grid');

  // 2. Auto-FLIP 物理形变过渡（无 120ms 空白闪烁）
  if (grid) {
    runFlipLayout(grid, () => {
      grid.classList.remove('view-mode-card', 'view-mode-list', 'view-mode-icon', 'view-switching');
      grid.classList.add(`view-mode-${mode}`);
    });
  }
  if (modalGrid) {
    runFlipLayout(modalGrid, () => {
      modalGrid.classList.remove('view-mode-card', 'view-mode-list', 'view-mode-icon', 'view-switching');
      modalGrid.classList.add(`view-mode-${mode}`);
    });
  }
}

// ================= 弹窗管理 =================
function openFolderModal(folderId, folderTitle) {
  clearBatchSelectionForNavigation();
  modalRootFolderId = folderId;
  modalActiveFolderId = folderId;

  const modalTitle = document.getElementById('modal-folder-title');
  if (modalTitle) modalTitle.textContent = folderTitle;

  const modalBack = document.getElementById('modal-back-btn');
  if (modalBack) modalBack.style.display = 'none';

  loadModalFolderContent(folderId);

  const overlay = document.getElementById('folder-modal-overlay');
  if (overlay) overlay.classList.add('active');
}

function navigateInsideModal(folderId, folderTitle, preserveDrag = false) {
  if (!preserveDrag) clearBatchSelectionForNavigation();
  modalActiveFolderId = folderId;

  const modalTitle = document.getElementById('modal-folder-title');
  if (modalTitle) modalTitle.textContent = folderTitle;

  const modalBack = document.getElementById('modal-back-btn');
  if (modalBack) modalBack.style.display = 'none';

  loadModalFolderContent(folderId);
}

function loadModalFolderContent(folderId) {
  const modalGrid = document.getElementById('modal-cards-grid');
  if (modalGrid) {
    modalGrid.className = 'cards-grid';
    modalGrid.classList.add(`view-mode-${viewMode}`);
  }
  
  renderItems(foldersCache[folderId] || [], bookmarksCache[folderId] || [], 'modal-cards-grid');
}

function handleModalBack(preserveDrag = false) {
  if (modalActiveFolderId === modalRootFolderId) return;

  const currentFolder = allFolders.find(f => f.id === modalActiveFolderId);
  if (currentFolder && currentFolder.parentId) {
    if (!preserveDrag) clearBatchSelectionForNavigation();
    const parentFolderId = currentFolder.parentId;
    
    if (parentFolderId === modalRootFolderId) {
      document.getElementById('modal-back-btn').style.display = 'none';
    }

    let parentTitle = i18n[currentLang].modalFolderTitle;
    if (parentFolderId === '1') parentTitle = currentLang.startsWith('zh') ? '书签栏' : 'Bookmark Bar';
    else if (parentFolderId === '2') parentTitle = currentLang.startsWith('zh') ? '其他书签' : 'Other Bookmarks';
    else {
      const parentNode = allFolders.find(f => f.id === parentFolderId);
      if (parentNode) parentTitle = parentNode.title;
    }

    modalActiveFolderId = parentFolderId;
    document.getElementById('modal-folder-title').textContent = parentTitle;
    loadModalFolderContent(parentFolderId);
  }
}

function closeFolderModal() {
  const overlay = document.getElementById('folder-modal-overlay');
  if (overlay) overlay.classList.remove('active');
  modalRootFolderId = null;
  modalActiveFolderId = null;
}

function hideFolderContextMenu() {
  const menu = document.getElementById('custom-context-menu');
  if (menu) menu.style.display = 'none';
  contextMenuFolderId = null;
  visualContextTarget = null;
}

function showFolderContextMenu(event, folderId) {
  const menu = document.getElementById('custom-context-menu');
  if (!menu) return;

  contextMenuFolderId = folderId;
  const folder = getFolderById(folderId);
  const isSystemFolder = folder && (
    folder.id === '0' || folder.id === '1' || folder.id === '2' || folder.id === '3' ||
    folder.parentId === '0' || folder.parentId === 'root'
  );
  const addItem = document.getElementById('ctx-add-folder');
  const siblingItem = document.getElementById('ctx-add-sibling-folder');
  const renameItem = document.getElementById('ctx-rename-folder');
  const deleteItem = document.getElementById('ctx-delete-folder');
  ['ctx-visual-edit', 'ctx-visual-move', 'ctx-visual-copy', 'ctx-visual-open', 'ctx-visual-divider-1', 'ctx-visual-select', 'ctx-visual-delete-selected', 'ctx-visual-divider-2', 'ctx-visual-delete'].forEach(id => {
    const item = document.getElementById(id);
    if (item) item.style.display = 'none';
  });
  visualContextTarget = null;
  if (addItem) addItem.style.display = 'flex';
  [siblingItem, renameItem, deleteItem].forEach(item => {
    if (item) item.style.display = isSystemFolder ? 'none' : 'flex';
  });

  menu.style.display = 'flex';
  const left = Math.min(event.clientX, window.innerWidth - menu.offsetWidth - 8);
  const top = Math.min(event.clientY, window.innerHeight - menu.offsetHeight - 8);
  menu.style.left = `${Math.max(8, left)}px`;
  menu.style.top = `${Math.max(8, top)}px`;
}

function showVisualContextMenu(event, target) {
  event.preventDefault();
  event.stopPropagation();
  const menu = document.getElementById('custom-context-menu');
  if (!menu) return;

  contextMenuFolderId = null;
  visualContextTarget = target;
  ['ctx-add-folder', 'ctx-add-sibling-folder', 'ctx-rename-folder', 'ctx-delete-folder'].forEach(id => {
    const item = document.getElementById(id);
    if (item) item.style.display = 'none';
  });

  const key = getVisualItemKey(target.type, target.id);
  const isSelected = selectedVisualItemKeys.has(key);
  const isBookmark = target.type === 'bookmark';
  const editItem = document.getElementById('ctx-visual-edit');
  const editText = document.getElementById('ctx-txt-visual-edit');
  const moveItem = document.getElementById('ctx-visual-move');
  const moveText = document.getElementById('ctx-txt-visual-move');
  const copyItem = document.getElementById('ctx-visual-copy');
  const copyText = document.getElementById('ctx-txt-visual-copy');
  const openItem = document.getElementById('ctx-visual-open');
  const openText = document.getElementById('ctx-txt-visual-open');
  const divider1 = document.getElementById('ctx-visual-divider-1');
  const divider2 = document.getElementById('ctx-visual-divider-2');
  const selectItem = document.getElementById('ctx-visual-select');
  const selectText = document.getElementById('ctx-txt-visual-select');
  const deleteSelectedItem = document.getElementById('ctx-visual-delete-selected');
  const deleteSelectedText = document.getElementById('ctx-txt-visual-delete-selected');
  const deleteItem = document.getElementById('ctx-visual-delete');
  const deleteText = document.getElementById('ctx-txt-visual-delete');
  const isZh = currentLang.startsWith('zh');

  if (editItem && editText) {
    editText.textContent = isBookmark
      ? (isZh ? '编辑名称与链接' : 'Edit title & URL')
      : (isZh ? '重命名文件夹' : 'Rename folder');
    editItem.style.display = 'flex';
  }
  if (moveItem && moveText) {
    moveText.textContent = isZh ? '移动到…' : 'Move to…';
    moveItem.style.display = 'flex';
  }
  if (copyItem && copyText) {
    copyText.textContent = isZh ? '复制链接' : 'Copy link';
    copyItem.style.display = isBookmark ? 'flex' : 'none';
  }
  if (openItem && openText) {
    openText.textContent = isZh ? '在新标签页打开' : 'Open in new tab';
    openItem.style.display = isBookmark ? 'flex' : 'none';
  }
  if (divider1) divider1.style.display = 'block';
  if (divider2) divider2.style.display = 'block';

  if (selectItem && selectText) {
    selectText.textContent = isSelected
      ? (isZh ? '取消批量选择' : 'Remove from batch')
      : (isZh ? '加入批量选择' : 'Select for batch');
    selectItem.style.display = 'flex';
  }
  if (deleteSelectedItem && deleteSelectedText) {
    const selectedCount = getNormalizedVisualSelection().length;
    deleteSelectedItem.style.display = selectedCount ? 'flex' : 'none';
    deleteSelectedText.textContent = isZh ? `删除已选（${selectedCount}）` : `Delete selected (${selectedCount})`;
  }
  if (deleteItem && deleteText) {
    deleteText.textContent = target.type === 'folder'
      ? (isZh ? '删除此文件夹' : 'Delete folder')
      : (isZh ? '删除此链接' : 'Delete link');
    deleteItem.style.display = 'flex';
  }

  menu.style.display = 'flex';
  const left = Math.min(event.clientX, window.innerWidth - menu.offsetWidth - 8);
  const top = Math.min(event.clientY, window.innerHeight - menu.offsetHeight - 8);
  menu.style.left = `${Math.max(8, left)}px`;
  menu.style.top = `${Math.max(8, top)}px`;
}

function getSidebarContextFolderId(folderId = null) {
  if (folderId && getFolderById(folderId)) return folderId;
  if (activeFolderId && getFolderById(activeFolderId)) return activeFolderId;

  const preferredFolderId = ['1', '2', '3'].find(id => getFolderById(id));
  if (preferredFolderId) return preferredFolderId;

  return allFolders[0]?.id || null;
}

function markSidebarFolderActive(folderId) {
  activeFolderId = folderId;
  document.querySelectorAll('.folder-item').forEach(item => {
    item.classList.toggle('active', item.dataset.id === folderId);
  });
}

// ================= 事件监听 =================
function setupEventListeners() {
  // 控制中心：直接展开，不使用遮罩层
  const collapseToggle = document.getElementById('google-collapse-toggle-btn');
  if (collapseToggle) collapseToggle.addEventListener('click', () => {
    const open = document.body.classList.toggle('google-collapse-board-open');
    const text = document.getElementById('google-collapse-toggle-text');
    if (text) text.textContent = open
      ? (currentLang.startsWith('zh') ? '收起书签看板' : 'Hide bookmark board')
      : (currentLang.startsWith('zh') ? '展开书签看板' : 'Show bookmark board');
    collapseToggle.querySelector('.toggle-arrow-icon')?.style.setProperty('transform', open ? 'rotate(180deg)' : 'rotate(0deg)');
  });

  const drawerModeSwitcher = document.getElementById('drawer-mode-switcher');
  if (drawerModeSwitcher) drawerModeSwitcher.addEventListener('click', (event) => {
    const btn = event.target.closest('.drawer-opt-btn[data-mode]');
    if (btn) setMainMode(btn.dataset.mode);
    /* removed duplicate dialog init */
  syncDrawerControls();
  });

  const drawerLayoutSwitcher = document.getElementById('drawer-layout-switcher');
  if (drawerLayoutSwitcher) drawerLayoutSwitcher.addEventListener('click', (event) => {
    const btn = event.target.closest('.drawer-opt-btn[data-layout]');
    if (btn) setSearchLayout(btn.dataset.layout);
  });

  const drawerViewSwitcher = document.getElementById('drawer-view-switcher');
  if (drawerViewSwitcher) drawerViewSwitcher.addEventListener('click', (event) => {
    const btn = event.target.closest('.drawer-opt-btn[data-view]');
    if (btn) setViewMode(btn.dataset.view);
    /* removed duplicate dialog init */
  syncDrawerControls();
  });

  const drawerLangSelect = document.getElementById('drawer-lang-select');
  if (drawerLangSelect) drawerLangSelect.addEventListener('change', (event) => {
    selectLanguage(event.target.value);
    /* removed duplicate dialog init */
  syncDrawerControls();
  });

  const drawerUploadTrigger = document.getElementById('drawer-bg-upload-trigger');
  const drawerFileInput = document.getElementById('drawer-bg-file-inputs');
  if (drawerUploadTrigger && drawerFileInput) {
    drawerUploadTrigger.addEventListener('click', () => drawerFileInput.click());
    drawerFileInput.addEventListener('change', event => {
      if (event.target.files.length) handleBgUploads(event.target.files);
    });
  }

  const wpManageBtn = document.getElementById('drawer-bg-manage-btn');
  const wpManagerOverlay = document.getElementById('wp-manager-modal-overlay');
  const wpManagerClose = document.getElementById('wp-manager-close-btn');
  if (wpManageBtn && wpManagerOverlay) {
    wpManageBtn.addEventListener('click', () => {
      // 背景库是独立的全屏管理面板，打开时先收起控制中心，避免两个面板叠加。
      closeControlDrawer();
      wpManagerOverlay.classList.add('active');
      
      // 隐藏悬浮胶囊设置中心，防止其悬浮在弹窗之上造成层叠冲突
      const group = document.getElementById('floating-control-group');
      if (group) group.style.display = 'none';

      syncWallpaperManagerControls();
      renderThumbnails();
    });
  }

  const wpManagerSaveBtn = document.getElementById('wp-manager-save-btn');
  if (wpManagerSaveBtn) {
    wpManagerSaveBtn.addEventListener('click', saveWallpaperManagerSettings);
  }
  const wallpaperManagerControlIds = [
    'wp-manager-enable-toggle',
    'wp-manager-fit-select',
    'wp-manager-opacity-slider',
    'wp-manager-slideshow-toggle',
    'wp-manager-slideshow-mode',
    'wp-manager-slideshow-interval'
  ];
  wallpaperManagerControlIds.forEach((id) => {
    const control = document.getElementById(id);
    if (!control) return;
    const eventName = control.type === 'range' ? 'input' : 'change';
    control.addEventListener(eventName, () => {
      if (id === 'wp-manager-opacity-slider') {
        const value = document.getElementById('wp-manager-opacity-value');
        if (value) value.textContent = `${control.value}%`;
      }
      if (['wp-manager-enable-toggle', 'wp-manager-fit-select', 'wp-manager-opacity-slider'].includes(id)) {
        applyWallpaperPreview();
      }
      if (id === 'wp-manager-slideshow-toggle') syncWallpaperManagerPlaybackControls();
      setWallpaperManagerDirty(true);
    });
  });
  if (wpManagerClose && wpManagerOverlay) {
    wpManagerClose.addEventListener('click', () => {
      wpManagerOverlay.classList.remove('active');
      loadSavedSettings(); // 还原未保存的预览改动
      
      // 重新显示悬浮胶囊设置中心，并重新拉出控制中心
      const group = document.getElementById('floating-control-group');
      if (group) group.style.display = '';
      openControlDrawer();
    });
    wpManagerOverlay.addEventListener('click', (e) => {
      if (e.target === wpManagerOverlay) {
        wpManagerOverlay.classList.remove('active');
        loadSavedSettings(); // 还原未保存的预览改动
        
        // 重新显示悬浮胶囊设置中心，并重新拉出控制中心
        const group = document.getElementById('floating-control-group');
        if (group) group.style.display = '';
        openControlDrawer();
      }
    });
  }
  
  const googleAddFolderBtn = document.getElementById('google-add-folder-btn');
  if (googleAddFolderBtn) {
    const addGlobalBtn = document.getElementById('add-folder-global-btn');
    if (addGlobalBtn) {
      googleAddFolderBtn.addEventListener('click', () => addGlobalBtn.click());
    }
  }

  /* removed duplicate dialog init */
  syncDrawerControls();

  setupEnhancedManagementDialogs();
  // 文件夹增删及事件委托监听
  const folderList = document.getElementById('folder-list');
  if (folderList) {
    folderList.addEventListener('click', (e) => {
      const editCardBtn = e.target.closest('.edit-card-btn');
      if (editCardBtn) {
        e.preventDefault();
        e.stopPropagation();
        startInlineCardEdit('bookmark', editCardBtn.dataset.id, editCardBtn.closest('.bookmark-card'));
        return;
      }
      const deleteBtn = e.target.closest('.delete-folder-btn');
      const addBtn = e.target.closest('.add-subfolder-btn');
      const renameBtn = e.target.closest('.rename-folder-btn');
      if (deleteBtn) {
        e.stopPropagation();
        handleDeleteFolder(deleteBtn.dataset.id);
        return;
      }
      if (addBtn) {
        e.stopPropagation();
        handleCreateSubfolder(addBtn.dataset.id);
        return;
      }
      if (renameBtn) {
        e.stopPropagation();
        startInlineCardEdit('folder', renameBtn.dataset.id, renameBtn.closest('.folder-card'));
        return;
      }
    });

  }

  const sidebarContextTarget = document.getElementById('sidebar');
  if (sidebarContextTarget) {
    sidebarContextTarget.addEventListener('contextmenu', (e) => {
      const folderItem = e.target.closest('.folder-item');
      const folderId = getSidebarContextFolderId(folderItem?.dataset.id || null);
      if (!folderId) return;

      e.preventDefault();
      e.stopPropagation();
      markSidebarFolderActive(folderId);
      if (currentMode !== 'visual') selectFolder(folderId, true);
      showFolderContextMenu(e, folderId);
    });
  }

  const contextMenu = document.getElementById('custom-context-menu');
  const contextMenuActions = [
    ['ctx-add-folder', folderId => handleCreateSubfolder(folderId)],
    ['ctx-add-sibling-folder', folderId => handleCreateSiblingFolder(folderId)],
    ['ctx-rename-folder', folderId => handleRenameFolder(folderId)],
    ['ctx-delete-folder', folderId => handleDeleteFolder(folderId)]
  ];
  contextMenuActions.forEach(([id, action]) => {
    const item = document.getElementById(id);
    if (item) {
      item.addEventListener('click', () => {
        const folderId = contextMenuFolderId;
        hideFolderContextMenu();
        if (folderId) action.call(null, folderId);
      });
    }
  });
  const visualEditContextItem = document.getElementById('ctx-visual-edit');
  const visualMoveContextItem = document.getElementById('ctx-visual-move');
  const visualCopyContextItem = document.getElementById('ctx-visual-copy');
  const visualOpenContextItem = document.getElementById('ctx-visual-open');
  const visualSelectContextItem = document.getElementById('ctx-visual-select');
  const visualDeleteSelectedContextItem = document.getElementById('ctx-visual-delete-selected');
  const visualDeleteContextItem = document.getElementById('ctx-visual-delete');
  if (visualEditContextItem) {
    visualEditContextItem.addEventListener('click', () => {
      const target = visualContextTarget;
      hideFolderContextMenu();
      if (target) startInlineCardEdit(target.type, target.id, target.cardEl || null);
    });
  }
  if (visualMoveContextItem) {
    visualMoveContextItem.addEventListener('click', () => {
      const target = visualContextTarget;
      hideFolderContextMenu();
      if (!target) return;
      const item = getVisualTarget(target.type, target.id);
      if (item) openMoveItemsDialog([item]);
    });
  }
  if (visualCopyContextItem) {
    visualCopyContextItem.addEventListener('click', async () => {
      const target = visualContextTarget;
      hideFolderContextMenu();
      if (!target || target.type !== 'bookmark') return;
      const bm = getBookmarkById(target.id);
      const urlToCopy = bm?.url || target.url;
      if (!urlToCopy) return;
      try {
        await navigator.clipboard.writeText(urlToCopy);
        showToast(currentLang.startsWith('zh') ? '已复制链接到剪贴板' : 'Link copied');
      } catch (_) {
        showToast(currentLang.startsWith('zh') ? '复制失败，请手动复制' : 'Copy failed');
      }
    });
  }
  if (visualOpenContextItem) {
    visualOpenContextItem.addEventListener('click', () => {
      const target = visualContextTarget;
      hideFolderContextMenu();
      if (!target || target.type !== 'bookmark') return;
      const bm = getBookmarkById(target.id);
      const urlToOpen = bm?.url || target.url;
      if (!urlToOpen) return;
      window.open(urlToOpen, '_blank', 'noopener');
      if (bm) recordRecentVisit(bm);
    });
  }
  if (visualSelectContextItem) {
    visualSelectContextItem.addEventListener('click', () => {
      const target = visualContextTarget;
      hideFolderContextMenu();
      if (target) {
        // Right-click selection is also an explicit entry into batch mode.
        isBatchSelectionMode = true;
        toggleVisualItemSelection(target.type, target.id);
      }
    });
  }
  if (visualDeleteSelectedContextItem) {
    visualDeleteSelectedContextItem.addEventListener('click', () => {
      hideFolderContextMenu();
      handleDeleteSelectedVisualItems();
    });
  }
  if (visualDeleteContextItem) {
    visualDeleteContextItem.addEventListener('click', () => {
      const target = visualContextTarget;
      hideFolderContextMenu();
      if (!target) return;
      if (target.type === 'folder') handleDeleteVisualFolder(target.id);
      else handleDeleteBookmark(target.id);
    });
  }
  document.addEventListener('click', (e) => {
    if (!contextMenu?.contains(e.target)) hideFolderContextMenu();
  });
  document.addEventListener('contextmenu', (e) => {
    if (!e.target.closest('.folder-item') && !e.target.closest('#sidebar')) hideFolderContextMenu();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (document.querySelector('dialog.canvastab-dialog[open]')) return;
      if (activeInlineEdit) {
        cancelInlineCardEdit();
        return;
      }
      const menu = document.getElementById('custom-context-menu');
      if (menu && menu.style.display !== 'none') {
        hideFolderContextMenu();
        return;
      }
      if (isBatchSelectionMode) {
        exitBatchSelection();
        return;
      }
      const modalOverlay = document.getElementById('folder-modal-overlay');
      if (modalOverlay?.classList.contains('active')) {
        visualActiveFolderId = null;
  closeFolderModal();
      }
    }
  });

  const cardsGrid = document.getElementById('cards-grid');
  if (cardsGrid) {
    cardsGrid.addEventListener('click', (e) => {
      const editCardBtn = e.target.closest('.edit-card-btn');
      if (editCardBtn) {
        e.preventDefault();
        e.stopPropagation();
        startInlineCardEdit('bookmark', editCardBtn.dataset.id, editCardBtn.closest('.bookmark-card'));
        return;
      }
      const deleteBtn = e.target.closest('.delete-folder-btn');
      const addBtn = e.target.closest('.add-subfolder-btn');
      const renameBtn = e.target.closest('.rename-folder-btn');
      if (deleteBtn) {
        e.preventDefault();
        e.stopPropagation();
        handleDeleteFolder(deleteBtn.dataset.id);
        return;
      }
      if (addBtn) {
        e.preventDefault();
        e.stopPropagation();
        handleCreateSubfolder(addBtn.dataset.id);
        return;
      }
      if (renameBtn) {
        e.preventDefault();
        e.stopPropagation();
        startInlineCardEdit('folder', renameBtn.dataset.id, renameBtn.closest('.folder-card'));
        return;
      }
    });
  }

  const modalGrid = document.getElementById('modal-cards-grid');
  if (modalGrid) {
    modalGrid.addEventListener('click', (e) => {
      const editCardBtn = e.target.closest('.edit-card-btn');
      if (editCardBtn) {
        e.preventDefault();
        e.stopPropagation();
        startInlineCardEdit('bookmark', editCardBtn.dataset.id, editCardBtn.closest('.bookmark-card'));
        return;
      }
      const deleteBtn = e.target.closest('.delete-folder-btn');
      const addBtn = e.target.closest('.add-subfolder-btn');
      const renameBtn = e.target.closest('.rename-folder-btn');
      if (deleteBtn) {
        e.preventDefault();
        e.stopPropagation();
        handleDeleteFolder(deleteBtn.dataset.id);
        return;
      }
      if (addBtn) {
        e.preventDefault();
        e.stopPropagation();
        handleCreateSubfolder(addBtn.dataset.id);
        return;
      }
      if (renameBtn) {
        e.preventDefault();
        e.stopPropagation();
        startInlineCardEdit('folder', renameBtn.dataset.id, renameBtn.closest('.folder-card'));
        return;
      }
    });
  }

  const addGlobalBtn = document.getElementById('add-folder-global-btn');
  if (addGlobalBtn) {
    addGlobalBtn.addEventListener('click', () => {
      let parentId = '1';
      if (currentMode === 'visual') {
        const modalOverlay = document.getElementById('folder-modal-overlay');
        if (modalOverlay?.classList.contains('active') && modalActiveFolderId) {
          parentId = modalActiveFolderId;
        } else if (visualActiveFolderId) {
          parentId = visualActiveFolderId;
        } else {
          const rootFoldersList = allFolders.filter(folder =>
            folder.parentId === '0' ||
            folder.parentId === 'root' ||
            !allFolders.some(f => f.id === folder.parentId)
          );
          if (rootFoldersList.length > 0) {
            const bookmarkBar = rootFoldersList.find(f => f.id === '1');
            parentId = bookmarkBar ? bookmarkBar.id : rootFoldersList[0].id;
          }
        }
      } else {
        if (activeFolderId && activeFolderId !== 'all') {
          parentId = activeFolderId;
        }
      }
      handleCreateSubfolder(parentId);
    });
  }

  // 1. 侧边栏折叠
  const toggleBtn = document.getElementById('sidebar-toggle');
  const sidebar = document.getElementById('sidebar');
  if (toggleBtn && sidebar) {
    toggleBtn.addEventListener('click', () => {
      const grid = document.getElementById('cards-grid');
      const applyToggle = () => {
        sidebar.classList.toggle('collapsed');
        localStorage.setItem('sidebarCollapsed', sidebar.classList.contains('collapsed'));
      };
      if (grid) runFlipLayout(grid, applyToggle);
      else applyToggle();
    });
  }

  // 2. 模式切换
  const modeSwitcher = document.getElementById('main-mode-switcher');
  if (modeSwitcher) {
    modeSwitcher.addEventListener('click', (e) => {
      const btn = e.target.closest('.mode-btn');
      if (btn) {
        setMainMode(btn.dataset.mode);
      }
    });
  }

  // 3. 视图模式切换 (Card, List, Icon)
  const viewSwitcher = document.getElementById('view-switcher');
  if (viewSwitcher) {
    viewSwitcher.addEventListener('click', (e) => {
      const btn = e.target.closest('.view-btn');
      if (btn) {
        setViewMode(btn.dataset.mode);
      }
    });
  }

  // 4. 配色主题与语言下拉菜单事件绑定
  const themeToggleBtn = document.getElementById('theme-toggle-btn');
  const themeContainer = document.getElementById('theme-dropdown-container');
  const langToggleBtn = document.getElementById('lang-toggle-btn');
  const langContainer = document.getElementById('lang-dropdown-container');
  const bgToggle = document.getElementById('bg-settings-toggle');
  const bgPanel = document.getElementById('bg-settings-panel');

  if (themeToggleBtn && themeContainer) {
    themeToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      themeToggleBtn.classList.toggle('active');
      themeContainer.classList.toggle('active');
      
      // 关闭语言下拉菜单
      if (langToggleBtn && langContainer) {
        langToggleBtn.classList.remove('active');
        langContainer.classList.remove('active');
      }
      // 关闭壁纸设置面板
      if (bgToggle && bgPanel) {
        bgToggle.classList.remove('active');
        bgPanel.classList.remove('active');
      }
    });
  }

  if (langToggleBtn && langContainer) {
    langToggleBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      langToggleBtn.classList.toggle('active');
      langContainer.classList.toggle('active');
      
      // 关闭主题下拉菜单
      if (themeToggleBtn && themeContainer) {
        themeToggleBtn.classList.remove('active');
        themeContainer.classList.remove('active');
      }
      // 关闭壁纸设置面板
      if (bgToggle && bgPanel) {
        bgToggle.classList.remove('active');
        bgPanel.classList.remove('active');
      }
    });
  }

  // 点击外部收起下拉菜单
  document.addEventListener('click', (e) => {
    if (themeContainer && !themeContainer.contains(e.target)) {
      if (themeToggleBtn) themeToggleBtn.classList.remove('active');
      themeContainer.classList.remove('active');
    }
    if (langContainer && !langContainer.contains(e.target)) {
      if (langToggleBtn) langToggleBtn.classList.remove('active');
      langContainer.classList.remove('active');
    }
  });

  // 5. 独立背景壁纸设置面板显示/隐藏
  if (bgToggle && bgPanel) {
    bgToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      bgToggle.classList.toggle('active');
      bgPanel.classList.toggle('active');

      // 关闭主题下拉菜单
      if (themeToggleBtn && themeContainer) {
        themeToggleBtn.classList.remove('active');
        themeContainer.classList.remove('active');
      }
      // 关闭语言下拉菜单
      if (langToggleBtn && langContainer) {
        langToggleBtn.classList.remove('active');
        langContainer.classList.remove('active');
      }
    });

    document.addEventListener('click', (e) => {
      if (!bgPanel.contains(e.target) && e.target !== bgToggle) {
        bgToggle.classList.remove('active');
        bgPanel.classList.remove('active');
      }
    });
  }

  // 触发选择文件按钮
  const uploadTrigger = document.getElementById('bg-upload-trigger');
  const fileInputs = document.getElementById('bg-file-inputs');
  if (uploadTrigger && fileInputs) {
    uploadTrigger.addEventListener('click', () => {
      fileInputs.click();
    });

    fileInputs.addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        handleBgUploads(e.target.files);
      }
    });
  }
  // 首次安装引导 Onboarding 弹窗事件
  const btnOnboardingKeep = document.getElementById('btn-onboarding-keep');
  const btnOnboardingHomepage = document.getElementById('btn-onboarding-homepage');
  const onboardingOverlay = document.getElementById('onboarding-modal-overlay');

  if (btnOnboardingKeep) {
    btnOnboardingKeep.addEventListener('click', () => {
      setStorageItem('onboarding_completed', 'true');
      setStorageItem('isNewtabDisabled', 'false');
      checkNewtabVisibility();
      alert(currentLang.startsWith('zh') ? '新标签页设置成功！CanvasTab 已接管新标签页。' : 'Set successfully! CanvasTab has taken over the New Tab page.');
      if (onboardingOverlay) onboardingOverlay.classList.remove('active');
    });
  }

  if (btnOnboardingHomepage) {
    btnOnboardingHomepage.addEventListener('click', () => {
      setStorageItem('onboarding_completed', 'true');
      setStorageItem('isNewtabDisabled', 'true');
      checkNewtabVisibility();
      const isEdge = /Edg\//.test(navigator.userAgent);
      alert(isEdge
        ? (currentLang.startsWith('zh') ? '已停用 CanvasTab 新标签页界面。Edge 新标签页将显示为空白页。' : 'CanvasTab New Tab is disabled. Edge new tabs will open as blank pages.')
        : (currentLang.startsWith('zh') ? '已设定为使用浏览器默认新标签页。后续可在控制中心修改。' : 'Set to use system default New Tab page. You can change this later in settings.'));
      if (onboardingOverlay) onboardingOverlay.classList.remove('active');
    });
  }

  // 顶部/设置栏“新标签页接管”切换事件
  const toggleNewtabState = () => {
    const currentDisabled = localStorage.getItem('isNewtabDisabled') === 'true';
    if (currentDisabled) {
      setStorageItem('isNewtabDisabled', 'false');
      checkNewtabVisibility();
      alert(currentLang.startsWith('zh')
        ? 'CanvasTab 已成功接管新标签页！'
        : 'CanvasTab has successfully taken over the New Tab page!');
    } else {
      setStorageItem('isNewtabDisabled', 'true');
      checkNewtabVisibility();
      const isEdge = /Edg\//.test(navigator.userAgent);
      alert(isEdge
        ? (currentLang.startsWith('zh') ? '已停用 CanvasTab 新标签页界面。Edge 新标签页将显示为空白页。' : 'CanvasTab New Tab is disabled. Edge new tabs will open as blank pages.')
        : (currentLang.startsWith('zh') ? '已取消接管，已恢复浏览器默认新标签页。在新开标签页时生效。' : 'New Tab override disabled. System default New Tab page restored.'));
    }
  };

  const headerSetHomepageBtn = document.getElementById('header-set-homepage-btn');
  if (headerSetHomepageBtn) {
    headerSetHomepageBtn.addEventListener('click', toggleNewtabState);
  }

  const drawerNewtab = document.getElementById('drawer-btn-newtab-toggle');
  if (drawerNewtab) {
    drawerNewtab.addEventListener('click', toggleNewtabState);
  }

  const modalClose = document.getElementById('modal-close');
  if (modalClose) {
    modalClose.addEventListener('click', closeFolderModal);
  }

  const modalOverlay = document.getElementById('folder-modal-overlay');
  if (modalOverlay) {
    modalOverlay.addEventListener('click', (e) => {
      if (e.target === modalOverlay) {
        return; // Handled by unified Escape handler above
      }
    });
  }

  const modalBack = document.getElementById('modal-back-btn');
  if (modalBack) {
    modalBack.addEventListener('click', handleModalBack);
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      return; // Handled by unified Escape handler above
    }
  });

  // 全局安全性 dragend 监听
  document.addEventListener('dragend', () => {
    clearBackCardSpringTimer();
    activeDragPayload = null;
    completedLongPressCard = null;
    document.querySelectorAll('.is-long-press-ready, .is-long-pressing').forEach(el => {
      el.classList.remove('is-long-press-ready', 'is-long-pressing');
      delete el.dataset.longPressCompleted;
      delete el.dataset.suppressNextClick;
    });
    document.querySelectorAll('.drag-over, .drag-over-surface').forEach(el => {
      el.classList.remove('drag-over', 'drag-over-surface');
    });
    document.querySelectorAll('.spring-load-ring').forEach(el => el.remove());
    clearTimeout(dragHoverTimer);
    currentHoveredFolderId = null;
  });

  // 8. 搜索引擎下拉选择逻辑
  const selector = document.getElementById('search-engine-selector');
  const dropdown = document.getElementById('engine-dropdown');
  if (selector && dropdown) {
    selector.addEventListener('click', (e) => {
      e.stopPropagation();
      selector.classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
      if (!selector.contains(e.target)) {
        selector.classList.remove('active');
      }
    });
  }

  const googleSelector = document.getElementById('google-search-engine-selector');
  const googleDropdown = document.getElementById('google-engine-dropdown');
  if (googleSelector && googleDropdown) {
    googleSelector.addEventListener('click', (e) => {
      e.stopPropagation();
      googleSelector.classList.toggle('active');
    });

    document.addEventListener('click', (e) => {
      if (!googleSelector.contains(e.target)) {
        googleSelector.classList.remove('active');
      }
    });
  }

  // 9. 搜索框输入与回车处理
  const searchInput = document.getElementById('search-input');
  const googleSearchInput = document.getElementById('google-search-input');

  const handleSearchInput = (e, otherInput) => {
    const query = e.target.value.toLowerCase().trim();
    if (otherInput) otherInput.value = e.target.value; // 双向同步输入框内容

    if (!query) {
      refreshMainView();
      return;
    }

    visualActiveFolderId = null;
  closeFolderModal();

    const matchedFolders = allFolders.filter(folder => 
      folder.title.toLowerCase().includes(query)
    );
    
    const allBookmarks = bookmarksCache['all'] || [];
    const matchedLinks = allBookmarks.filter(item => 
      item.title.toLowerCase().includes(query) || 
      item.url.toLowerCase().includes(query)
    );

    document.getElementById('folder-stats').textContent = i18n[currentLang].statsSearch
      .replace('{folders}', matchedFolders.length)
      .replace('{links}', matchedLinks.length);
    renderItems(matchedFolders, matchedLinks, 'cards-grid');
  };

  const handleSearchKeydown = (e, inputEl) => {
    if (e.key === 'Enter') {
      const query = inputEl.value.trim();
      if (query) {
        triggerWebSearch(query);
        inputEl.value = '';
        if (searchInput) searchInput.value = '';
        if (googleSearchInput) googleSearchInput.value = '';
        refreshMainView();
      }
    }
  };

  if (searchInput) {
    searchInput.addEventListener('input', (e) => handleSearchInput(e, googleSearchInput));
    searchInput.addEventListener('keydown', (e) => handleSearchKeydown(e, searchInput));
  }

  if (googleSearchInput) {
    googleSearchInput.addEventListener('input', (e) => handleSearchInput(e, searchInput));
    googleSearchInput.addEventListener('keydown', (e) => handleSearchKeydown(e, googleSearchInput));
  }

  const clearRecentVisitsButton = document.getElementById('clear-recent-visits');
  if (clearRecentVisitsButton) {
    clearRecentVisitsButton.addEventListener('click', clearRecentVisits);
  }

  // 键盘快捷键 / 自动聚焦当前显示的搜索框
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && document.activeElement !== searchInput && document.activeElement !== googleSearchInput) {
      const isPureVisual = document.body.getAttribute('data-search-layout') === 'pure-visual';
      const inputToFocus = isPureVisual ? searchInput : googleSearchInput;
      if (inputToFocus) {
        e.preventDefault();
        inputToFocus.focus();
        inputToFocus.select();
      }
    }
  });

  // 10. 目录面包屑 / 返回上一级按钮逻辑
  const handleBackFolder = () => {
    const currentFolder = allFolders.find(f => f.id === activeFolderId);
    if (currentFolder && currentFolder.parentId) {
      selectFolder(currentFolder.parentId);
    }
  };

  const universalBackBtn = document.getElementById('universal-folder-back-btn');
  if (universalBackBtn) {
    universalBackBtn.addEventListener('click', handleBackFolder);
  }

  const googleBackBtn = document.getElementById('google-back-folder-btn');
  if (googleBackBtn) {
    googleBackBtn.addEventListener('click', handleBackFolder);
  }
}

// 监听书签变动，保持实时同步
function setupSyncListeners() {
  const handleUpdate = () => {
    if (!bookmarkMutationInProgress) loadBookmarksTree();
  };

  chrome.bookmarks.onCreated.addListener(handleUpdate);
  chrome.bookmarks.onRemoved.addListener(handleUpdate);
  chrome.bookmarks.onChanged.addListener(handleUpdate);
  chrome.bookmarks.onMoved.addListener(handleUpdate);
  chrome.bookmarks.onChildrenReordered.addListener(handleUpdate);
}

// 模拟调试数据 (为拖动整理增加了 Mock ID)
function loadMockData() {
  allFolders = [
    { id: '1', title: currentLang.startsWith('zh') ? '书签栏' : 'Bookmark Bar', parentId: '0' },
    { id: '2', title: currentLang.startsWith('zh') ? '开发资源' : 'Development', parentId: '0' },
    { id: '3', title: currentLang.startsWith('zh') ? '设计灵感' : 'Design', parentId: '0' },
    { id: 'sub1', title: 'Web前端工具', parentId: '2' },
    { id: 'sub2', title: 'UI组件库', parentId: '2' },
    { id: 'sub3', title: '灵感画廊', parentId: '3' },
    { id: 'sub_sub1', title: 'React 19 工具子级', parentId: 'sub2' }
  ];

  foldersCache = {
    'all': [],
    '1': [],
    '2': [
      { id: 'sub1', title: 'Web前端工具' },
      { id: 'sub2', title: 'UI组件库' }
    ],
    '3': [
      { id: 'sub3', title: '灵感画廊' }
    ],
    'sub1': [],
    'sub2': [
      { id: 'sub_sub1', title: 'React 19 工具子级' }
    ],
    'sub3': [],
    'sub_sub1': []
  };

  bookmarksCache = {
    'all': [
      { id: 'b1', title: 'Google 搜索', url: 'https://www.google.com' },
      { id: 'b2', title: 'GitHub 代码托管', url: 'https://github.com' },
      { id: 'b3', title: 'MDN Web Docs 技术文档', url: 'https://developer.mozilla.org' },
      { id: 'b4', title: 'Bilibili 视频分享网', url: 'https://www.bilibili.com' },
      { id: 'b5', title: 'Dribbble 设计交流', url: 'https://dribbble.com' },
      { id: 'b6', title: 'TailwindCSS 官网', url: 'https://tailwindcss.com' },
      { id: 'b7', title: 'React 官方网站', url: 'https://react.dev' }
    ],
    '1': [
      { id: 'b1', title: 'Google 搜索', url: 'https://www.google.com' },
      { id: 'b2', title: 'GitHub 代码托管', url: 'https://github.com' }
    ],
    '2': [
      { id: 'b3', title: 'MDN Web Docs 技术文档', url: 'https://developer.mozilla.org' }
    ],
    '3': [
      { id: 'b4', title: 'Bilibili 视频分享网', url: 'https://www.bilibili.com' }
    ],
    'sub1': [
      { id: 'b6', title: 'TailwindCSS 官网', url: 'https://tailwindcss.com' }
    ],
    'sub2': [
      { id: 'b7', title: 'React 官方网站', url: 'https://react.dev' }
    ],
    'sub3': [
      { id: 'b5', title: 'Dribbble 设计交流', url: 'https://dribbble.com' }
    ]
  };

  activeFolderId = '1';
  renderSidebar();
  refreshMainView();
}


function setSearchLayout(layout) {
  const allowed = ['google-visual', 'google-collapse', 'pure-visual'];
  if (!allowed.includes(layout)) return;
  localStorage.setItem('searchLayout', layout);
  document.body.setAttribute('data-search-layout', layout);
  document.querySelectorAll('#drawer-layout-switcher .drawer-opt-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.layout === layout);
  });
}

function syncDrawerControls() {
  const layout = localStorage.getItem('searchLayout') || 'google-visual';
  setSearchLayout(layout);
  document.querySelectorAll('#drawer-mode-switcher .drawer-opt-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.mode === currentMode);
  });
  document.querySelectorAll('#drawer-view-switcher .drawer-opt-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.view === viewMode);
  });

  const themeGrid = document.getElementById('drawer-theme-grid');
  if (themeGrid) {
    themeGrid.innerHTML = '';
    THEMES_LIST.forEach(item => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'theme-dot-btn'; // 使用 CSS 定义的主题按钮类名
      btn.dataset.theme = item.id;
      
      const langPack = i18n[currentLang] || i18n.en;
      const localizedName = langPack['theme_' + item.id] || item.name;
      
      const swBg = item.bg || '#0d0f18';
      const swAccent = item.accent || item.color || '#8b5cf6';
      btn.innerHTML = `
        <span class="theme-swatch-preview" style="background:${swBg};">
          <span class="theme-swatch-accent" style="background:${swAccent};"></span>
          <span class="theme-swatch-check" aria-hidden="true">${SVGS.check}</span>
        </span>
        <span class="theme-dot-name">${escapeHtml(localizedName)}</span>
      `;
      btn.classList.toggle('active', item.id === theme);
      btn.addEventListener('click', () => setTheme(item.id));
      themeGrid.appendChild(btn);
    });
  }

  const langSelect = document.getElementById('drawer-lang-select');
  if (langSelect) {
    langSelect.innerHTML = '';
    LANGUAGES_LIST.forEach(item => {
      const option = document.createElement('option');
      option.value = item.id;
      option.textContent = item.name;
      option.selected = item.id === currentLang;
      langSelect.appendChild(option);
    });
  }

  const bgEnabled = document.getElementById('wp-manager-enable-toggle');
  const bgSlideshow = document.getElementById('wp-manager-slideshow-toggle');
  const bgFit = document.getElementById('wp-manager-fit-select');
  const bgOpacity = document.getElementById('wp-manager-opacity-slider');
  const bgOpacityVal = document.getElementById('wp-manager-opacity-value');
  const bgMode = document.getElementById('wp-manager-slideshow-mode');
  const bgInterval = document.getElementById('wp-manager-slideshow-interval');
  if (bgEnabled) bgEnabled.checked = wallpaperEnabled;
  if (bgSlideshow) bgSlideshow.checked = slideshowEnabled;
  if (bgFit) bgFit.value = wallpaperFit;
  if (bgOpacity) bgOpacity.value = wallpaperOpacity;
  if (bgOpacityVal) bgOpacityVal.textContent = `${wallpaperOpacity}%`;
  if (bgMode) bgMode.value = slideshowMode;
  if (bgInterval) bgInterval.value = String(slideshowIntervalSeconds);
  syncWallpaperManagerPlaybackControls();
}

function openControlDrawer() {
  const drawer = document.getElementById('control-drawer');
  if (!drawer) return;
  const sides = ['left', 'right'];
  const side = sides.includes(localStorage.getItem('drawerSide')) ? localStorage.getItem('drawerSide') : 'right';
  ['left', 'right', 'top', 'bottom'].forEach(item => document.body.classList.remove(`drawer-open-${item}`));
  document.body.classList.add(`drawer-open-${side}`);
  drawer.classList.add('active');
}

function closeControlDrawer() {
  const drawer = document.getElementById('control-drawer');
  if (!drawer) return;

  ['left', 'right', 'top', 'bottom'].forEach(item => {
    document.body.classList.remove(`drawer-open-${item}`);
  });
  drawer.classList.remove('active');
}

function setupControlSurface() {
  const body = document.body;
  const drawer = document.getElementById('control-drawer');
  const settings = document.getElementById('settings-drawer-btn');
  const close = document.getElementById('drawer-close-btn');
  const overlay = document.getElementById('control-drawer-overlay');
  const group = document.getElementById('floating-control-group');
  if (!drawer || !settings) return;

  const sides = ['left', 'right'];
  const getSide = () => sides.includes(localStorage.getItem('drawerSide')) ? localStorage.getItem('drawerSide') : 'right';
  const getTop = () => Math.max(12, Math.min(window.innerHeight - 70, Number(localStorage.getItem('floatingTop')) || 80));
  const setSide = side => {
    const safeSide = sides.includes(side) ? side : 'right';
    body.setAttribute('data-drawer-side', safeSide);
    localStorage.setItem('drawerSide', safeSide);
    if (group) {
      group.style.top = `${getTop()}px`;
      group.style.bottom = 'auto';
      group.style.transform = 'none';
      if (safeSide === 'left') {
        group.style.left = '12px';
        group.style.right = 'auto';
      } else {
        group.style.left = 'auto';
        group.style.right = '12px';
      }
    }
  };
  const openDrawer = () => {
    const side = getSide();
    ['left', 'right', 'top', 'bottom'].forEach(item => body.classList.remove(`drawer-open-${item}`));
    body.classList.add(`drawer-open-${side}`);
    drawer.classList.add('active');
  };
  const closeDrawer = closeControlDrawer;

  setSide(getSide());

  // 绑定设置抽屉的打开/关闭点击事件
  settings.addEventListener('click', openDrawer);
  if (close) close.addEventListener('click', closeDrawer);
  if (overlay) overlay.addEventListener('click', closeDrawer);

  // 点击设置界面（抽屉）以外的其他区域时，自动收起设置界面
  document.addEventListener('click', (e) => {
    if (drawer.classList.contains('active') && !drawer.contains(e.target) && !settings.contains(e.target)) {
      const isModalOverlay = e.target.closest('.folder-modal-overlay') || e.target.closest('#lightbox-overlay');
      if (!isModalOverlay) {
        closeDrawer();
      }
    }
  });

  if (!group || group.dataset.dragBound === 'true') return;
  group.dataset.dragBound = 'true';
  let pointerId = null;
  let dragging = false;
  let suppressClick = false;
  let grabX = 0;
  let grabY = 0;
  let startTop = 0;
  let startX = 0;
  let startY = 0;

  group.addEventListener('pointerdown', event => {
    pointerId = event.pointerId;
    dragging = false;
    suppressClick = false;
    startX = event.clientX;
    startY = event.clientY;
    
    const rect = group.getBoundingClientRect();
    grabX = event.clientX - rect.left;
    grabY = event.clientY - rect.top;
    startTop = rect.top;
  });
  group.addEventListener('pointermove', event => {
    if (event.pointerId !== pointerId) return;
    const dx = event.clientX - startX;
    const dy = event.clientY - startY;
    if (!dragging) {
      if (Math.hypot(dx, dy) < 5) return;
      dragging = true;
      suppressClick = true;
      try { group.setPointerCapture(pointerId); } catch (_) {}
    }
    event.preventDefault();
    const rect = group.getBoundingClientRect();
    const top = Math.max(8, Math.min(window.innerHeight - rect.height - 8, event.clientY - grabY));
    const side = event.clientX < window.innerWidth / 2 ? 'left' : 'right';
    group.style.top = `${top}px`;
    group.style.bottom = 'auto';
    group.style.transform = 'none';
    if (side === 'left') {
      group.style.left = '12px'; group.style.right = 'auto';
    } else {
      group.style.left = 'auto'; group.style.right = '12px';
    }
    body.setAttribute('data-drawer-side', side);
    localStorage.setItem('floatingTop', String(Math.round(top)));
  });
  group.addEventListener('pointerup', event => {
    if (event.pointerId !== pointerId) return;
    if (dragging) {
      try { group.releasePointerCapture(pointerId); } catch (_) {}
      const side = event.clientX < window.innerWidth / 2 ? 'left' : 'right';
      setSide(side);
      localStorage.setItem('floatingTop', String(Math.round(parseFloat(group.style.top) || startTop)));
    }
    pointerId = null;
    dragging = false;
    window.setTimeout(() => { suppressClick = false; }, 80);
  });
  group.addEventListener('pointercancel', () => {
    pointerId = null;
    dragging = false;
    suppressClick = false;
    setSide(getSide());
  });
  group.addEventListener('click', event => {
    if (suppressClick) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
}

function updateBackFolderButtons() {
  const universalBtn = document.getElementById('universal-folder-back-btn');
  const googleBtn = document.getElementById('google-back-folder-btn');
  
  if (universalBtn) universalBtn.setAttribute('hidden', '');
  if (googleBtn) googleBtn.setAttribute('hidden', '');
  return;
  const isAtRoot = rootIds.includes(activeFolderId) || !activeFolderId;

  if (isAtRoot) {
    if (universalBtn) universalBtn.setAttribute('hidden', '');
    if (googleBtn) googleBtn.setAttribute('hidden', '');
  } else {
    const currentFolder = allFolders.find(f => f.id === activeFolderId);
    if (currentFolder && currentFolder.parentId) {
      if (universalBtn) universalBtn.removeAttribute('hidden');
      if (googleBtn) googleBtn.removeAttribute('hidden');
    } else {
      if (universalBtn) universalBtn.setAttribute('hidden', '');
      if (googleBtn) googleBtn.setAttribute('hidden', '');
    }
  }
}


// ================= 提示 Toast、长按加载圈、卡片内联编辑、批量移动与改名 =================
function showToast(message) {
  const toast = document.getElementById('canvastab-toast');
  const textEl = document.getElementById('canvastab-toast-text');
  const announcer = document.getElementById('sr-live-announcer');
  if (!toast || !textEl) return;

  textEl.textContent = message;
  if (typeof document.ariaNotify === 'function') {
    try { document.ariaNotify(message); } catch (_) {}
  } else if (announcer) {
    announcer.textContent = '';
    window.setTimeout(() => { announcer.textContent = message; }, 40);
  }

  try {
    if (typeof toast.showPopover === 'function') {
      if (!toast.matches(':popover-open')) toast.showPopover();
    } else {
      toast.classList.add('is-visible');
    }
  } catch (_) {
    toast.classList.add('is-visible');
  }

  clearTimeout(toastHideTimer);
  const scheduleHide = () => {
    toastHideTimer = window.setTimeout(() => {
      if (toast.contains(document.activeElement)) {
        scheduleHide();
        return;
      }
      try {
        if (typeof toast.hidePopover === 'function' && toast.matches(':popover-open')) {
          toast.hidePopover();
        }
      } catch (_) {}
      toast.classList.remove('is-visible');
    }, 2400);
  };
  scheduleHide();
}

function getOrderedSelectedTargets() {
  const normalized = getNormalizedVisualSelection();
  if (!normalized.length) return [];
  const orderMap = new Map();
  currentRenderedOrder.forEach((item, index) => {
    orderMap.set(getVisualItemKey(item.type, item.id), index);
  });
  return normalized.slice().sort((a, b) => {
    const idxA = orderMap.get(getVisualItemKey(a.type, a.id));
    const idxB = orderMap.get(getVisualItemKey(b.type, b.id));
    return (idxA ?? Number.MAX_SAFE_INTEGER) - (idxB ?? Number.MAX_SAFE_INTEGER);
  });
}

function toggleSelectAllCurrentItems() {
  if (!currentRenderedOrder.length) return;
  const allSelected = currentRenderedOrder.every(item =>
    selectedVisualItemKeys.has(getVisualItemKey(item.type, item.id))
  );
  if (allSelected) {
    currentRenderedOrder.forEach(item => {
      selectedVisualItemKeys.delete(getVisualItemKey(item.type, item.id));
    });
  } else {
    currentRenderedOrder.forEach(item => {
      selectedVisualItemKeys.add(getVisualItemKey(item.type, item.id));
    });
  }
  syncBatchModeInPlace();
}

function normalizeAndValidateBookmarkUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  const isZh = currentLang.startsWith('zh');
  if (!trimmed) {
    return { valid: false, error: isZh ? '请输入有效的网址链接。' : 'Please enter a valid URL.' };
  }
  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
    if (/^([a-zA-Z0-9-]+\.)+[a-zA-Z]{2,}([:/?#]|$)/.test(candidate) || /^localhost([:/?#]|$)/i.test(candidate)) {
      candidate = `https://${candidate}`;
    } else {
      return { valid: false, error: isZh ? '网址格式无效，请包含 https:// 或有效域名。' : 'Invalid URL format. Include https:// or a valid domain.' };
    }
  }
  try {
    const parsed = new URL(candidate);
    const allowedProtocols = ['http:', 'https:', 'file:', 'chrome:', 'edge:', 'about:', 'javascript:'];
    if (!allowedProtocols.includes(parsed.protocol)) {
      return { valid: false, error: isZh ? '不支持该链接协议。' : 'Unsupported URL protocol.' };
    }
    return { valid: true, url: parsed.href };
  } catch (_) {
    return { valid: false, error: isZh ? '请输入有效的网址，例如 https://example.com' : 'Enter a valid URL such as https://example.com.' };
  }
}

function cancelLongPressTimer() {
  if (!longPressState) return;
  clearTimeout(longPressState.showTimer);
  clearTimeout(longPressState.completeTimer);
  if (longPressState.card) {
    longPressState.card.classList.remove('is-long-pressing', 'is-long-press-ready');
    longPressState.card.querySelector('.long-press-ring-overlay')?.remove();
    delete longPressState.card.dataset.longPressCompleted;
  }
  longPressState = null;
}

function bindLongPressGlobalListeners() {
  if (longPressGlobalListenersBound) return;
  longPressGlobalListenersBound = true;

  window.addEventListener('pointerup', () => {
    if (completedLongPressCard) {
      const releasedCard = completedLongPressCard;
      completedLongPressCard = null;
      releasedCard.classList.remove('is-long-press-ready', 'is-long-pressing');
      delete releasedCard.dataset.longPressCompleted;
      releasedCard.dataset.suppressNextClick = 'true';
      suppressCardClickUntil = Date.now() + 500;
      window.setTimeout(() => {
        delete releasedCard.dataset.suppressNextClick;
      }, 500);
    }
    if (longPressState) {
      cancelLongPressTimer();
    }
  });

  window.addEventListener('pointercancel', () => {
    if (completedLongPressCard) {
      completedLongPressCard.classList.remove('is-long-press-ready', 'is-long-pressing');
      delete completedLongPressCard.dataset.longPressCompleted;
      completedLongPressCard = null;
    }
    cancelLongPressTimer();
  });
}

function attachLongPressToCard(card, type, id) {
  bindLongPressGlobalListeners();

  card.addEventListener('pointerdown', event => {
    if (event.button !== 0 || isBatchSelectionMode || card.classList.contains('is-inline-editing')) return;
    if (event.target.closest('.card-action-btn, .visual-delete-corner, .inline-edit-form')) return;

    cancelLongPressTimer();
    if (completedLongPressCard) {
      completedLongPressCard.classList.remove('is-long-press-ready', 'is-long-pressing');
      delete completedLongPressCard.dataset.longPressCompleted;
      completedLongPressCard = null;
    }
    delete card.dataset.longPressCompleted;
    delete card.dataset.suppressNextClick;

    const startX = event.clientX;
    const startY = event.clientY;
    const state = {
      card,
      pointerId: event.pointerId,
      startX,
      startY,
      showTimer: null,
      completeTimer: null
    };

    state.showTimer = window.setTimeout(() => {
      if (longPressState !== state) return;
      card.classList.add('is-long-pressing');
      const ring = document.createElement('div');
      ring.className = 'long-press-ring-overlay';
      ring.setAttribute('aria-hidden', 'true');
      ring.innerHTML = `
        <svg class="long-press-ring-svg" viewBox="0 0 36 36">
          <circle class="long-press-ring-track" cx="18" cy="18" r="15"></circle>
          <circle class="long-press-ring-fill" cx="18" cy="18" r="15"></circle>
        </svg>
      `;
      card.appendChild(ring);
    }, 60);

    state.completeTimer = window.setTimeout(() => {
      if (longPressState !== state) return;
      longPressState = null;
      card.classList.remove('is-long-pressing');
      card.querySelector('.long-press-ring-overlay')?.remove();
      card.classList.add('is-long-press-ready');
      card.dataset.longPressCompleted = 'true';
      completedLongPressCard = card;
      suppressCardClickUntil = Date.now() + 500;
    }, 350);

    longPressState = state;
  });

  card.addEventListener('pointermove', event => {
    if (!longPressState || longPressState.card !== card || event.pointerId !== longPressState.pointerId) return;
    if (Math.hypot(event.clientX - longPressState.startX, event.clientY - longPressState.startY) > 6) {
      cancelLongPressTimer();
    }
  });

  card.addEventListener('pointerleave', event => {
    if (!longPressState || longPressState.card !== card) return;
    if (event.pointerId !== undefined && event.pointerId !== longPressState.pointerId) return;
    cancelLongPressTimer();
  });

  ['pointerup', 'pointercancel'].forEach(evtName => {
    card.addEventListener(evtName, event => {
      if (!longPressState || longPressState.card !== card) return;
      if (event.pointerId !== undefined && event.pointerId !== longPressState.pointerId) return;
      cancelLongPressTimer();
    });
  });

  card.addEventListener('dragstart', () => {
    cancelLongPressTimer();
    if (completedLongPressCard === card) {
      completedLongPressCard = null;
    }
    card.classList.remove('is-long-press-ready', 'is-long-pressing');
    delete card.dataset.longPressCompleted;
    delete card.dataset.suppressNextClick;
  });

  card.addEventListener('click', event => {
    if (card.dataset.suppressNextClick === 'true' || card.dataset.longPressCompleted === 'true') {
      delete card.dataset.suppressNextClick;
      delete card.dataset.longPressCompleted;
      card.classList.remove('is-long-press-ready');
      if (completedLongPressCard === card) completedLongPressCard = null;
      suppressCardClickUntil = 0;
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
    }
  }, true);
}

function updateBookmarkOrFolder(type, id, updates, onDone) {
  if (typeof chrome !== 'undefined' && chrome.bookmarks?.update) {
    chrome.bookmarks.update(id, updates, () => {
      loadBookmarksTree();
      if (typeof onDone === 'function') onDone();
    });
    return;
  }

  if (type === 'folder') {
    const folder = getFolderById(id);
    if (folder && updates.title) folder.title = updates.title;
    Object.values(foldersCache).forEach(children => {
      children.forEach(child => {
        if (child.id === id && updates.title) child.title = updates.title;
      });
    });
  } else {
    Object.keys(bookmarksCache).forEach(parentId => {
      if (parentId === 'all') return;
      bookmarksCache[parentId].forEach(bookmark => {
        if (bookmark.id === id) {
          if (updates.title !== undefined) bookmark.title = updates.title;
          if (updates.url !== undefined) bookmark.url = updates.url;
        }
      });
    });
    bookmarksCache.all = getAllFlatBookmarks();
  }

  renderSidebar();
  refreshVisualManagementSurface();
  if (typeof onDone === 'function') onDone();
}

function cancelInlineCardEdit() {
  if (!activeInlineEdit) return;
  activeInlineEdit = null;
  refreshVisualManagementSurface();
}

function startInlineCardEdit(type, id, cardEl = null) {
  cancelLongPressTimer();
  const isZh = currentLang.startsWith('zh');
  const modalOverlay = document.getElementById('folder-modal-overlay');
  const isModalOpen = Boolean(modalOverlay?.classList.contains('active'));
  const activeGridId = isModalOpen ? 'modal-cards-grid' : 'cards-grid';
  const grid = document.getElementById(activeGridId);
  let targetCard = cardEl;
  if (!targetCard && grid) {
    targetCard = grid.querySelector(`[data-type="${type}"][data-id="${CSS.escape(String(id))}"]`);
  }

  if (!targetCard) {
    if (type === 'folder') handleRenameFolder(id);
    return;
  }

  if (activeInlineEdit && activeInlineEdit.id === id && activeInlineEdit.type === type) return;
  if (activeInlineEdit) {
    activeInlineEdit = null;
    refreshVisualManagementSurface();
    const freshGrid = document.getElementById(activeGridId);
    targetCard = freshGrid?.querySelector(`[data-type="${type}"][data-id="${CSS.escape(String(id))}"]`) || null;
    if (!targetCard) return;
  }

  const targetData = type === 'folder' ? getFolderById(id) : getBookmarkById(id);
  if (!targetData) return;

  activeInlineEdit = { type, id, containerId: activeGridId };
  targetCard.classList.add('is-inline-editing');
  targetCard.draggable = false;

  const isBookmark = type === 'bookmark';
  targetCard.innerHTML = `
    <form class="inline-edit-form" novalidate>
      <input type="text" class="inline-edit-input inline-edit-title" value="${escapeHtml(targetData.title || '')}" placeholder="${isZh ? '输入名称' : 'Enter name'}" aria-label="${isZh ? '名称' : 'Title'}" required autocomplete="off">
      ${isBookmark ? `<input type="text" class="inline-edit-input inline-edit-url" value="${escapeHtml(targetData.url || '')}" placeholder="https://example.com" aria-label="${isZh ? '网址链接' : 'URL'}" required autocomplete="off">` : ''}
      <div class="inline-edit-error" hidden></div>
      <div class="inline-edit-controls">
        <button type="button" class="inline-edit-btn inline-edit-cancel">${isZh ? '取消' : 'Cancel'}</button>
        <button type="submit" class="inline-edit-btn is-primary">${isZh ? '保存' : 'Save'}</button>
      </div>
    </form>
  `;

  const form = targetCard.querySelector('.inline-edit-form');
  const titleInput = targetCard.querySelector('.inline-edit-title');
  const urlInput = targetCard.querySelector('.inline-edit-url');
  const errorEl = targetCard.querySelector('.inline-edit-error');
  const cancelBtn = targetCard.querySelector('.inline-edit-cancel');

  const stopInsideCard = event => event.stopPropagation();
  ['click', 'pointerdown', 'mousedown', 'dblclick'].forEach(evtName => {
    form.addEventListener(evtName, stopInsideCard);
  });

  const showError = (inputEl, msg) => {
    errorEl.textContent = msg;
    errorEl.hidden = false;
    inputEl?.classList.add('user-invalid-fallback');
    inputEl?.setAttribute('aria-invalid', 'true');
  };
  const clearError = inputEl => {
    errorEl.hidden = true;
    errorEl.textContent = '';
    inputEl?.classList.remove('user-invalid-fallback');
    inputEl?.setAttribute('aria-invalid', 'false');
  };

  titleInput.addEventListener('input', () => clearError(titleInput));
  urlInput?.addEventListener('input', () => clearError(urlInput));
  urlInput?.addEventListener('blur', () => {
    if (!urlInput.value.trim()) return;
    const checked = normalizeAndValidateBookmarkUrl(urlInput.value);
    if (!checked.valid) showError(urlInput, checked.error);
  });

  cancelBtn.addEventListener('click', event => {
    event.preventDefault();
    cancelInlineCardEdit();
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const nextTitle = titleInput.value.trim();
    if (!nextTitle) {
      showError(titleInput, isZh ? '名称不能为空。' : 'Title cannot be empty.');
      titleInput.focus();
      return;
    }

    const updates = { title: nextTitle };
    if (isBookmark && urlInput) {
      const urlResult = normalizeAndValidateBookmarkUrl(urlInput.value);
      if (!urlResult.valid) {
        showError(urlInput, urlResult.error);
        urlInput.focus();
        return;
      }
      updates.url = urlResult.url;
    }

    activeInlineEdit = null;
    updateBookmarkOrFolder(type, id, updates, () => {
      showToast(isZh ? '已保存修改' : 'Changes saved');
    });
  });

  titleInput.focus();
  titleInput.select();
}

function moveMockBookmark(bookmarkId, targetFolderId) {
  let foundBookmark = null;
  for (const folderId in bookmarksCache) {
    if (folderId === 'all') continue;
    const index = bookmarksCache[folderId].findIndex(b => b.id === bookmarkId);
    if (index !== -1) {
      foundBookmark = bookmarksCache[folderId][index];
      bookmarksCache[folderId].splice(index, 1);
      break;
    }
  }
  if (!foundBookmark) return false;
  if (!bookmarksCache[targetFolderId]) bookmarksCache[targetFolderId] = [];
  bookmarksCache[targetFolderId].push(foundBookmark);
  bookmarksCache['all'] = getAllFlatBookmarks();
  return true;
}

function moveMockFolder(draggedFolderId, targetFolderId) {
  const folderObj = getFolderById(draggedFolderId);
  if (!folderObj || isSystemFolderNode(folderObj)) return false;
  if (draggedFolderId === targetFolderId || isDescendant(draggedFolderId, targetFolderId)) return false;

  const oldParentId = folderObj.parentId;
  if (oldParentId && foldersCache[oldParentId]) {
    foldersCache[oldParentId] = foldersCache[oldParentId].filter(f => f.id !== draggedFolderId);
  }
  folderObj.parentId = targetFolderId;
  if (!foldersCache[targetFolderId]) foldersCache[targetFolderId] = [];
  foldersCache[targetFolderId].push({ id: folderObj.id, title: folderObj.title, parentId: targetFolderId });
  return true;
}

function moveMultipleItems(targets, targetFolderId) {
  if (!targets?.length || !targetFolderId) return;
  const movableTargets = targets.filter(target => {
    if (target.type === 'folder') {
      if (target.id === targetFolderId || isDescendant(target.id, targetFolderId)) return false;
      return target.item.parentId !== targetFolderId;
    }
    return target.item.parentId !== targetFolderId;
  });

  const isZh = currentLang.startsWith('zh');
  if (!movableTargets.length) {
    showToast(isZh ? '所选项目已在目标文件夹中或无法移入自身' : 'Selected items are already in target folder');
    return;
  }

  const targetFolder = getFolderById(targetFolderId);
  const targetName = targetFolder?.title || (isZh ? '目标文件夹' : 'target folder');

  if (typeof chrome !== 'undefined' && chrome.bookmarks?.move) {
    bookmarkMutationInProgress = true;
    let remaining = movableTargets.length;
    const finishOne = () => {
      remaining -= 1;
      if (remaining > 0) return;
      selectedVisualItemKeys.clear();
      isBatchSelectionMode = false;
      bookmarkMutationInProgress = false;
      loadBookmarksTree();
      showToast(isZh ? `已移动 ${movableTargets.length} 项到「${targetName}」` : `Moved ${movableTargets.length} items to "${targetName}"`);
    };
    movableTargets.forEach(target => {
      chrome.bookmarks.move(target.id, { parentId: targetFolderId }, finishOne);
    });
    return;
  }

  let movedCount = 0;
  movableTargets.forEach(target => {
    if (target.type === 'folder') {
      if (moveMockFolder(target.id, targetFolderId)) movedCount += 1;
    } else if (moveMockBookmark(target.id, targetFolderId)) {
      movedCount += 1;
    }
  });

  selectedVisualItemKeys.clear();
  isBatchSelectionMode = false;
  renderSidebar();
  refreshVisualManagementSurface();
  showToast(isZh ? `已移动 ${movedCount} 项到「${targetName}」` : `Moved ${movedCount} items to "${targetName}"`);
}

function getOrderedFolderOptionsForMove() {
  const result = [];
  const visited = new Set();
  const rootFoldersList = allFolders.filter(folder =>
    folder.parentId === '0' ||
    folder.parentId === 'root' ||
    !allFolders.some(f => f.id === folder.parentId)
  );

  const visit = (folder, depth) => {
    if (!folder || visited.has(folder.id) || isOtherBookmarksFolder(folder)) return;
    visited.add(folder.id);
    result.push({ folder, depth });
    (foldersCache[folder.id] || []).forEach(child => {
      const childObj = getFolderById(child.id) || child;
      visit(childObj, depth + 1);
    });
  };

  rootFoldersList.forEach(rootFolder => visit(rootFolder, 0));
  return result;
}

function renderMoveFolderList(filterText = '') {
  const listEl = document.getElementById('move-folder-list');
  const confirmBtn = document.getElementById('move-dialog-confirm-btn');
  if (!listEl) return;

  const isZh = currentLang.startsWith('zh');
  const keyword = filterText.trim().toLowerCase();
  const options = getOrderedFolderOptionsForMove();
  const blockedFolderIds = new Set();
  moveDialogTargets.forEach(target => {
    if (target.type === 'folder') {
      blockedFolderIds.add(target.id);
      allFolders.forEach(f => {
        if (isDescendant(target.id, f.id)) blockedFolderIds.add(f.id);
      });
    }
  });

  const filtered = keyword
    ? options.filter(opt => (opt.folder.title || '').toLowerCase().includes(keyword))
    : options;

  listEl.innerHTML = '';
  if (!filtered.length) {
    listEl.innerHTML = `<div class="canvastab-dialog-desc" style="padding:12px;text-align:center;">${isZh ? '没有匹配的文件夹' : 'No matching folders'}</div>`;
    if (confirmBtn) confirmBtn.disabled = true;
    return;
  }

  filtered.forEach(({ folder, depth }) => {
    const isBlocked = blockedFolderIds.has(folder.id);
    const isSelected = moveDialogSelectedFolderId === folder.id && !isBlocked;
    const row = document.createElement('button');
    row.type = 'button';
    row.className = `move-folder-row ${isSelected ? 'is-selected' : ''}`;
    row.style.setProperty('--depth', String(keyword ? 0 : depth));
    row.disabled = isBlocked;
    row.setAttribute('role', 'option');
    row.setAttribute('aria-selected', String(isSelected));
    row.innerHTML = `
      <span class="move-folder-row-icon">${SVGS.folder}</span>
      <span class="move-folder-row-name">${escapeHtml(folder.title || '...')}</span>
      ${isBlocked ? `<span class="move-folder-row-tag">${isZh ? '不可选' : 'Unavailable'}</span>` : ''}
    `;
    row.addEventListener('click', () => {
      if (isBlocked) return;
      moveDialogSelectedFolderId = folder.id;
      renderMoveFolderList(document.getElementById('move-folder-search')?.value || '');
    });
    listEl.appendChild(row);
  });

  if (confirmBtn) {
    confirmBtn.disabled = !moveDialogSelectedFolderId || blockedFolderIds.has(moveDialogSelectedFolderId);
  }
}

function openMoveItemsDialog(targets) {
  const dialog = document.getElementById('move-items-dialog');
  const summaryEl = document.getElementById('move-dialog-summary');
  const searchInput = document.getElementById('move-folder-search');
  if (!dialog || !targets?.length) return;

  const isZh = currentLang.startsWith('zh');
  moveDialogTargets = targets;
  moveDialogSelectedFolderId = null;

  document.getElementById('move-dialog-title').textContent = isZh ? '移动到文件夹' : 'Move to folder';
  document.getElementById('move-dialog-cancel-btn').textContent = isZh ? '取消' : 'Cancel';
  document.getElementById('move-dialog-confirm-btn').textContent = isZh ? '确认移动' : 'Move here';
  if (searchInput) {
    searchInput.placeholder = isZh ? '筛选目标文件夹...' : 'Filter folders...';
    searchInput.value = '';
  }
  if (summaryEl) {
    summaryEl.textContent = isZh
      ? `将已选的 ${targets.length} 项移动到以下文件夹：`
      : `Choose a destination folder for ${targets.length} selected item(s):`;
  }

  renderMoveFolderList('');
  if (typeof dialog.showModal === 'function') dialog.showModal();
  searchInput?.focus();
}

function computeBatchRenamedTitles(targets) {
  const prefixInput = document.getElementById('batch-rename-prefix');
  const sepSelect = document.getElementById('batch-rename-separator');
  const startInput = document.getElementById('batch-rename-start');
  const padCheckbox = document.getElementById('batch-rename-pad');

  const prefix = (prefixInput?.value || '').trim();
  const separator = sepSelect ? sepSelect.value : ' ';
  const startRaw = Number.parseInt(startInput?.value ?? '1', 10);
  const startNum = Number.isFinite(startRaw) && startRaw >= 0 ? startRaw : 1;
  const maxNumStr = String(startNum + Math.max(0, targets.length - 1));
  const padWidth = padCheckbox?.checked ? Math.max(2, maxNumStr.length) : 0;

  return targets.map((target, index) => {
    const seqNum = startNum + index;
    const seqLabel = padWidth ? String(seqNum).padStart(padWidth, '0') : String(seqNum);
    const nextTitle = prefix ? `${prefix}${separator}${seqLabel}` : `${target.item.title || ''}${separator}${seqLabel}`;
    return { target, index, oldTitle: target.item.title || '', newTitle: nextTitle };
  });
}

function renderBatchRenamePreview() {
  const listEl = document.getElementById('batch-rename-preview-list');
  if (!listEl) return;
  const rows = computeBatchRenamedTitles(batchRenameTargets);
  listEl.innerHTML = '';
  rows.forEach((row, idx) => {
    const li = document.createElement('li');
    li.className = 'batch-rename-preview-item';
    li.innerHTML = `
      <span class="batch-rename-preview-idx">#${idx + 1}</span>
      <span class="batch-rename-preview-old" title="${escapeHtml(row.oldTitle)}">${escapeHtml(row.oldTitle)}</span>
      <span class="batch-rename-preview-arrow" aria-hidden="true">→</span>
      <span class="batch-rename-preview-new" title="${escapeHtml(row.newTitle)}">${escapeHtml(row.newTitle)}</span>
    `;
    listEl.appendChild(li);
  });
}

function openBatchRenameDialog() {
  const targets = getOrderedSelectedTargets();
  if (!targets.length) return;
  const dialog = document.getElementById('batch-rename-dialog');
  const warnPanel = document.getElementById('batch-rename-warning-panel');
  const formPanel = document.getElementById('batch-rename-form-panel');
  const prefixInput = document.getElementById('batch-rename-prefix');
  const prefixError = document.getElementById('batch-rename-prefix-error');
  const resetRemindBtn = document.getElementById('batch-rename-reset-remind-btn');
  if (!dialog || !warnPanel || !formPanel) return;

  const isZh = currentLang.startsWith('zh');
  batchRenameTargets = targets;

  document.getElementById('batch-rename-dialog-title').textContent = isZh ? `批量修改名称（${targets.length} 项）` : `Batch Rename (${targets.length} items)`;
  document.getElementById('batch-rename-warning-heading').textContent = isZh ? '操作提醒' : 'Notice';
  document.getElementById('batch-rename-warning-text').textContent = isZh
    ? '批量修改只会修改书签或文件夹的名称，不会修改链接本身（避免导致链接不可用），并按原有前后顺序自动编号排序。'
    : 'Batch rename updates titles ONLY—bookmark URLs remain untouched so links never break—and auto-numbers items in their original order.';
  document.getElementById('batch-rename-remind-legend').textContent = isZh ? '提醒设置' : 'Reminder preference';
  document.getElementById('batch-rename-opt-always').textContent = isZh ? '每次提醒' : 'Remind every time';
  document.getElementById('batch-rename-opt-once').textContent = isZh ? '仅提醒这次（以后不再提醒）' : 'Remind this time only';
  document.getElementById('batch-rename-warn-cancel-btn').textContent = isZh ? '取消' : 'Cancel';
  document.getElementById('batch-rename-ack-btn').textContent = isZh ? '我已知晓，继续' : 'Continue';
  document.getElementById('batch-rename-strip-text').textContent = isZh
    ? '仅修改名称，保留原链接不变，按原前后顺序编号'
    : 'Names only (URLs untouched), ordered by original sequence';
  document.getElementById('batch-rename-prefix-label').textContent = isZh ? '统一名称前缀' : 'Base name prefix';
  document.getElementById('batch-rename-sep-label').textContent = isZh ? '连接符' : 'Separator';
  document.getElementById('batch-rename-start-label').textContent = isZh ? '起始序号' : 'Start #';
  document.getElementById('batch-rename-pad-label').textContent = isZh ? '补零 (01)' : 'Zero-pad (01)';
  document.getElementById('batch-rename-preview-title').textContent = isZh ? '排序预览（按原前后顺序）' : 'Order preview (original sequence)';
  document.getElementById('batch-rename-form-cancel-btn').textContent = isZh ? '取消' : 'Cancel';
  document.getElementById('batch-rename-submit-btn').textContent = isZh ? '确认批量改名' : 'Apply batch rename';
  if (resetRemindBtn) {
    resetRemindBtn.textContent = isZh ? '恢复每次提醒' : 'Restore reminder';
    resetRemindBtn.hidden = !batchRenameWarnSuppress;
  }

  if (prefixInput) {
    prefixInput.placeholder = isZh ? '例如：常用工具' : 'e.g. Project Docs';
    prefixInput.value = '';
    prefixInput.classList.remove('user-invalid-fallback');
    prefixInput.setAttribute('aria-invalid', 'false');
  }
  if (prefixError) prefixError.hidden = true;

  const alwaysRadio = dialog.querySelector('input[name="batch-rename-remind-pref"][value="always"]');
  if (alwaysRadio) alwaysRadio.checked = true;

  if (batchRenameWarnSuppress) {
    warnPanel.hidden = true;
    formPanel.hidden = false;
    renderBatchRenamePreview();
  } else {
    warnPanel.hidden = false;
    formPanel.hidden = true;
  }

  if (typeof dialog.showModal === 'function') dialog.showModal();
  if (batchRenameWarnSuppress) prefixInput?.focus();
  else document.getElementById('batch-rename-ack-btn')?.focus();
}

function executeBatchRename() {
  const dialog = document.getElementById('batch-rename-dialog');
  const prefixInput = document.getElementById('batch-rename-prefix');
  const prefixError = document.getElementById('batch-rename-prefix-error');
  const isZh = currentLang.startsWith('zh');

  const prefix = (prefixInput?.value || '').trim();
  if (!prefix) {
    if (prefixError) {
      prefixError.textContent = isZh ? '请输入名称前缀。' : 'Please enter a base name prefix.';
      prefixError.hidden = false;
    }
    prefixInput?.classList.add('user-invalid-fallback');
    prefixInput?.setAttribute('aria-invalid', 'true');
    prefixInput?.focus();
    return;
  }

  const plan = computeBatchRenamedTitles(batchRenameTargets);
  if (!plan.length) return;

  if (typeof chrome !== 'undefined' && chrome.bookmarks?.update) {
    bookmarkMutationInProgress = true;
    let remaining = plan.length;
    const finishOne = () => {
      remaining -= 1;
      if (remaining > 0) return;
      bookmarkMutationInProgress = false;
      dialog?.close('renamed');
      loadBookmarksTree();
      showToast(isZh ? `已按原顺序批量修改 ${plan.length} 项名称（链接未变）` : `Renamed ${plan.length} items in order (URLs unchanged)`);
    };
    plan.forEach(({ target, newTitle }) => {
      chrome.bookmarks.update(target.id, { title: newTitle }, finishOne);
    });
    return;
  }

  plan.forEach(({ target, newTitle }) => {
    if (target.type === 'folder') {
      const folder = getFolderById(target.id);
      if (folder) folder.title = newTitle;
      Object.values(foldersCache).forEach(children => {
        children.forEach(child => {
          if (child.id === target.id) child.title = newTitle;
        });
      });
    } else {
      Object.keys(bookmarksCache).forEach(parentId => {
        if (parentId === 'all') return;
        bookmarksCache[parentId].forEach(bookmark => {
          if (bookmark.id === target.id) bookmark.title = newTitle;
        });
      });
    }
  });
  bookmarksCache.all = getAllFlatBookmarks();
  dialog?.close('renamed');
  renderSidebar();
  refreshVisualManagementSurface();
  showToast(isZh ? `已按原顺序批量修改 ${plan.length} 项名称（链接未变）` : `Renamed ${plan.length} items in order (URLs unchanged)`);
}

function handleBatchOpenSelected() {
  const bookmarks = getOrderedSelectedTargets()
    .filter(target => target.type === 'bookmark')
    .map(target => target.item);
  if (!bookmarks.length) return;

  const isZh = currentLang.startsWith('zh');
  if (bookmarks.length > 10) {
    const ok = confirm(
      isZh
        ? `即将一次打开 ${bookmarks.length} 个网页标签，确认继续吗？`
        : `Open ${bookmarks.length} tabs at once?`
    );
    if (!ok) return;
  }

  bookmarks.forEach(bookmark => {
    window.open(bookmark.url, '_blank', 'noopener');
    recordRecentVisit(bookmark);
  });
}

function setupEnhancedManagementDialogs() {
  if (enhancedDialogsInitialized) return;
  enhancedDialogsInitialized = true;

  const moveDialog = document.getElementById('move-items-dialog');
  const renameDialog = document.getElementById('batch-rename-dialog');
  const createFolderDialog = document.getElementById('create-folder-dialog');
  const dialogs = [moveDialog, renameDialog, createFolderDialog].filter(Boolean);

  dialogs.forEach(dialog => {
    dialog.querySelectorAll('[data-dialog-close]').forEach(btn => {
      btn.addEventListener('click', () => dialog.close('cancel'));
    });
    dialog.addEventListener('close', () => {
      dialog.returnValue = '';
    });
  });

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outsideDialog = (event, dialog) => {
      const rect = dialog.getBoundingClientRect();
      return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    };
    dialogs.forEach(dialog => {
      let pressedOutside = false;
      dialog.addEventListener('pointerdown', event => { pressedOutside = outsideDialog(event, dialog); });
      dialog.addEventListener('pointerup', event => {
        if (pressedOutside && outsideDialog(event, dialog)) dialog.close('dismiss');
      });
    });
  }

  const moveSearch = document.getElementById('move-folder-search');
  const moveConfirm = document.getElementById('move-dialog-confirm-btn');
  moveSearch?.addEventListener('input', () => {
    renderMoveFolderList(moveSearch.value);
  });
  moveConfirm?.addEventListener('click', () => {
    if (!moveDialogSelectedFolderId || !moveDialogTargets.length) return;
    const targets = moveDialogTargets.slice();
    const destId = moveDialogSelectedFolderId;
    moveDialog?.close('confirm');
    moveMultipleItems(targets, destId);
  });

  const ackBtn = document.getElementById('batch-rename-ack-btn');
  const resetRemindBtn = document.getElementById('batch-rename-reset-remind-btn');
  const renameForm = document.getElementById('batch-rename-form-panel');
  const prefixInput = document.getElementById('batch-rename-prefix');
  const prefixError = document.getElementById('batch-rename-prefix-error');

  ackBtn?.addEventListener('click', () => {
    const chosen = renameDialog?.querySelector('input[name="batch-rename-remind-pref"]:checked')?.value;
    if (chosen === 'once') {
      batchRenameWarnSuppress = true;
      setStorageItem(BATCH_RENAME_WARN_SUPPRESS_KEY, 'true');
      if (resetRemindBtn) resetRemindBtn.hidden = false;
    }
    const warnPanel = document.getElementById('batch-rename-warning-panel');
    if (warnPanel) warnPanel.hidden = true;
    if (renameForm) renameForm.hidden = false;
    renderBatchRenamePreview();
    prefixInput?.focus();
  });

  resetRemindBtn?.addEventListener('click', () => {
    batchRenameWarnSuppress = false;
    setStorageItem(BATCH_RENAME_WARN_SUPPRESS_KEY, 'false');
    resetRemindBtn.hidden = true;
    showToast(currentLang.startsWith('zh') ? '已恢复每次批量改名前提醒' : 'Reminder restored for every batch rename');
  });

  ['batch-rename-prefix', 'batch-rename-separator', 'batch-rename-start', 'batch-rename-pad'].forEach(id => {
    const el = document.getElementById(id);
    el?.addEventListener('input', () => {
      if (id === 'batch-rename-prefix' && prefixError) {
        prefixError.hidden = true;
        prefixInput?.classList.remove('user-invalid-fallback');
        prefixInput?.setAttribute('aria-invalid', 'false');
      }
      renderBatchRenamePreview();
    });
    el?.addEventListener('change', renderBatchRenamePreview);
  });

  renameForm?.addEventListener('submit', event => {
    event.preventDefault();
    executeBatchRename();
  });

  const createFolderForm = document.getElementById('create-folder-form');
  const createFolderInput = document.getElementById('create-folder-name-input');
  const createFolderErr = document.getElementById('create-folder-name-error');
  createFolderInput?.addEventListener('input', () => {
    if (createFolderErr) createFolderErr.hidden = true;
    createFolderInput.classList.remove('user-invalid-fallback');
    createFolderInput.setAttribute('aria-invalid', 'false');
  });
  createFolderForm?.addEventListener('submit', event => {
    event.preventDefault();
    executeCreateFolderFromDialog();
  });

  attachEmptyGridDropTarget('cards-grid');
  attachEmptyGridDropTarget('modal-cards-grid');

  document.addEventListener('click', event => {
    if (!activeInlineEdit) return;
    if (!event.target.closest('.is-inline-editing') && !event.target.closest('.custom-context-menu')) {
      cancelInlineCardEdit();
    }
  });
}


// ================= 拖拽至新建文件夹、返回上一级连续悬停返回与网格空白落点 =================
function clearBackCardSpringTimer() {
  if (backCardSpringTimer) {
    clearTimeout(backCardSpringTimer);
    backCardSpringTimer = null;
  }
}

function captureDragPayload(type, id) {
  if (isBatchSelectionMode && selectedVisualItemKeys.has(getVisualItemKey(type, id))) {
    const selected = getOrderedSelectedTargets().map(t => ({ type: t.type, id: t.id }));
    if (selected.length) {
      activeDragPayload = selected;
      return;
    }
  }
  activeDragPayload = [{ type, id }];
}

function resolveDroppedTargets(dataTransfer) {
  const resolveList = list => list
    .map(({ type, id }) => getVisualTarget(type, id))
    .filter(Boolean);

  if (dataTransfer) {
    const batchKeysRaw = dataTransfer.getData('batchKeys');
    if (batchKeysRaw) {
      try {
        const parsed = JSON.parse(batchKeysRaw).map(key => {
          const [type, id] = String(key).split(':');
          return { type, id };
        });
        const resolved = resolveList(parsed);
        if (resolved.length) return resolved;
      } catch (_) {}
    }
    const bookmarkId = dataTransfer.getData('bookmarkId');
    if (bookmarkId) {
      const target = getVisualTarget('bookmark', bookmarkId);
      if (target) return [target];
    }
    const folderId = dataTransfer.getData('folderId');
    if (folderId) {
      const target = getVisualTarget('folder', folderId);
      if (target) return [target];
    }
  }

  if (Array.isArray(activeDragPayload) && activeDragPayload.length) {
    return resolveList(activeDragPayload);
  }
  return [];
}

function getParentTargetIdForSurface(targetContainerId) {
  if (targetContainerId === 'modal-cards-grid') {
    if (modalActiveFolderId === modalRootFolderId) {
      const rootNode = getFolderById(modalRootFolderId);
      return rootNode?.parentId && rootNode.parentId !== '0' ? rootNode.parentId : '1';
    }
    return getFolderById(modalActiveFolderId)?.parentId || '1';
  }
  if (currentMode === 'visual' && visualActiveFolderId) {
    const cur = getFolderById(visualActiveFolderId);
    return cur?.parentId && cur.parentId !== '0' ? cur.parentId : '1';
  }
  return getFolderById(activeFolderId)?.parentId || '1';
}

function attachBackCardDragAndDrop(backFolderCard, targetContainerId) {
  const isZh = currentLang.startsWith('zh');
  const defaultLabel = i18n[currentLang].tooltipBack;
  const hoverLabel = isZh ? '即将返回上一级…' : 'Going up…';

  const resetVisual = () => {
    clearBackCardSpringTimer();
    backFolderCard.classList.remove('drag-over');
    backFolderCard.querySelector('.spring-load-ring')?.remove();
    const lbl = backFolderCard.querySelector('.new-folder-card-label');
    if (lbl) lbl.textContent = defaultLabel;
  };

  backFolderCard.addEventListener('dragover', event => {
    event.preventDefault();
    event.stopPropagation();
    backFolderCard.classList.add('drag-over');

    if (!backCardSpringTimer) {
      const lbl = backFolderCard.querySelector('.new-folder-card-label');
      if (lbl) lbl.textContent = hoverLabel;
      if (!backFolderCard.querySelector('.spring-load-ring')) {
        const ring = document.createElement('span');
        ring.className = 'spring-load-ring';
        ring.setAttribute('aria-hidden', 'true');
        ring.innerHTML = `
          <svg viewBox="0 0 32 32">
            <circle class="spring-load-ring-track" cx="16" cy="16" r="14"></circle>
            <circle class="spring-load-ring-fill" cx="16" cy="16" r="14"></circle>
          </svg>
        `;
        backFolderCard.appendChild(ring);
      }

      backCardSpringTimer = window.setTimeout(() => {
        backCardSpringTimer = null;
        if (targetContainerId === 'modal-cards-grid') {
          if (modalActiveFolderId === modalRootFolderId) {
            const wasBatch = isBatchSelectionMode;
            const preservedKeys = Array.from(selectedVisualItemKeys);
            visualActiveFolderId = null;
  closeFolderModal();
            if (wasBatch) {
              isBatchSelectionMode = true;
              preservedKeys.forEach(k => selectedVisualItemKeys.add(k));
              refreshVisualManagementSurface();
            }
          } else {
            handleModalBack(true);
          }
        } else if (currentMode === 'visual' && visualActiveFolderId) {
          const currentFolder = getFolderById(visualActiveFolderId);
          const parentId = currentFolder?.parentId;
          if (!parentId || ['0', '1', '2', '3', 'root'].includes(parentId)) {
            const wasBatch = isBatchSelectionMode;
            const preservedKeys = Array.from(selectedVisualItemKeys);
            loadVisualRootLayer();
            if (wasBatch) {
              isBatchSelectionMode = true;
              preservedKeys.forEach(k => selectedVisualItemKeys.add(k));
              refreshVisualManagementSurface();
            }
          } else {
            openVisualFolderInPlace(parentId, true);
          }
        } else {
          const currentFolder = getFolderById(activeFolderId);
          if (currentFolder?.parentId) {
            selectFolder(currentFolder.parentId, false, true);
          }
        }
      }, 750);
    }
  });

  backFolderCard.addEventListener('dragleave', event => {
    if (event.relatedTarget && backFolderCard.contains(event.relatedTarget)) return;
    resetVisual();
  });

  backFolderCard.addEventListener('drop', event => {
    event.preventDefault();
    event.stopPropagation();
    resetVisual();
    const targets = resolveDroppedTargets(event.dataTransfer);
    activeDragPayload = null;
    if (!targets.length) return;
    const parentTargetId = getParentTargetIdForSurface(targetContainerId);
    moveMultipleItems(targets, parentTargetId);
  });
}

function attachNewFolderCardDragAndDrop(newFolderCard, targetContainerId) {
  const isZh = currentLang.startsWith('zh');
  const defaultLabel = isZh ? '新建文件夹' : 'New Folder';
  const dropLabel = isZh ? '松开新建并移入' : 'Drop to create & move';

  const resetVisual = () => {
    newFolderCard.classList.remove('drag-over');
    const lbl = newFolderCard.querySelector('.new-folder-card-label');
    if (lbl) lbl.textContent = defaultLabel;
  };

  newFolderCard.addEventListener('dragover', event => {
    event.preventDefault();
    event.stopPropagation();
    newFolderCard.classList.add('drag-over');
    const lbl = newFolderCard.querySelector('.new-folder-card-label');
    if (lbl) lbl.textContent = dropLabel;
  });

  newFolderCard.addEventListener('dragleave', event => {
    if (event.relatedTarget && newFolderCard.contains(event.relatedTarget)) return;
    resetVisual();
  });

  newFolderCard.addEventListener('drop', event => {
    event.preventDefault();
    event.stopPropagation();
    resetVisual();
    const targets = resolveDroppedTargets(event.dataTransfer);
    activeDragPayload = null;
    if (!targets.length) return;

    let parentId = '1';
    if (targetContainerId === 'modal-cards-grid') {
      parentId = modalActiveFolderId || '1';
    } else if (currentMode === 'visual' && visualActiveFolderId) {
      parentId = visualActiveFolderId;
    } else if (currentMode === 'manage') {
      parentId = activeFolderId || '1';
    }
    openCreateFolderDialog(parentId, targets);
  });
}

function attachEmptyGridDropTarget(gridId) {
  const grid = document.getElementById(gridId);
  if (!grid || grid.dataset.emptyDropBound === 'true') return;
  grid.dataset.emptyDropBound = 'true';

  grid.addEventListener('dragover', event => {
    if (event.target.closest('.folder-card, .back-folder-card, .new-folder-card')) {
      grid.classList.remove('drag-over-surface');
      return;
    }
    if (!activeDragPayload && !event.dataTransfer?.types?.length) return;
    event.preventDefault();
    grid.classList.add('drag-over-surface');
  });

  grid.addEventListener('dragleave', event => {
    if (event.relatedTarget && grid.contains(event.relatedTarget)) return;
    grid.classList.remove('drag-over-surface');
  });

  grid.addEventListener('drop', event => {
    grid.classList.remove('drag-over-surface');
    if (event.target.closest('.folder-card, .back-folder-card, .new-folder-card')) return;
    event.preventDefault();
    const targets = resolveDroppedTargets(event.dataTransfer);
    activeDragPayload = null;
    if (!targets.length) return;

    const targetFolderId = gridId === 'modal-cards-grid'
      ? (modalActiveFolderId || '1')
      : (currentMode === 'visual' ? (visualActiveFolderId || '1') : (activeFolderId || '1'));
    moveMultipleItems(targets, targetFolderId);
  });
}

function openCreateFolderDialog(parentId, moveTargets = []) {
  const dialog = document.getElementById('create-folder-dialog');
  const titleEl = document.getElementById('create-folder-dialog-title');
  const descEl = document.getElementById('create-folder-dialog-desc');
  const nameLabel = document.getElementById('create-folder-name-label');
  const input = document.getElementById('create-folder-name-input');
  const errEl = document.getElementById('create-folder-name-error');
  const cancelBtn = document.getElementById('create-folder-cancel-btn');
  const submitBtn = document.getElementById('create-folder-submit-btn');
  if (!dialog || !input) return;

  const isZh = currentLang.startsWith('zh');
  pendingCreateFolderContext = {
    parentId: parentId || '1',
    moveTargets: Array.isArray(moveTargets) ? moveTargets : []
  };

  const count = pendingCreateFolderContext.moveTargets.length;
  if (titleEl) titleEl.textContent = isZh ? '新建文件夹' : 'New Folder';
  if (descEl) {
    descEl.textContent = count
      ? (isZh ? `创建后将自动移入拖放的 ${count} 项内容。` : `Create folder and move ${count} dropped item(s) inside.`)
      : (isZh ? '请输入新文件夹名称。' : 'Enter a name for the new folder.');
  }
  if (nameLabel) nameLabel.textContent = isZh ? '文件夹名称' : 'Folder name';
  if (cancelBtn) cancelBtn.textContent = isZh ? '取消' : 'Cancel';
  if (submitBtn) {
    submitBtn.textContent = count
      ? (isZh ? '创建并移入' : 'Create & move')
      : (isZh ? '创建文件夹' : 'Create');
  }
  input.placeholder = isZh ? '例如：常用工具' : 'e.g. Workspace';
  input.value = isZh ? '新建文件夹' : 'New Folder';
  input.classList.remove('user-invalid-fallback');
  input.setAttribute('aria-invalid', 'false');
  if (errEl) errEl.hidden = true;

  if (typeof dialog.showModal === 'function') dialog.showModal();
  input.focus();
  input.select();
}

function executeCreateFolderFromDialog() {
  const dialog = document.getElementById('create-folder-dialog');
  const input = document.getElementById('create-folder-name-input');
  const errEl = document.getElementById('create-folder-name-error');
  const isZh = currentLang.startsWith('zh');
  const title = (input?.value || '').trim();

  if (!title) {
    if (errEl) {
      errEl.textContent = isZh ? '请输入文件夹名称。' : 'Please enter a folder name.';
      errEl.hidden = false;
    }
    input?.classList.add('user-invalid-fallback');
    input?.setAttribute('aria-invalid', 'true');
    input?.focus();
    return;
  }

  const ctx = pendingCreateFolderContext || { parentId: '1', moveTargets: [] };
  pendingCreateFolderContext = null;
  dialog?.close('create');

  if (typeof chrome !== 'undefined' && chrome.bookmarks?.create) {
    chrome.bookmarks.create({ parentId: ctx.parentId, title }, createdFolder => {
      if (ctx.moveTargets.length && createdFolder?.id) {
        moveMultipleItems(ctx.moveTargets, createdFolder.id);
      } else {
        loadBookmarksTree();
        showToast(isZh ? `已创建文件夹「${title}」` : `Created folder "${title}"`);
      }
    });
    return;
  }

  const newId = `custom-${Date.now()}`;
  allFolders.push({ id: newId, title, parentId: ctx.parentId });
  if (!foldersCache[ctx.parentId]) foldersCache[ctx.parentId] = [];
  foldersCache[ctx.parentId].push({ id: newId, title, parentId: ctx.parentId });
  foldersCache[newId] = [];
  bookmarksCache[newId] = [];

  if (ctx.moveTargets.length) {
    moveMultipleItems(ctx.moveTargets, newId);
  } else {
    renderSidebar();
    refreshVisualManagementSurface();
    showToast(isZh ? `已创建文件夹「${title}」` : `Created folder "${title}"`);
  }
}

// ================= CanvasTab v2.5 Living Workspace Helpers =================

function getFolderPreviewBookmarks(folderId, maxCount = 4) {
  const result = [];
  const visited = new Set();
  const walk = (id) => {
    if (!id || visited.has(id) || result.length >= maxCount) return;
    visited.add(id);
    const links = bookmarksCache[id] || [];
    for (const item of links) {
      if (result.length >= maxCount) return;
      result.push(item);
    }
    const children = foldersCache[id] || [];
    for (const child of children) {
      if (result.length >= maxCount) return;
      walk(child.id);
    }
  };
  walk(folderId);
  return result;
}

function getCurrentBreadcrumbTrail(targetContainerId) {
  const isZh = currentLang.startsWith('zh');
  const rootTitle = isZh ? '书签栏' : 'Bookmarks';
  if (targetContainerId === 'modal-cards-grid') {
    if (!modalActiveFolderId) return [];
    const chain = [];
    let cur = getFolderById(modalActiveFolderId);
    const guard = new Set();
    while (cur && !guard.has(cur.id)) {
      guard.add(cur.id);
      chain.unshift({ id: cur.id, title: cur.title || rootTitle, isRoot: false });
      cur = cur.parentId && cur.parentId !== '0' ? getFolderById(cur.parentId) : null;
    }
    return chain;
  }
  if (currentMode === 'visual') {
    const chain = [{ id: '', title: rootTitle, isRoot: true }];
    if (visualActiveFolderId) {
      const sub = [];
      let cur = getFolderById(visualActiveFolderId);
      const guard = new Set();
      while (cur && !guard.has(cur.id) && cur.parentId !== '0') {
        guard.add(cur.id);
        sub.unshift({ id: cur.id, title: cur.title || rootTitle, isRoot: false });
        cur = getFolderById(cur.parentId);
      }
      return chain.concat(sub);
    }
    return chain;
  }
  const chain = [];
  let cur = getFolderById(activeFolderId || '1');
  const guard = new Set();
  while (cur && !guard.has(cur.id)) {
    guard.add(cur.id);
    chain.unshift({ id: cur.id, title: cur.title || rootTitle, isRoot: cur.parentId === '0' });
    cur = cur.parentId && cur.parentId !== '0' ? getFolderById(cur.parentId) : null;
  }
  return chain.length ? chain : [{ id: '1', title: rootTitle, isRoot: true }];
}

function bindBreadcrumbInteractions(toolbar, targetContainerId) {
  toolbar.querySelectorAll('.breadcrumb-item:not(.is-current)').forEach(btn => {
    const crumbId = btn.dataset.crumbId;
    const isRoot = btn.dataset.crumbRoot === '1';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (targetContainerId === 'modal-cards-grid') {
        if (crumbId) navigateInsideModal(crumbId, btn.textContent || '');
      } else if (currentMode === 'visual') {
        if (isRoot || !crumbId) loadVisualRootLayer();
        else openVisualFolderInPlace(crumbId);
      } else {
        selectFolder(crumbId || '1');
      }
    });
    btn.addEventListener('dragover', (e) => {
      const targetId = isRoot ? '1' : crumbId;
      if (!targetId) return;
      e.preventDefault();
      btn.classList.add('is-drag-target');
    });
    btn.addEventListener('dragleave', () => btn.classList.remove('is-drag-target'));
    btn.addEventListener('drop', (e) => {
      e.preventDefault();
      btn.classList.remove('is-drag-target');
      const targetId = isRoot ? '1' : crumbId;
      if (!targetId) return;
      const droppedTargets = resolveDroppedTargets(e.dataTransfer);
      activeDragPayload = null;
      if (droppedTargets.length) {
        moveMultipleItems(droppedTargets, targetId);
        return;
      }
      const bookmarkId = e.dataTransfer.getData('bookmarkId');
      const folderId = e.dataTransfer.getData('folderId');
      if (bookmarkId) moveBookmark(bookmarkId, targetId);
      else if (folderId && folderId !== targetId && !isDescendant(folderId, targetId)) {
        moveFolder(folderId, targetId);
      }
    });
  });
}

function syncMobileBatchDock(selectedCount, selectedBookmarksCount) {
  const dock = document.getElementById('mobile-batch-dock');
  if (!dock) return;
  if (!isBatchSelectionMode) {
    dock.setAttribute('hidden', '');
    return;
  }
  const isZh = currentLang.startsWith('zh');
  dock.removeAttribute('hidden');
  dock.innerHTML = `
    <span class="dock-count-badge" aria-label="${isZh ? `已选 ${selectedCount} 项` : `${selectedCount} selected`}">${selectedCount}</span>
    <button type="button" class="dock-action-btn" data-dock-action="rename" ${selectedCount ? '' : 'disabled'}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>
      <span>${isZh ? '改名' : 'Rename'}</span>
    </button>
    <button type="button" class="dock-action-btn" data-dock-action="move" ${selectedCount ? '' : 'disabled'}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><polyline points="12 11 16 14 12 17"/></svg>
      <span>${isZh ? '移动' : 'Move'}</span>
    </button>
    <button type="button" class="dock-action-btn" data-dock-action="open" ${selectedBookmarksCount ? '' : 'disabled'}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
      <span>${isZh ? '打开' : 'Open'}</span>
    </button>
    <button type="button" class="dock-action-btn is-danger" data-dock-action="delete" ${selectedCount ? '' : 'disabled'}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>
      <span>${isZh ? '删除' : 'Delete'}</span>
    </button>
    <button type="button" class="dock-action-btn" data-dock-action="exit">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
      <span>${isZh ? '退出' : 'Exit'}</span>
    </button>
  `;
  dock.onclick = (event) => {
    const action = event.target.closest('[data-dock-action]')?.dataset.dockAction;
    if (!action) return;
    if (action === 'exit') exitBatchSelection();
    else if (action === 'rename') openBatchRenameDialog();
    else if (action === 'move') {
      const targets = getOrderedSelectedTargets();
      if (targets.length) openMoveItemsDialog(targets);
    } else if (action === 'open') handleBatchOpenSelected();
    else if (action === 'delete') handleDeleteSelectedVisualItems();
  };
}

function updateWallpaperManagerPreview() {
  const thumb = document.getElementById('wp-preview-thumb');
  const emptyLabel = document.getElementById('wp-preview-empty-label');
  const titleEl = document.getElementById('wp-preview-title');
  const statsEl = document.getElementById('wp-preview-stats');
  if (!thumb || !titleEl || !statsEl) return;
  const isZh = currentLang.startsWith('zh');
  const hasWp = wallpaperEnabled && customBgList.length > 0;
  const fitMap = {
    cover: isZh ? '填充' : 'Cover',
    contain: isZh ? '适应' : 'Contain',
    repeat: isZh ? '平铺' : 'Tile'
  };
  if (hasWp) {
    const idx = Math.min(currentBgIndex, customBgList.length - 1);
    thumb.style.backgroundImage = `url(${customBgList[idx]})`;
    if (emptyLabel) emptyLabel.style.display = 'none';
    titleEl.textContent = isZh ? `已启用自定义壁纸（${customBgList.length} 张）` : `Custom wallpaper active (${customBgList.length})`;
  } else {
    thumb.style.backgroundImage = 'none';
    if (emptyLabel) {
      emptyLabel.style.display = 'inline';
      emptyLabel.textContent = isZh ? '暂无壁纸' : 'No wallpaper';
    }
    titleEl.textContent = isZh ? '当前未启用自定义壁纸' : 'No custom wallpaper active';
  }
  statsEl.textContent = isZh
    ? `清晰度 ${wallpaperOpacity}% · ${fitMap[wallpaperFit] || fitMap.cover}`
    : `Clarity ${wallpaperOpacity}% · ${fitMap[wallpaperFit] || fitMap.cover}`;
}

function isAdaptiveWallpaperAccentEnabled() {
  return localStorage.getItem('adaptiveWallpaperAccent') === 'true';
}

function applyAdaptiveWallpaperAccent(dataUrl) {
  const toggle = document.getElementById('wp-manager-adaptive-accent-toggle');
  if (toggle) toggle.checked = isAdaptiveWallpaperAccentEnabled();
  if (!dataUrl || !isAdaptiveWallpaperAccentEnabled()) {
    document.body.style.removeProperty('--accent-color');
    document.body.style.removeProperty('--accent-glow');
    return;
  }
  const img = new Image();
  img.onload = () => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 16;
      canvas.height = 16;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, 16, 16);
      const data = ctx.getImageData(0, 0, 16, 16).data;
      let r = 0, g = 0, b = 0, count = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 128) continue;
        r += data[i]; g += data[i + 1]; b += data[i + 2]; count++;
      }
      if (!count) return;
      r = Math.round(r / count); g = Math.round(g / count); b = Math.round(b / count);
      const maxC = Math.max(r, g, b, 1);
      const boost = maxC < 150 ? 150 / maxC : 1;
      const rr = Math.min(240, Math.round(r * boost));
      const gg = Math.min(240, Math.round(g * boost));
      const bb = Math.min(240, Math.round(b * boost));
      document.body.style.setProperty('--accent-color', `rgb(${rr}, ${gg}, ${bb})`);
      document.body.style.setProperty('--accent-glow', `rgba(${rr}, ${gg}, ${bb}, 0.28)`);
    } catch (_) {}
  };
  img.src = dataUrl;
}

function setupLivingCardEffects() {
  if (typeof window === 'undefined' || !window.matchMedia) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (!window.matchMedia('(hover: hover)').matches) return;

  const bindGrid = (gridId) => {
    const grid = document.getElementById(gridId);
    if (!grid || grid.dataset.livingBound === 'true') return;
    grid.dataset.livingBound = 'true';
    grid.addEventListener('pointermove', (e) => {
      const card = e.target.closest('.bookmark-card, .folder-card');
      if (!card || card.classList.contains('is-inline-editing')) return;
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = ((e.clientX - rect.left) / rect.width);
      const y = ((e.clientY - rect.top) / rect.height);
      card.style.setProperty('--pointer-x', `${(x * 100).toFixed(1)}%`);
      card.style.setProperty('--pointer-y', `${(y * 100).toFixed(1)}%`);
      const tiltY = ((x - 0.5) * 3.0).toFixed(2);
      const tiltX = ((0.5 - y) * 3.0).toFixed(2);
      card.style.setProperty('--tilt-x', `${tiltX}deg`);
      card.style.setProperty('--tilt-y', `${tiltY}deg`);
    });
    grid.addEventListener('pointerleave', () => {
      grid.querySelectorAll('.bookmark-card, .folder-card').forEach(c => {
        c.style.setProperty('--tilt-x', '0deg');
        c.style.setProperty('--tilt-y', '0deg');
      });
    });
    grid.addEventListener('pointerout', (e) => {
      const card = e.target.closest('.bookmark-card, .folder-card');
      if (!card || card.contains(e.relatedTarget)) return;
      card.style.setProperty('--tilt-x', '0deg');
      card.style.setProperty('--tilt-y', '0deg');
    });
  };
  bindGrid('cards-grid');
  bindGrid('modal-cards-grid');
}

// ================= Cmd/Ctrl+K 磨砂命令面板 =================
let cmdPaletteItems = [];
let cmdPaletteActiveIdx = 0;

function getCommandPaletteActions() {
  const isZh = currentLang.startsWith('zh');
  return [
    { kind: 'action', id: 'theme-dark', title: isZh ? '切换至暗黑主题' : 'Switch to Dark Theme', sub: isZh ? '外观' : 'Theme', kbd: '', run: () => setTheme('dark') },
    { kind: 'action', id: 'theme-light', title: isZh ? '切换至晨曦浅色主题' : 'Switch to Light Theme', sub: isZh ? '外观' : 'Theme', kbd: '', run: () => setTheme('light') },
    { kind: 'action', id: 'theme-aurora', title: isZh ? '切换至极光主题' : 'Switch to Aurora Theme', sub: isZh ? '外观' : 'Theme', kbd: '', run: () => setTheme('aurora') },
    { kind: 'action', id: 'mode-toggle', title: currentMode === 'visual' ? (isZh ? '切换至极简管理模式' : 'Switch to Manage Mode') : (isZh ? '切换至无界视觉模式' : 'Switch to Visual Mode'), sub: isZh ? '布局' : 'Mode', kbd: '', run: () => setMainMode(currentMode === 'visual' ? 'manage' : 'visual') },
    { kind: 'action', id: 'batch-toggle', title: isBatchSelectionMode ? (isZh ? '退出批量模式' : 'Exit Batch Mode') : (isZh ? '进入批量模式' : 'Enter Batch Mode'), sub: isZh ? '操作' : 'Action', kbd: '⌘B', run: () => isBatchSelectionMode ? exitBatchSelection() : enterBatchSelection() },
    { kind: 'action', id: 'new-folder', title: isZh ? '新建文件夹' : 'New Folder', sub: isZh ? '操作' : 'Action', kbd: '', run: () => document.getElementById('add-folder-global-btn')?.click() },
    { kind: 'action', id: 'open-drawer', title: isZh ? '打开控制中心' : 'Open Control Center', sub: isZh ? '设置' : 'Settings', kbd: '', run: () => openControlDrawer() },
    { kind: 'action', id: 'open-wp', title: isZh ? '打开壁纸库管理' : 'Open Wallpaper Gallery', sub: isZh ? '设置' : 'Settings', kbd: '', run: () => document.getElementById('drawer-bg-manage-btn')?.click() }
  ];
}

function renderCommandPaletteResults(rawQuery = '') {
  const container = document.getElementById('cmd-palette-results');
  if (!container) return;
  const q = rawQuery.trim().toLowerCase();
  const isZh = currentLang.startsWith('zh');
  const allBookmarks = bookmarksCache['all'] || [];
  const matchedBookmarks = allBookmarks
    .filter(b => !q || (b.title || '').toLowerCase().includes(q) || (b.url || '').toLowerCase().includes(q))
    .slice(0, q ? 8 : 5)
    .map(b => ({ kind: 'bookmark', title: b.title || b.url, sub: getBookmarkHostname(b.url) || b.url, url: b.url, bookmark: b }));
  const matchedActions = getCommandPaletteActions()
    .filter(a => !q || a.title.toLowerCase().includes(q) || a.sub.toLowerCase().includes(q));

  cmdPaletteItems = [...matchedBookmarks, ...matchedActions];
  cmdPaletteActiveIdx = 0;

  if (!cmdPaletteItems.length) {
    container.innerHTML = `<div class="cmd-palette-empty">${isZh ? '未找到匹配的书签或命令' : 'No matching bookmarks or commands'}</div>`;
    return;
  }

  let html = '';
  let idx = 0;
  if (matchedBookmarks.length) {
    html += `<div class="cmd-palette-group-label">${isZh ? '书签' : 'Bookmarks'}</div>`;
    for (const item of matchedBookmarks) {
      const fUrl = getBookmarkFaviconUrl(item.url, item.sub);
      const ch = escapeHtml((item.title || '?').charAt(0).toUpperCase());
      html += `<button type="button" class="cmd-palette-item ${idx === 0 ? 'is-active' : ''}" role="option" data-cmd-idx="${idx}">
        <span class="cmd-palette-item-icon"><img src="${fUrl}" data-fallback-display="inline" alt=""><span style="display:none;font-size:11px;font-weight:700;">${ch}</span></span>
        <span class="cmd-palette-item-main"><span class="cmd-palette-item-title">${escapeHtml(item.title)}</span><span class="cmd-palette-item-sub">${escapeHtml(item.sub)}</span></span>
      </button>`;
      idx++;
    }
  }
  if (matchedActions.length) {
    html += `<div class="cmd-palette-group-label">${isZh ? '快捷操作' : 'Quick Actions'}</div>`;
    for (const item of matchedActions) {
      html += `<button type="button" class="cmd-palette-item ${idx === 0 ? 'is-active' : ''}" role="option" data-cmd-idx="${idx}">
        <span class="cmd-palette-item-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg></span>
        <span class="cmd-palette-item-main"><span class="cmd-palette-item-title">${escapeHtml(item.title)}</span><span class="cmd-palette-item-sub">${escapeHtml(item.sub)}</span></span>
        ${item.kbd ? `<kbd class="cmd-palette-item-kbd">${escapeHtml(item.kbd)}</kbd>` : ''}
      </button>`;
      idx++;
    }
  }
  container.innerHTML = html;
}

function executeCommandPaletteItem(idx) {
  const item = cmdPaletteItems[idx];
  if (!item) return;
  closeCommandPalette();
  if (item.kind === 'bookmark' && item.url) {
    recordRecentVisit(item.bookmark);
    window.open(item.url, '_blank', 'noopener');
  } else if (typeof item.run === 'function') {
    item.run();
  }
}

function openCommandPalette() {
  const dialog = document.getElementById('command-palette-dialog');
  const input = document.getElementById('cmd-palette-input');
  if (!dialog || !input) return;
  input.value = '';
  renderCommandPaletteResults('');
  if (typeof dialog.showModal === 'function') {
    if (!dialog.open) dialog.showModal();
  } else {
    dialog.setAttribute('open', '');
  }
  requestAnimationFrame(() => input.focus());
}

function closeCommandPalette() {
  const dialog = document.getElementById('command-palette-dialog');
  if (!dialog) return;
  if (typeof dialog.close === 'function' && dialog.open) dialog.close();
  else dialog.removeAttribute('open');
}

function setupV25Enhancements() {
  setupLivingCardEffects();
  updateWallpaperManagerPreview();

  const dialog = document.getElementById('command-palette-dialog');
  const input = document.getElementById('cmd-palette-input');
  const results = document.getElementById('cmd-palette-results');
  const triggers = ['cmd-k-trigger-btn', 'search-cmd-k-btn'];
  triggers.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); openCommandPalette(); });
  });

  const quickUploadBtn = document.getElementById('wp-manager-quick-upload-btn');
  if (quickUploadBtn) {
    quickUploadBtn.addEventListener('click', () => document.getElementById('drawer-bg-file-inputs')?.click());
  }

  const adaptiveToggle = document.getElementById('wp-manager-adaptive-accent-toggle');
  if (adaptiveToggle) {
    adaptiveToggle.checked = isAdaptiveWallpaperAccentEnabled();
    adaptiveToggle.addEventListener('change', () => {
      localStorage.setItem('adaptiveWallpaperAccent', String(adaptiveToggle.checked));
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.set({ adaptiveWallpaperAccent: adaptiveToggle.checked });
      }
      const hasWp = wallpaperEnabled && customBgList.length > 0;
      applyAdaptiveWallpaperAccent(hasWp ? customBgList[Math.min(currentBgIndex, customBgList.length - 1)] : null);
    });
  }

  if (input && results) {
    input.addEventListener('input', () => renderCommandPaletteResults(input.value));
    input.addEventListener('keydown', (e) => {
      const items = results.querySelectorAll('.cmd-palette-item');
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        cmdPaletteActiveIdx = (cmdPaletteActiveIdx + 1) % items.length;
        items.forEach((el, i) => el.classList.toggle('is-active', i === cmdPaletteActiveIdx));
        items[cmdPaletteActiveIdx].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        cmdPaletteActiveIdx = (cmdPaletteActiveIdx - 1 + items.length) % items.length;
        items.forEach((el, i) => el.classList.toggle('is-active', i === cmdPaletteActiveIdx));
        items[cmdPaletteActiveIdx].scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter') {
        e.preventDefault();
        executeCommandPaletteItem(cmdPaletteActiveIdx);
      }
    });
    results.addEventListener('click', (e) => {
      const btn = e.target.closest('.cmd-palette-item');
      if (!btn) return;
      executeCommandPaletteItem(Number(btn.dataset.cmdIdx));
    });
  }

  if (dialog) {
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) closeCommandPalette();
    });
  }

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (dialog && dialog.open) closeCommandPalette();
      else openCommandPalette();
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupV25Enhancements);
} else {
  setupV25Enhancements();
}

// ================= CanvasTab v2.5.0 Fluid Motion Engine =================

let lastPointerCoords = { x: window.innerWidth - 40, y: 80 };
document.addEventListener('pointerdown', (e) => {
  if (typeof e.clientX === 'number') {
    lastPointerCoords = { x: e.clientX, y: e.clientY };
  }
}, { capture: true, passive: true });

function runFlipLayout(container, mutateFn, durationMs = 320) {
  if (!container) {
    mutateFn();
    return;
  }
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const items = reduced ? [] : Array.from(container.children).slice(0, 48).filter(el => el.nodeType === 1);
  const firstRects = new Map();
  for (const el of items) {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0) firstRects.set(el, r);
  }

  mutateFn();
  if (reduced || !firstRects.size) return;

  const moving = [];
  for (const [el, first] of firstRects.entries()) {
    if (!el.isConnected) continue;
    const last = el.getBoundingClientRect();
    if (!last.width || !last.height) continue;
    const dx = first.left - last.left;
    const dy = first.top - last.top;
    const sx = first.width / last.width;
    const sy = first.height / last.height;
    if (Math.abs(dx) < 0.8 && Math.abs(dy) < 0.8 && Math.abs(sx - 1) < 0.02 && Math.abs(sy - 1) < 0.02) continue;
    el.style.transformOrigin = 'top left';
    el.style.transition = 'none';
    el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`;
    moving.push(el);
  }
  if (!moving.length) return;

  // Force single layout read then animate smoothly to final positions
  container.getBoundingClientRect();
  requestAnimationFrame(() => {
    for (const el of moving) {
      el.style.transition = `transform ${durationMs}ms cubic-bezier(0.22, 1, 0.36, 1)`;
      el.style.transform = '';
      const cleanup = () => {
        el.style.transition = '';
        el.style.transformOrigin = '';
        el.removeEventListener('transitionend', cleanup);
      };
      el.addEventListener('transitionend', cleanup);
      window.setTimeout(cleanup, durationMs + 60);
    }
  });
}

function runDirectionalViewTransition(dir, mutateFn) {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canVt = typeof document.startViewTransition === 'function' && !reduced && !activeDragPayload;
  if (!canVt) {
    mutateFn();
    return;
  }
  const root = document.documentElement;
  root.dataset.vtKind = 'nav';
  root.dataset.navDir = dir || 'lateral';
  try {
    const vt = document.startViewTransition(() => mutateFn());
    vt.finished.finally(() => {
      if (root.dataset.vtKind === 'nav') {
        delete root.dataset.vtKind;
        delete root.dataset.navDir;
      }
    });
  } catch (_) {
    delete root.dataset.vtKind;
    delete root.dataset.navDir;
    mutateFn();
  }
}

function navigateUpOneFolder() {
  const modalOverlay = document.getElementById('folder-modal-overlay');
  if (modalOverlay?.classList.contains('active') && modalActiveFolderId) {
    if (modalActiveFolderId !== modalRootFolderId) handleModalBack();
    return;
  }
  if (currentMode === 'visual' && visualActiveFolderId) {
    const cur = getFolderById(visualActiveFolderId);
    const parentId = cur?.parentId;
    if (!parentId || ['0', '1', '2', '3', 'root'].includes(parentId)) {
      runDirectionalViewTransition('back', () => loadVisualRootLayer());
    } else {
      runDirectionalViewTransition('back', () => openVisualFolderInPlace(parentId));
    }
  } else if (currentMode === 'manage' && activeFolderId && !['1', '2', '3', '0', 'root'].includes(activeFolderId)) {
    const cur = getFolderById(activeFolderId);
    if (cur?.parentId) runDirectionalViewTransition('back', () => selectFolder(cur.parentId));
  }
}

function setupV251ControlsAndShortcuts() {
  const quickThemeBtn = document.getElementById('quick-theme-toggle-btn');
  if (quickThemeBtn && quickThemeBtn.dataset.bound !== 'true') {
    quickThemeBtn.dataset.bound = 'true';
    quickThemeBtn.addEventListener('click', (e) => {
      const currentApplied = document.body.getAttribute('data-theme');
      const next = currentApplied === 'light' ? 'dark' : 'light';
      setTheme(next, e);
    });
  }

  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    const typing = tag === 'input' || tag === 'textarea' || tag === 'select' || (e.target && e.target.isContentEditable);
    if (typing) return;
    if (document.querySelector('dialog[open]')) return;

    if (e.altKey && !e.ctrlKey && !e.metaKey) {
      if (e.key === '1') { e.preventDefault(); setViewMode('card'); }
      else if (e.key === '2') { e.preventDefault(); setViewMode('list'); }
      else if (e.key === '3') { e.preventDefault(); setViewMode('icon'); }
      else if (e.key.toLowerCase() === 't') {
        e.preventDefault();
        const next = document.body.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        const btn = document.getElementById('quick-theme-toggle-btn');
        setTheme(next, btn ? { currentTarget: btn } : null);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        navigateUpOneFolder();
      }
    } else if (e.key === 'Backspace' && !e.altKey && !e.ctrlKey && !e.metaKey) {
      navigateUpOneFolder();
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', setupV251ControlsAndShortcuts);
} else {
  setupV251ControlsAndShortcuts();
}

// CSP-safe capturing image error delegation (replaces inline onerror= handlers in MV3)
document.addEventListener('error', (event) => {
  const img = event.target;
  if (!img || img.tagName !== 'IMG' || !img.dataset || !img.dataset.fallbackDisplay) return;
  img.style.display = 'none';
  const fallback = img.nextElementSibling;
  if (fallback) fallback.style.display = img.dataset.fallbackDisplay;
}, true);
