/* ==========================================================================
   Albumme GPS — Interactive Controller + 3D Skeuomorphic Glassmorphism Icons
   ========================================================================== */

// ==========================================================================
// 3D SKEUOMORPHIC GLOSSY GLASSMORPHISM ICON LIBRARY (Vector SVG, Offline Ready)
// ==========================================================================
const ICONS_3D = {
  // 1. 3D Royal Blue Glossy GPS Pin
  gps: `
    <svg viewBox="0 0 64 64" fill="none">
      <ellipse cx="32" cy="59" rx="11" ry="3.2" fill="rgba(15,23,42,0.28)"/>
      <path d="M32 5C19.85 5 10 14.6 10 26.5C10 41.2 28.4 55.2 30.8 57C31.5 57.5 32.5 57.5 33.2 57C35.6 55.2 54 41.2 54 26.5C54 14.6 44.15 5 32 5Z" fill="url(#g-blue-3d)"/>
      <path d="M32 6.5C20.7 6.5 11.5 15.4 11.5 26.5C11.5 39.8 27.6 52.8 32 56C36.4 52.8 52.5 39.8 52.5 26.5C52.5 15.4 43.3 6.5 32 6.5Z" stroke="rgba(255,255,255,0.55)" stroke-width="1.4"/>
      <circle cx="32" cy="26" r="11" fill="#0F172A" fill-opacity="0.25"/>
      <circle cx="32" cy="26" r="9.2" fill="#F8FAFC"/>
      <circle cx="32" cy="26" r="9.2" stroke="url(#g-metal-rim)" stroke-width="2"/>
      <path d="M16 18C18.5 11.5 24.8 8 32 8C37.5 8 42.2 10.2 45.5 13.8C41 11.5 35.8 10.8 30.5 11.5C23.5 12.4 19 15.2 16 18Z" fill="url(#g-glass-sheen)"/>
    </svg>`,

  // 2. 3D Glass Map Overview Icon
  map: `
    <svg viewBox="0 0 64 64" fill="none">
      <rect x="6" y="6" width="52" height="52" rx="14" fill="#F8FAFC" stroke="url(#g-metal-rim)" stroke-width="2"/>
      <clipPath id="map-clip"><rect x="7" y="7" width="50" height="50" rx="13"/></clipPath>
      <g clip-path="url(#map-clip)">
        <path d="M7 7H30V32H7V7Z" fill="#4ADE80"/>
        <path d="M34 7H57V46L34 30V7Z" fill="#22C55E"/>
        <circle cx="51" cy="13" r="10" stroke="rgba(255,255,255,0.65)" stroke-width="3.5" fill="none"/>
        <path d="M7 34L26 42V57H7V34Z" fill="#F472B6"/>
        <path d="M28 43L57 52V57H28V43Z" fill="#FACC15"/>
        <rect x="24" y="7" width="8" height="32" fill="url(#g-blue-3d)"/>
        <path d="M7 28L57 47" stroke="#FFFFFF" stroke-width="6"/>
      </g>
      <rect x="7" y="7" width="50" height="25" rx="12" fill="url(#g-glass-sheen)"/>
      <circle cx="28" cy="39" r="14.5" fill="rgba(15,23,42,0.22)"/>
      <circle cx="28" cy="38" r="13.5" fill="#FFFFFF" stroke="url(#g-metal-rim)" stroke-width="1.5"/>
      <circle cx="28" cy="38" r="10.2" fill="url(#g-blue-3d)"/>
      <path d="M28 31.5L33 43.5L28 41L23 43.5L28 31.5Z" fill="#FFFFFF"/>
    </svg>`,

  // 3. 3D Translucent Glass Gallery Icon
  gallery: `
    <svg viewBox="0 0 64 64" fill="none">
      <rect x="7" y="13" width="42" height="42" rx="11" fill="url(#g-silver-glass)" stroke="rgba(255,255,255,0.75)" stroke-width="1.5"/>
      <rect x="14" y="8" width="43" height="43" rx="11" fill="url(#g-blue-glass)" stroke="rgba(255,255,255,0.8)" stroke-width="1.6"/>
      <clipPath id="gal-clip"><rect x="15" y="9" width="41" height="41" rx="10"/></clipPath>
      <g clip-path="url(#gal-clip)">
        <circle cx="34" cy="21" r="5.5" fill="#FFFFFF"/>
        <path d="M14 40L25 28L35 38L14 50V40Z" fill="#F8FAFC" fill-opacity="0.92"/>
        <path d="M22 50L41 30L57 45V50H22Z" fill="#1E3A8A" fill-opacity="0.88"/>
        <path d="M14 8H57V26C43 22 27 25 14 31V8Z" fill="url(#g-glass-sheen)"/>
      </g>
    </svg>`,

  // 4. 3D Glossy Share Arrow over Frosted Glass Tile
  share: `
    <svg viewBox="0 0 64 64" fill="none">
      <rect x="7" y="14" width="42" height="42" rx="12" fill="url(#g-silver-glass)" stroke="rgba(255,255,255,0.85)" stroke-width="1.6"/>
      <path d="M22 46C20.5 31 28.5 22 41 21V13.5C41 11.8 43 10.9 44.3 12L57.5 23.5C58.5 24.4 58.5 25.9 57.5 26.8L44.3 38.3C43 39.4 41 38.5 41 36.8V29.5C32.5 29.8 27 34.5 24.8 46.3C24.5 47.8 22.2 47.6 22 46Z" fill="url(#g-blue-3d)" stroke="rgba(255,255,255,0.75)" stroke-width="1.5"/>
      <path d="M42.2 14.5L54.2 24.8C47 23.2 35 23.5 26.5 31C29.5 24.5 35.5 22 42.2 21.8V14.5Z" fill="url(#g-glass-sheen)"/>
    </svg>`,

  // 5A. 3D Smart Glass Trash Can (EMPTY STATE)
  trash_empty: `
    <svg viewBox="0 0 64 64" fill="none">
      <ellipse cx="32" cy="57" rx="15" ry="3.5" fill="rgba(15,23,42,0.22)"/>
      <path d="M17 13L21 53C21.3 55.5 26.2 57.5 32 57.5C37.8 57.5 42.7 55.5 43 53L47 13H17Z" fill="url(#g-silver-glass)" fill-opacity="0.45" stroke="rgba(255,255,255,0.85)" stroke-width="1.5"/>
      <path d="M20.5 51L21 54C21.3 56.2 26.2 58 32 58C37.8 58 42.7 56.2 43 54L43.5 51C42.5 53.2 37.6 54.8 32 54.8C26.4 54.8 21.5 53.2 20.5 51Z" fill="url(#g-metal-rim)"/>
      <ellipse cx="32" cy="13" rx="16.5" ry="4.5" fill="#94A3B8" stroke="url(#g-metal-rim)" stroke-width="2.2"/>
      <ellipse cx="32" cy="13" rx="14" ry="3" fill="#475569" fill-opacity="0.45"/>
      <!-- 3D Blue Recycle Emblem -->
      <path d="M32 25L36.5 32H33.5L32 29.5L30.5 32H27.5L32 25ZM25 36.5L28.5 31L31 32.5L28.5 36.5H31.5L27 41.5L23.5 36.5H25ZM39 36.5H40.5L37 41.5L32.5 36.5H35.5L33 32.5L35.5 31L39 36.5Z" fill="url(#g-blue-3d)"/>
      <path d="M19 16L22.5 50H26L23 16H19Z" fill="url(#g-glass-sheen)"/>
    </svg>`,

  // 5B. 3D Smart Glass Trash Can (FULL WITH CRUMPLED PAPER)
  trash_full: `
    <svg viewBox="0 0 64 64" fill="none">
      <ellipse cx="32" cy="57" rx="15" ry="3.5" fill="rgba(15,23,42,0.25)"/>
      <!-- Crumpled Paper Balls Inside Glass -->
      <polygon points="21,15 28,9 35,14 42,10 45,18 41,28 43,40 38,51 26,52 21,42 23,28" fill="#F1F5F9" stroke="#CBD5E1" stroke-width="1"/>
      <polygon points="24,18 32,14 39,21 35,31 26,29" fill="#E2E8F0"/>
      <polygon points="26,33 36,30 40,42 30,48 23,41" fill="#DBEAFE"/>
      <polygon points="31,20 41,17 42,27 34,28" fill="#FFFFFF"/>
      <!-- Translucent Glass Wall Over Paper -->
      <path d="M17 13L21 53C21.3 55.5 26.2 57.5 32 57.5C37.8 57.5 42.7 55.5 43 53L47 13H17Z" fill="url(#g-silver-glass)" fill-opacity="0.32" stroke="rgba(255,255,255,0.9)" stroke-width="1.6"/>
      <path d="M20.5 51L21 54C21.3 56.2 26.2 58 32 58C37.8 58 42.7 56.2 43 54L43.5 51C42.5 53.2 37.6 54.8 32 54.8C26.4 54.8 21.5 53.2 20.5 51Z" fill="url(#g-metal-rim)"/>
      <ellipse cx="32" cy="13" rx="16.5" ry="4.5" fill="none" stroke="url(#g-metal-rim)" stroke-width="2.4"/>
      <!-- 3D Blue Recycle Emblem -->
      <path d="M32 25L36.5 32H33.5L32 29.5L30.5 32H27.5L32 25ZM25 36.5L28.5 31L31 32.5L28.5 36.5H31.5L27 41.5L23.5 36.5H25ZM39 36.5H40.5L37 41.5L32.5 36.5H35.5L33 32.5L35.5 31L39 36.5Z" fill="url(#g-blue-3d)"/>
      <path d="M19 16L22.5 50H26L23 16H19Z" fill="url(#g-glass-sheen)"/>
    </svg>`,

  // 6. 3D Skeuomorphic Glossy Glass Folder (Frosted Silver Back + Royal Blue Glass Front)
  folder: `
    <svg viewBox="0 0 64 64" fill="none">
      <ellipse cx="32" cy="56" rx="22" ry="3.5" fill="rgba(15,23,42,0.22)"/>
      <!-- Back Frosted Silver Plate with Tab -->
      <path d="M9 17C9 13.7 11.7 11 15 11H24.5C26.3 11 28 11.8 29.1 13.2L31.5 16H51C54.3 16 57 18.7 57 22V47C57 50.3 54.3 53 51 53H15C11.7 53 9 50.3 9 47V17Z" fill="url(#g-silver-glass)" stroke="rgba(255,255,255,0.85)" stroke-width="1.6"/>
      <!-- Front Royal Blue Translucent Glass Pocket -->
      <path d="M12 24C12 21.2 14.2 19 17 19H53C55.8 19 58 21.2 58 24V47C58 50.3 55.3 53 52 53H16C13.8 53 12 51.2 12 49V24Z" fill="url(#g-blue-glass)" stroke="rgba(255,255,255,0.85)" stroke-width="1.6"/>
      <!-- Diagonal Specular Glass Reflection -->
      <path d="M13 20H37L48 52H16C14.3 52 13 50.7 13 49V20Z" fill="url(#g-glass-sheen)"/>
    </svg>`,

  // 7. 3D Glassmorphism Camera (Frosted Silver Top + Blue Glass Body + Optical Lens)
  camera: `
    <svg viewBox="0 0 64 64" fill="none">
      <ellipse cx="32" cy="56" rx="22" ry="3.5" fill="rgba(15,23,42,0.25)"/>
      <!-- Shutter Buttons -->
      <rect x="13" y="11" width="7" height="5" rx="2" fill="url(#g-metal-rim)"/>
      <rect x="22" y="10" width="8" height="6" rx="2.5" fill="url(#g-blue-3d)" stroke="rgba(255,255,255,0.7)" stroke-width="1"/>
      <!-- Frosted Silver-Glass Camera Body -->
      <path d="M8 21C8 17.7 10.7 15 14 15H22L25 11H39L42 15H50C53.3 15 56 17.7 56 21V46C56 49.3 53.3 52 50 52H14C10.7 52 8 49.3 8 46V21Z" fill="url(#g-silver-glass)" stroke="rgba(255,255,255,0.9)" stroke-width="1.6"/>
      <!-- Royal Blue Glossy Glass Lower Shell -->
      <rect x="9" y="25" width="46" height="26" rx="7" fill="url(#g-blue-glass)" stroke="rgba(255,255,255,0.65)" stroke-width="1.2"/>
      <!-- Flash Window -->
      <rect x="44" y="18" width="8" height="5" rx="1.5" fill="#F8FAFC" stroke="#94A3B8" stroke-width="1"/>
      <!-- Multi-ring 3D Glass Lens -->
      <circle cx="33" cy="36" r="14.5" fill="rgba(15,23,42,0.35)"/>
      <circle cx="33" cy="35" r="13.5" fill="url(#g-metal-rim)" stroke="rgba(255,255,255,0.9)" stroke-width="1.4"/>
      <circle cx="33" cy="35" r="10.5" fill="url(#g-blue-3d)"/>
      <circle cx="33" cy="35" r="8" fill="url(#g-lens-glass)" stroke="#93C5FD" stroke-width="1.2"/>
      <!-- Lens Optical Reflections -->
      <ellipse cx="30" cy="31.5" rx="3.2" ry="1.8" transform="rotate(-28 30 31.5)" fill="#FFFFFF" fill-opacity="0.82"/>
      <circle cx="36.5" cy="38.5" r="1.4" fill="#38BDF8" fill-opacity="0.85"/>
    </svg>`,

  // 8. 3D Luxury Blue Glass & Silver Fountain Pen (Replaces Pencil)
  pen: `
    <svg viewBox="0 0 64 64" fill="none">
      <g transform="rotate(42 32 32)">
        <!-- Cap & Barrel in Translucent Royal Blue Glass -->
        <rect x="25" y="6" width="14" height="22" rx="5" fill="url(#g-blue-glass)" stroke="rgba(255,255,255,0.85)" stroke-width="1.4"/>
        <!-- Silver Metallic Clip -->
        <rect x="36" y="9" width="3.2" height="15" rx="1.6" fill="url(#g-metal-rim)"/>
        <!-- Center Silver Rings -->
        <rect x="24.5" y="27" width="15" height="4.5" rx="1.5" fill="url(#g-metal-rim)"/>
        <!-- Lower Barrel -->
        <rect x="26" y="31.5" width="12" height="12" rx="2" fill="url(#g-blue-glass)" stroke="rgba(255,255,255,0.75)" stroke-width="1.2"/>
        <!-- Grip Ring -->
        <rect x="26.5" y="43" width="11" height="3.5" rx="1" fill="url(#g-metal-rim)"/>
        <!-- Silver Fountain Pen Nib -->
        <path d="M27.5 46.5H36.5L35 54L32 59.5L29 54L27.5 46.5Z" fill="url(#g-metal-rim)" stroke="#64748B" stroke-width="0.9"/>
        <line x1="32" y1="52" x2="32" y2="59" stroke="#334155" stroke-width="1.1"/>
        <circle cx="32" cy="51.5" r="1.2" fill="#1E3A8A"/>
        <!-- Specular Highlight along Barrel -->
        <rect x="28" y="8" width="2.8" height="33" rx="1.4" fill="url(#g-glass-sheen)"/>
      </g>
    </svg>`,

  // 9. 3D Glossy Search Magnifier
  search: `
    <svg viewBox="0 0 64 64" fill="none">
      <path d="M40 40L54 54" stroke="url(#g-blue-3d)" stroke-width="7.5" stroke-linecap="round"/>
      <path d="M40 40L54 54" stroke="rgba(255,255,255,0.45)" stroke-width="2" stroke-linecap="round"/>
      <circle cx="27" cy="27" r="17" fill="url(#g-blue-glass)" fill-opacity="0.32" stroke="url(#g-metal-rim)" stroke-width="4.5"/>
      <circle cx="27" cy="27" r="14.5" stroke="url(#g-blue-3d)" stroke-width="2"/>
      <path d="M17 21C19 16 23.5 13.5 29 14C24.5 15.5 20.5 18.5 18.5 23.5L17 21Z" fill="#FFFFFF" fill-opacity="0.85"/>
    </svg>`,

  // 10. 3D Glossy Backup / Save Drive
  backup: `
    <svg viewBox="0 0 64 64" fill="none">
      <path d="M11 15C11 11.7 13.7 9 17 9H43L53 19V49C53 52.3 50.3 55 47 55H17C13.7 55 11 52.3 11 49V15Z" fill="url(#g-blue-glass)" stroke="rgba(255,255,255,0.85)" stroke-width="1.6"/>
      <rect x="19" y="9" width="21" height="14" rx="2.5" fill="url(#g-metal-rim)"/>
      <rect x="33" y="11.5" width="4.5" height="9" rx="1" fill="#1E3A8A"/>
      <rect x="18" y="32" width="28" height="23" rx="3" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.2"/>
      <line x1="23" y1="39" x2="41" y2="39" stroke="#3B82F6" stroke-width="2.4" stroke-linecap="round"/>
      <line x1="23" y1="45" x2="36" y2="45" stroke="#94A3B8" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M12 10H42L52 20V28C38 23 23 25 12 31V10Z" fill="url(#g-glass-sheen)"/>
    </svg>`
};

function renderIconHtml(name, size = 24) {
  const svg = ICONS_3D[name] || ICONS_3D.gps;
  return `<span class="ico-3d" style="width:${size}px; height:${size}px;">${svg}</span>`;
}

function hydrateStaticIcons() {
  document.querySelectorAll('[data-icon]').forEach(el => {
    const name = el.getAttribute('data-icon');
    const size = parseInt(el.getAttribute('data-size') || '24', 10);
    el.innerHTML = renderIconHtml(name, size);
  });
}

// ==========================================================================
// Native Android Bridge Adapter (Connect Kotlin @JavascriptInterface here)
// ==========================================================================
// General share only: comment, when it was taken, map link.
const generalShareMessage = (p) => [
  (p.comment || '').trim(),
  p.dateLabel ? `ถ่ายเมื่อ ${p.dateLabel} เวลา ${p.timeLabel || ''}`.trim() : '',
  p.lat != null && p.lng != null ? `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}` : '',
].filter(Boolean).join('\n\n');

// ["สส.2021","เสาไฟ"] = main album, then sub album (used for Pictures folders and file names)
function albumNamePath(albumId) {
  const names = [];
  for (let a = state.albums.find(x => x.id === albumId); a; a = state.albums.find(x => x.id === a.parentId)) names.unshift(a.name);
  return names;
}

// "embed comment under the photo" for shared copies; off at every app start, the originals are never changed
function setEmbed(v) {
  state.embedComment = !!v;
  document.querySelectorAll('.embed-cb').forEach(c => { c.checked = state.embedComment; });
}

const AndroidBridge = {
  takePhoto: (albumId) => {
    if (nativeNotReady('takePhoto')) return showToast('ฟีเจอร์นี้จะเพิ่มในขั้นถัดไป');
    if (window.AndroidNative && window.AndroidNative.takePhoto) {
      window.AndroidNative.takePhoto(albumId, JSON.stringify(albumNamePath(albumId)));
    } else {
      simulateAddPhoto(albumId, true);
    }
  },
  pickGallery: (albumId) => {
    if (nativeNotReady('pickGallery')) return showToast('ฟีเจอร์นี้จะเพิ่มในขั้นถัดไป');
    if (window.AndroidNative && window.AndroidNative.pickGallery) {
      window.AndroidNative.pickGallery(albumId);
    } else {
      simulateAddPhoto(albumId, false);
    }
  },
  // Same behaviour as Albummy v1.1.8: system chooser, image(s) + comment + Google Maps link.
  shareGeneral: (photoIds, single) => {
    if (nativeNotReady('share')) return showToast('ฟีเจอร์แชร์ใช้ได้เฉพาะในแอพบนมือถือ');
    if (!window.AndroidNative) return showToast('(เดโม) เปิดเมนูแชร์ของระบบ');
    const photos = photoIds.map(id => state.photos.find(p => p.id === id)).filter(Boolean);
    if (!photos.length) return;
    if (!isPremium() && photos.some(p => isLocked(p.albumId))) return limitHit('LIMIT_LOCKED');
    const albumName = (state.albums.find(a => a.id === photos[0].albumId) || {}).name || 'photo';
    const message = single
      ? generalShareMessage(photos[0])
      : photos.map((p, i) => [`รูปที่ ${i + 1}`, generalShareMessage(p)].filter(Boolean).join('\n')).join('\n\n');
    window.AndroidNative.share(JSON.stringify({
      mode: 'send', albumName, message, paths: photos.map(p => p.path),
      embed: !!state.embedComment, comments: photos.map(p => p.comment || ''),
      title: single ? 'แชร์รูป คอมเมนต์ และตำแหน่ง' : albumName,
    }));
  },
  // mode 'image_only' = picture only as JPEG, 'text' = comment + location link only
  shareLine: (photoId, mode) => {
    if (nativeNotReady('share')) return showToast('ฟีเจอร์แชร์ใช้ได้เฉพาะในแอพบนมือถือ');
    if (!window.AndroidNative) return showToast('(เดโม) เปิดเมนูแชร์ของระบบ');
    const photo = state.photos.find(p => p.id === photoId);
    if (!photo) return;
    if (!isPremium() && isLocked(photo.albumId)) return limitHit('LIMIT_LOCKED');
    const albumName = (state.albums.find(a => a.id === photo.albumId) || {}).name || 'photo';
    if (mode === 'text') {
      const message = generalShareMessage(photo);
      if (!(photo.comment || '').trim() && photo.lat == null) return showToast('รูปนี้ยังไม่มีคอมเมนต์และตำแหน่ง GPS');
      window.AndroidNative.share(JSON.stringify({ mode: 'text', albumName, message, title: 'เลือก LINE ที่ต้องการ' }));
    } else {
      window.AndroidNative.share(JSON.stringify({ mode: 'lineImage', albumName, paths: [photo.path], embed: !!state.embedComment, comments: [photo.comment || ''], title: 'เลือกรูปแบบ LINE ที่ต้องการ' }));
    }
  },
  openGoogleMaps: (lat, lng) => {
    const url = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    if (window.AndroidNative && window.AndroidNative.openExternalUrl) {
      window.AndroidNative.openExternalUrl(url);
    } else {
      window.open(url, '_blank');
    }
  }
};

// ==========================================================================
// Native storage (Tauri + Rust core). In a plain browser `__TAURI__` is missing,
// so the sample data below stays in memory and the UI works as a demo.
const tauri = window.__TAURI__;
const nativeNotReady = (method) => tauri && !(window.AndroidNative && window.AndroidNative[method]);

function rerender() {
  const fn = { 'screen-home': renderHome, 'screen-album': renderAlbumDetail, 'screen-trash': renderTrash, 'screen-search': renderGlobalSearch }[state.currentScreen];
  if (fn) fn();
}

// Grid tiles show a small thumbnail (made by Kotlin, photos/thumbs/<file>.jpg); until it exists the original is the fallback.
const thumbImg = (p, extra = '') => `<img src="${p.thumb}" ${extra} alt="" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${p.src}'" />`;
const thumbsAsked = new Set();
let thumbTimer = null;
function queueThumbs() {
  clearTimeout(thumbTimer);
  thumbTimer = setTimeout(() => {
    const todo = state.photos.map(p => p.path).filter(x => x && !thumbsAsked.has(x));
    todo.forEach(x => thumbsAsked.add(x));
    try { if (todo.length && window.AndroidNative && window.AndroidNative.makeThumbs) window.AndroidNative.makeThumbs(JSON.stringify(todo)); } catch (_) {}
  }, 400);
}

function applySnapshot(snap) {
  state.albums = snap.albums;
  state.locked = new Set(snap.locked || []);
  state.photos = snap.photos.map(p => ({ ...p, src: tauri.core.convertFileSrc(p.path), thumb: tauri.core.convertFileSrc(String(p.path).replace(/([^/\\]+)$/, 'thumbs/$1.jpg')) }));
  rerender();
  queueThumbs();
}

// Screens update optimistically, then this replaces the state with the saved truth
// (or reloads it if the change failed).
async function native(cmd, args = {}) {
  if (!tauri) return;
  try {
    applySnapshot(await tauri.core.invoke(cmd, args));
  } catch (e) {
    if (!limitHit(e)) showToast(String(e));
    try { applySnapshot(await tauri.core.invoke('load')); } catch (_) { /* keep what is on screen */ }
  }
}


// ---- Premium (free plan: 3 main albums, 30 photos per album; Rust enforces it too) ----
// Sold outside Google Play: pay by PromptPay QR, seller sends a code bound to this device, user pastes it here.
const FREE_MAIN_ALBUMS = 3, FREE_PHOTOS = 30, FREE_SUB_ALBUMS = 3, FOREVER = 4102444800000;
const PLANS = [
  { id: 'premium_14d', name: 'รายสัปดาห์', note: '14 วัน', price: 33 },
  { id: 'premium_30d', name: 'รายเดือน', note: '30 วัน', price: 60 },
  { id: 'premium_365d', name: 'รายปี', note: '365 วัน', price: 599 },
  { id: 'premium_lifetime', name: 'ตลอดชีพ', note: 'จ่ายครั้งเดียว', price: 1365 },
];
// Address of the NAS slip server (see server/README.md); empty = manual codes only.
const SLIP_SERVER = 'https://kozmovie.synology.me';
const premium = { until: 0, plan: 'premium_365d', device: 'DEMO-DEVICE' };
const isPremium = () => premium.until > Date.now();
const livePhotos = (albumId) => state.photos.filter(p => !p.inTrash && p.albumId === albumId).length;
const isLocked = (albumId) => !!state.locked && state.locked.has(albumId);
const baht = (n) => '฿' + n.toLocaleString('en-US');

function setUntil(until) {
  premium.until = Number(until) || 0;
  const b = document.getElementById('premium-btn');
  if (b) b.classList.toggle('on', isPremium());
}

async function initPremium() {
  const N = window.AndroidNative;
  if (N && N.deviceId) premium.device = N.deviceId();
  if (!tauri) return;
  const check = async () => { try { setUntil(await tauri.core.invoke('license_status', { device: premium.device })); } catch (_) {} };
  await check();
  // With internet, trust the server's clock: it stops a phone date set back from reviving an expired plan.
  if (!SLIP_SERVER) return;
  try {
    const j = await (await fetch(SLIP_SERVER + '/time', { signal: AbortSignal.timeout(4000) })).json();
    await tauri.core.invoke('sync_clock', { serverMs: j.now });
    await check();
  } catch (_) {}
  if (!isPremium()) return;
  // Was the license moved to a newer phone? Then this one goes back to the free plan.
  try {
    const fd = new FormData();
    fd.append('code', await tauri.core.invoke('saved_license'));
    const r = await (await fetch(SLIP_SERVER + '/check', { method: 'POST', body: fd, signal: AbortSignal.timeout(6000) })).json();
    if (r.revoked) {
      await tauri.core.invoke('clear_license');
      setUntil(0);
      await native('load');
      showToast('สิทธิ์ Premium ถูกย้ายไปเครื่องอื่นแล้ว');
    }
  } catch (_) {}
}

// POST a form to the license server; always returns an object ({code} or {error}) with a reason a person can report.
async function postForm(path, fields) {
  const fd = new FormData();
  for (const k in fields) fd.append(k, fields[k]);
  let r;
  try { r = await fetch(SLIP_SERVER + path, { method: 'POST', body: fd, signal: AbortSignal.timeout(15000) }); }
  catch (e) { return { error: `เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ (${e.name || 'error'}) ตรวจอินเทอร์เน็ตแล้วลองใหม่` }; }
  try { return await r.json(); }
  catch (_) { return { error: `เซิร์ฟเวอร์ตอบ HTTP ${r.status} (เซิร์ฟเวอร์ยังเป็นรุ่นเก่าหรือไม่?)` }; }
}

async function useServerCode(path, fields, failMsg) {
  const j = await postForm(path, fields);
  if (!j.code) return showToast(j.error || failMsg);
  document.getElementById('code-input').value = j.code;
  activateCode();
}

// New phone: paste the old code into the box, the server re-issues it for this device (2 moves a month).
function transferPurchase() {
  const code = document.getElementById('code-input').value.trim();
  if (!code) return showToast('วางรหัสเดิมจากเครื่องเก่าในช่องก่อน');
  return useServerCode('/transfer', { device: premium.device, code }, 'ย้ายสิทธิ์ไม่สำเร็จ');
}

// Reinstalled the app? Ask the server for the code already bought for this device.
const restorePurchase = () => useServerCode('/restore', { device: premium.device }, 'กู้คืนไม่สำเร็จ');

function limitHit(e) {
  const m = String(e);
  if (m.includes('LIMIT_ALBUMS')) openPaywall(`ใช้ฟรีได้สูงสุด ${FREE_MAIN_ALBUMS} อัลบั้มหลัก`);
  else if (m.includes('LIMIT_PHOTOS')) openPaywall(`ใช้ฟรีได้สูงสุด ${FREE_PHOTOS} รูปต่ออัลบั้ม`);
  else if (m.includes('LIMIT_SUBALBUMS')) openPaywall(`ใช้ฟรีได้สูงสุด ${FREE_SUB_ALBUMS} อัลบั้มย่อยต่ออัลบั้มหลัก`);
  else if (m.includes('LIMIT_LOCKED')) openPaywall('อัลบั้มนี้อยู่นอก 3 อัลบั้มฟรี ต้องใช้ Premium จึงจะใช้ฟังก์ชันนี้ได้');
  else return false;
  return true;
}

let paywallReason = '';
function openPaywall(reason) {
  paywallReason = reason || '';
  const row = (p) => `<button class="plan-row${p.id === premium.plan ? ' on' : ''}" data-id="${p.id}"><span class="plan-dot"></span>
    <span class="plan-name">${p.name}<small>${p.note}</small></span><span class="plan-price">${baht(p.price)}</span></button>`;
  const status = isPremium()
    ? `<p class="plan-status">Premium ใช้งานได้${premium.until >= FOREVER ? 'ตลอดชีพ' : 'ถึง ' + new Date(premium.until).toLocaleDateString('th-TH', { day: 'numeric', month: 'long', year: 'numeric' })}</p>` : '';
  // Everything fits one screen: plans + pay button up front, the rest in collapsed dropdowns.
  openModal(`<div class="plan-box"><div class="modal-handle"></div>
    <h3 class="modal-title">⭐ Albumme GPS Premium</h3>
    ${reason ? `<p class="plan-reason">${reason}</p>` : ''}${status}
    <p class="plan-perks">อัลบั้มหลัก/ย่อยและรูปไม่จำกัด · แชร์ · ย้ายรูปข้ามอัลบั้ม · กู้คืนข้อมูลสำรอง</p>
    <div id="plan-list">${PLANS.map(row).join('')}</div>
    <button class="btn btn-primary" id="pay-btn" style="width:100%; margin-top:8px;">จ่ายด้วย QR พร้อมเพย์</button>
    <details id="my-code" hidden><summary>แสดงรหัสเปิดใช้งานของฉัน</summary>
      <p class="plan-help">เก็บไว้ใช้ตอนติดตั้งแอพใหม่</p><p class="pay-device" id="my-code-text"></p>
      <button class="btn" id="copy-code" style="width:100%">คัดลอกรหัสเปิดใช้งาน</button></details>
    <details id="more-box"><summary>มีรหัสแล้ว / กู้คืนการซื้อ / ย้ายเครื่อง</summary>
      <textarea id="code-input" rows="2" placeholder="วางรหัสเปิดใช้งานที่นี่ (รหัสเดิมจากเครื่องเก่าก็วางที่นี่)" style="width:100%; margin-top:8px"></textarea>
      <button class="btn" id="activate-btn" style="width:100%; margin-top:8px;">เปิดใช้งาน</button>
      ${SLIP_SERVER ? '<button class="btn" id="restore-btn" style="width:100%; margin-top:8px;">กู้คืนการซื้อ (เคยซื้อแล้ว)</button><button class="btn" id="transfer-btn" style="width:100%; margin-top:8px;">ย้ายสิทธิ์จากเครื่องเก่า</button>' : ''}
    </details></div>`);
  if (isPremium() && tauri) tauri.core.invoke('saved_license').then(code => {
    const box = document.getElementById('my-code');
    if (!code || !box) return;
    box.hidden = false;
    document.getElementById('my-code-text').textContent = code;
    document.getElementById('copy-code').onclick = async () => {
      try { await navigator.clipboard.writeText(code); showToast('คัดลอกรหัสเปิดใช้งานแล้ว'); }
      catch (_) { showToast('กดค้างที่รหัสเพื่อคัดลอก'); }
    };
  }).catch(() => {});
  document.querySelectorAll('#plan-list .plan-row').forEach(b => b.onclick = () => {
    premium.plan = b.dataset.id;
    document.querySelectorAll('#plan-list .plan-row').forEach(x => x.classList.toggle('on', x === b));
  });
  document.getElementById('pay-btn').onclick = showPayQr;
  document.getElementById('activate-btn').onclick = activateCode;
  const rb = document.getElementById('restore-btn');
  if (rb) rb.onclick = restorePurchase;
  const tb = document.getElementById('transfer-btn');
  if (tb) tb.onclick = transferPurchase;
}

// The payment page replaces the plan sheet; "กลับ" returns to it.
async function showPayQr() {
  if (!tauri) return showToast('ใช้ได้เฉพาะในแอพบนมือถือ');
  try {
    const [svg, amount] = await tauri.core.invoke('payment_qr', { plan: premium.plan });
    openModal(`<div class="plan-box"><div class="modal-handle"></div>
      <button class="btn" id="pay-back" style="margin-bottom:4px">‹ กลับไปเลือกแผน</button>
      <div class="pay-qr">${svg}</div>
      <p class="pay-amount">สแกนจ่าย ${baht(amount)} ด้วยแอพธนาคารใดก็ได้</p>
      ${SLIP_SERVER ? `<label class="btn btn-primary" style="width:100%; margin-top:8px;">จ่ายแล้ว แนบสลิปเพื่อเปิดใช้งานอัตโนมัติ
        <input type="file" accept="image/*" id="slip-input" hidden></label>` : ''}
      <p class="plan-help">หรือส่งสลิปพร้อม <b>รหัสเครื่อง</b> ให้ผู้ขาย เพื่อรับรหัสเปิดใช้งาน</p>
      <p class="pay-device" id="pay-device">${premium.device}</p>
      <button class="btn" id="copy-device" style="width:100%">คัดลอกรหัสเครื่อง</button>
      <textarea id="code-input" hidden></textarea></div>`);
    document.getElementById('pay-back').onclick = () => openPaywall(paywallReason);
    const slip = document.getElementById('slip-input');
    if (slip) slip.onchange = () => sendSlip(slip.files[0]);
    document.getElementById('copy-device').onclick = async () => {
      try { await navigator.clipboard.writeText(premium.device); showToast('คัดลอกรหัสเครื่องแล้ว'); }
      catch (_) { showToast('กดค้างที่รหัสเพื่อคัดลอก'); }
    };
  } catch (e) { showToast(String(e)); }
}

// Upload the slip to the NAS; it checks it with the bank and answers with a code for this device.
async function sendSlip(file) {
  if (!file) return;
  showToast('กำลังตรวจสลิป...');
  const fd = new FormData();
  fd.append('plan', premium.plan); fd.append('device', premium.device); fd.append('image', file);
  try {
    const r = await fetch(SLIP_SERVER + '/redeem', { method: 'POST', body: fd, signal: AbortSignal.timeout(45000) });
    const j = await r.json();
    if (!j.code) return showToast(j.error || 'ตรวจสลิปไม่สำเร็จ');
    document.getElementById('code-input').value = j.code;
    activateCode();
  } catch (_) { showToast('เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ ลองใหม่ หรือส่งสลิปให้ผู้ขายโดยตรง'); }
}

async function activateCode() {
  const code = document.getElementById('code-input').value;
  if (!code.trim()) return showToast('กรุณาวางรหัสเปิดใช้งาน');
  if (!tauri) return showToast('ใช้ได้เฉพาะในแอพบนมือถือ');
  try {
    setUntil(await tauri.core.invoke('activate', { code, device: premium.device }));
    await native('load');
    closeModal();
    showToast('เปิดใช้งาน Premium แล้ว ขอบคุณครับ');
  } catch (e) { showToast(String(e)); }
}

// Theme: saved choice wins, otherwise follow the phone's setting
function applyTheme(t) {
  document.body.dataset.theme = t;
  const i = document.getElementById('theme-ico');
  if (i) i.textContent = t === 'dark' ? '☀️' : '🌙';
  const n = document.getElementById('theme-name');
  if (n) n.textContent = t === 'dark' ? 'ธีมมืด (แตะเพื่อสลับเป็นสว่าง)' : 'ธีมสว่าง (แตะเพื่อสลับเป็นมืด)';
}
function grantGalleryFolder() {
  if (window.AndroidNative && window.AndroidNative.grantGalleryFolder) {
    showToast('เลือกโฟลเดอร์ Albumme GPS ในหน้าถัดไป แล้วกด "ใช้โฟลเดอร์นี้" และ "อนุญาต"');
    window.AndroidNative.grantGalleryFolder();
  } else showToast('ใช้ได้เฉพาะในแอพบนมือถือ');
}

function toggleLang() {
  try { localStorage.setItem('albumme_lang', window.__lang === 'en' ? 'th' : 'en'); } catch (_) {}
  location.reload();
}

function toggleTheme() {
  const t = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(t);
  try { localStorage.setItem('albumme_theme', t); } catch (_) {}
}
function initTheme() {
  let t = null;
  try { t = localStorage.getItem('albumme_theme'); } catch (_) {}
  applyTheme(t || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
}

// Results from the Kotlin camera/gallery layer (see android-overlay/AlbummeNative.kt).
// Each item is a temp file; Rust moves it into app storage and records it.
async function handleNativePhotos(r) {
  let added = 0, gps = 0;
  for (const it of r.items || []) {
    if (!tauri) break;
    try {
      applySnapshot(await tauri.core.invoke('import_photo', {
        albumId: r.albumId, src: it.path, lat: it.lat ?? null, lng: it.lng ?? null, address: it.address ?? null,
      }));
      added++;
      if (it.lat != null) gps++;
    } catch (e) { if (!limitHit(e)) showToast(String(e)); if (limitHit(e)) break; }
  }
  if (!added) return;
  if (r.kind === 'camera') showToast(gps ? 'บันทึกภาพพร้อมพิกัด GPS แล้ว' : 'บันทึกภาพแล้ว แต่ยังไม่ได้พิกัด GPS (เปิด GPS/อนุญาตตำแหน่งแล้วลองใหม่)');
  else showToast(`เพิ่ม ${added} รูปจาก Gallery แล้ว` + (gps ? '' : ' (รูปที่ไม่มีพิกัดในไฟล์จะไม่มี GPS)') + (r.skipped ? ` • ข้าม ${r.skipped} รูปที่อ่านไม่ได้` : ''));
}
window.drainNative = async () => {
  if (!(window.AndroidNative && window.AndroidNative.drain)) return;
  let list = [];
  try { list = JSON.parse(window.AndroidNative.drain()); } catch (_) {}
  for (const r of list) if (r.kind === 'galDone') showToast('อนุญาตแล้ว จะลบโฟลเดอร์ว่างให้อัตโนมัติ'); else await (r.kind && /^(backup|restore)/.test(r.kind) ? handleBackupResult(r) : handleNativePhotos(r));
};

// ---- In-app gallery picker (Kotlin sends the sorted index, thumbnails load for visible tiles, originals import with GPS) ----
const picker = { albumId: null, all: [], folder: 'camera', items: [], tiles: [], want: new Set(), busy: false, selected: [], io: null, hideT: 0 };
const THUMB_BATCH = 40;

window.openGalleryPicker = (albumId) => {
  if (picker.io) picker.io.disconnect();
  Object.assign(picker, { albumId, all: [], folder: 'camera', items: [], tiles: [], busy: false, selected: [], io: null });
  picker.want.clear();
  document.getElementById('picker-grid').innerHTML = '';
  document.getElementById('picker-status').textContent = 'กำลังโหลดรูป...';
  updatePickerHeader();
  navigateTo('screen-picker');
  window.AndroidNative.listImageIndex();
};

const isCamera = (f) => f.startsWith('DCIM/') && !f.startsWith('DCIM/Screenshots');
const folderName = (f) => f.replace(/\/$/, '') || 'ไม่ระบุโฟลเดอร์';
const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pickerPick = (key) => picker.all.filter((it) => key === 'all' ? true : key === 'camera' ? isCamera(it[2]) : it[2] === key);

// [[id, takenMillis, folder], ...] newest taken first
window.onImageIndex = (json) => { picker.all = JSON.parse(json); showPickerFolder('camera'); };

function showPickerFolder(key) {
  picker.folder = key;
  if (picker.io) picker.io.disconnect();
  picker.want.clear(); picker.tiles = [];
  document.getElementById('picker-grid').innerHTML = '';
  picker.items = pickerPick(key);
  document.getElementById('picker-folder').textContent =
    `${key === 'all' ? 'ทั้งหมด' : key === 'camera' ? 'รูปจากกล้อง' : folderName(key)} (${picker.items.length})`;
  document.getElementById('picker-scroll').scrollTop = 0;
  const grid = document.getElementById('picker-grid');
  const sc = document.getElementById('picker-scroll');
  const frag = document.createDocumentFragment();
  picker.io = new IntersectionObserver((es) => {
    for (const e of es) {
      const id = e.target.dataset.id;
      if (!e.isIntersecting) picker.want.delete(id);
      else if (!e.target.dataset.loaded) picker.want.add(id);
    }
    pumpThumbs();
  }, { root: sc, rootMargin: '600px 0px' });
  picker.tiles = picker.items.map(([id]) => {
    const tile = document.createElement('div');
    tile.className = 'photo-tile' + (picker.selected.includes(id) ? ' selected' : '');
    tile.dataset.id = id;
    tile.onclick = () => togglePicked(id, tile);
    tile.appendChild(Object.assign(document.createElement('span'), { className: 'select-check' }));
    frag.appendChild(tile);
    picker.io.observe(tile);
    return tile;
  });
  grid.appendChild(frag);
  document.getElementById('picker-status').textContent =
    picker.items.length ? '' : 'ไม่พบรูปในโฟลเดอร์นี้ (ตรวจสิทธิ์เข้าถึงรูปภาพ)';
  updatePickerThumb();
}

function openPickerFolders() {
  const seen = new Map();
  for (const it of picker.all) seen.set(it[2], (seen.get(it[2]) || 0) + 1); // keeps newest-first folder order
  const row = (key, name, n) => `<button class="folder-row${key === picker.folder ? ' on' : ''}" data-k="${esc(key)}"><span>${esc(name)}</span><span>${n}</span></button>`;
  openModal(`<div class="modal-handle"></div><h3 class="modal-title">เลือกโฟลเดอร์</h3><div id="picker-sheet">`
    + row('camera', 'รูปจากกล้อง', pickerPick('camera').length) + row('all', 'ทั้งหมด', picker.all.length)
    + [...seen].map(([f, n]) => row(f, folderName(f), n)).join('') + '</div>');
  document.querySelectorAll('#picker-sheet .folder-row').forEach((b) => b.onclick = () => { closeModal(); showPickerFolder(b.dataset.k); });
}

// one request in flight; always serves what is on screen now (a fast drag drops the tiles it passed)
function pumpThumbs() {
  if (picker.busy || !picker.want.size) return;
  const ids = [...picker.want].slice(0, THUMB_BATCH);
  ids.forEach((id) => picker.want.delete(id));
  picker.busy = true;
  window.AndroidNative.loadThumbs(JSON.stringify(ids.map(Number)));
}

window.onThumbs = (json) => {
  const m = JSON.parse(json);
  const grid = document.getElementById('picker-grid');
  for (const id in m) {
    const tile = grid.querySelector(`[data-id="${id}"]`);
    if (!tile || tile.dataset.loaded) continue;
    tile.dataset.loaded = '1';
    const img = document.createElement('img');
    img.alt = ''; img.src = m[id];
    tile.insertBefore(img, tile.firstChild);
  }
  picker.busy = false;
  pumpThumbs();
};

// ---- fast-scroll bar: draggable thumb + date bubble ----
function pickerGeometry() {
  const sc = document.getElementById('picker-scroll');
  const track = document.getElementById('picker-track');
  const thumb = document.getElementById('picker-thumb');
  track.style.top = sc.offsetTop + 'px'; track.style.height = sc.clientHeight + 'px';
  const max = sc.scrollHeight - sc.clientHeight;
  return { sc, track, thumb, max, room: track.clientHeight - thumb.offsetHeight };
}

function pickerDateAt(scrollTop) {
  const t = picker.tiles;
  if (t.length < 5) return '';
  const row = t[4].offsetTop - t[0].offsetTop;
  const i = Math.min(t.length - 1, Math.max(0, Math.floor(scrollTop / row) * 4));
  return new Date(picker.items[i][1]).toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
}

function updatePickerThumb(show) {
  const g = pickerGeometry();
  if (g.max <= 0) { g.track.classList.remove('show'); return; }
  const y = `translateY(${(g.sc.scrollTop / g.max) * g.room}px)`;
  g.thumb.style.transform = y;
  document.getElementById('picker-bubble').style.transform = y;
  if (show) {
    document.getElementById('picker-bubble').textContent = pickerDateAt(g.sc.scrollTop);
    g.track.classList.add('show');
    clearTimeout(picker.hideT);
    if (!picker.dragging) picker.hideT = setTimeout(() => g.track.classList.remove('show'), 1200);
  }
}

function togglePicked(id, tile) {
  const i = picker.selected.indexOf(id);
  if (i >= 0) picker.selected.splice(i, 1); else picker.selected.push(id);
  tile.classList.toggle('selected', i < 0);
  updatePickerHeader();
}

function updatePickerHeader() {
  const n = picker.selected.length;
  document.getElementById('picker-count').textContent = n ? `เลือกแล้ว ${n} รูป` : 'ยังไม่ได้เลือก';
  const ok = document.getElementById('picker-ok');
  ok.disabled = !n;
  ok.textContent = n ? `เพิ่ม (${n})` : 'เพิ่ม';
}

function closePicker() { navigateTo('screen-album'); }

function confirmPicker() {
  if (!picker.selected.length) return;
  if (!isPremium() && isLocked(picker.albumId)) return limitHit('LIMIT_LOCKED');
  if (!isPremium() && livePhotos(picker.albumId) + picker.selected.length > FREE_PHOTOS) {
    showToast(`เหลือที่ว่างอีก ${Math.max(0, FREE_PHOTOS - livePhotos(picker.albumId))} รูปในแผนฟรี`);
    return limitHit('LIMIT_PHOTOS');
  }
  window.AndroidNative.importImages(picker.albumId, JSON.stringify(picker.selected));
  showToast(`กำลังนำเข้า ${picker.selected.length} รูป...`);
  closePicker();
}

function initPicker() {
  const sc = document.getElementById('picker-scroll');
  sc.addEventListener('scroll', () => updatePickerThumb(true));
  const thumb = document.getElementById('picker-thumb');
  const drag = (e) => {
    const g = pickerGeometry();
    const r = g.track.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientY - r.top - g.thumb.offsetHeight / 2) / g.room));
    g.sc.scrollTop = f * g.max;
  };
  thumb.addEventListener('pointerdown', (e) => { picker.dragging = true; thumb.setPointerCapture(e.pointerId); drag(e); });
  thumb.addEventListener('pointermove', (e) => { if (picker.dragging) drag(e); });
  const end = () => { picker.dragging = false; updatePickerThumb(true); };
  thumb.addEventListener('pointerup', end);
  thumb.addEventListener('pointercancel', end);
}

// Application State & Sample Thai Buddhist Era Data
// ==========================================================================
const state = {
  currentScreen: 'screen-home',
  currentAlbumId: null,
  multiSelectMode: false,
  homeSelectMode: false,
  subSelectMode: false,
  embedComment: false,
  subSelected: new Set(),
  homeSelected: new Set(),
  selectedPhotoIds: new Set(),
  selectedTrashIds: new Set(),
  viewerPhotoIds: [],
  viewerIndex: 0,
  leafletMap: null,
  selectedMapPhotoId: null,

  albums: [
    { id: 'alb-1', parentId: null, name: 'ตรวจงานเสาไฟฟ้า กม.16-40', createdAt: '15 ต.ค. 2569' },
    { id: 'alb-1-sub1', parentId: 'alb-1', name: 'ช่วง กม.16+650 ถึง 25+000', createdAt: '15 ต.ค. 2569' },
    { id: 'alb-1-sub2', parentId: 'alb-1', name: 'จุดติดตั้งตู้ควบคุมไฟ', createdAt: '16 ต.ค. 2569' },
    { id: 'alb-2', parentId: null, name: 'ตีเส้นจราจร นพ.3013', createdAt: '02 พ.ย. 2569' },
    { id: 'alb-3', parentId: null, name: 'อัลบั้มใหม่ (ยังไม่มีรูป)', createdAt: '28 พ.ย. 2569' }
  ],

  photos: [
    {
      id: 'p-101',
      albumId: 'alb-1',
      dateLabel: '16 ตุลาคม 2569',
      timeLabel: '09:42 น.',
      lat: 13.794512,
      lng: 100.321845,
      address: 'ถ.พุทธมณฑลสาย 4 ต.ศาลายา อ.พุทธมณฑล จ.นครปฐม',
      comment: 'เสาไฟกิ่งเดี่ยว 9 เมตร ติดตั้งเรียบร้อย ทดสอบไฟติดปกติ',
      inTrash: false,
      src: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#0F766E"/><text x="50%" y="48%" fill="#FFF" font-family="sans-serif" font-size="22" text-anchor="middle">เสาไฟ กม.16+650</text><text x="50%" y="58%" fill="#CCFBF1" font-family="sans-serif" font-size="14" text-anchor="middle">13.7945, 100.3218</text></svg>')
    },
    {
      id: 'p-102',
      albumId: 'alb-1',
      dateLabel: '16 ตุลาคม 2569',
      timeLabel: '10:15 น.',
      lat: 13.798210,
      lng: 100.325110,
      address: 'หน้าทางเข้าโครงการ ต.ศาลายา จ.นครปฐม',
      comment: 'ฐานรากคอนกรีตเสาตอม่อ ผ่านเกณฑ์ตรวจรับ',
      inTrash: false,
      src: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#0369A1"/><text x="50%" y="48%" fill="#FFF" font-family="sans-serif" font-size="22" text-anchor="middle">ฐานรากตอม่อ #2</text><text x="50%" y="58%" fill="#E0F2FE" font-family="sans-serif" font-size="14" text-anchor="middle">13.7982, 100.3251</text></svg>')
    },
    {
      id: 'p-103',
      albumId: 'alb-1-sub1',
      dateLabel: '15 ตุลาคม 2569',
      timeLabel: '14:20 น.',
      lat: 13.802100,
      lng: 100.329400,
      address: 'กม.20+100 ฝั่งขาออก',
      comment: 'เดินสายไฟใต้ดินร้อยท่อ HDPE',
      inTrash: false,
      src: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#1E293B"/><text x="50%" y="48%" fill="#FFF" font-family="sans-serif" font-size="22" text-anchor="middle">ท่อร้อยสาย กม.20</text><text x="50%" y="58%" fill="#94A3B8" font-family="sans-serif" font-size="14" text-anchor="middle">13.8021, 100.3294</text></svg>')
    },
    {
      id: 'p-104',
      albumId: 'alb-2',
      dateLabel: '02 พฤศจิกายน 2569',
      timeLabel: '11:05 น.',
      lat: null,
      lng: null,
      address: '',
      comment: 'ถ่ายเก็บตัวอย่างสีเทอร์โมพลาสติกก่อนลงหน้างาน (ไม่มี GPS)',
      inTrash: false,
      src: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#475569"/><text x="50%" y="48%" fill="#FFF" font-family="sans-serif" font-size="22" text-anchor="middle">ตัวอย่างสีตีเส้น</text><text x="50%" y="58%" fill="#CBD5E1" font-family="sans-serif" font-size="14" text-anchor="middle">ไม่มีข้อมูล GPS</text></svg>')
    },
    {
      id: 'p-105',
      albumId: 'alb-1',
      dateLabel: '14 ตุลาคม 2569',
      timeLabel: '16:40 น.',
      lat: 13.791000,
      lng: 100.319000,
      address: 'จุดพักวัสดุ ศาลายา',
      comment: 'ภาพถ่ายซ้ำ',
      inTrash: true,
      src: 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="#991B1B"/><text x="50%" y="50%" fill="#FFF" font-family="sans-serif" font-size="20" text-anchor="middle">รูปในถังขยะ</text></svg>')
    }
  ]
};

function updateSmartTrashIcons() {
  const trashCount = state.photos.filter(p => p.inTrash).length;
  const iconType = trashCount > 0 ? 'trash_full' : 'trash_empty';

  const homeTrashEl = document.getElementById('home-trash-icon');
  if (homeTrashEl) homeTrashEl.innerHTML = renderIconHtml(iconType, 25);

  const screenTrashEl = document.getElementById('screen-trash-header-icon');
  if (screenTrashEl) screenTrashEl.innerHTML = renderIconHtml(iconType, 28);

  const badge = document.getElementById('trash-badge');
  if (badge) {
    badge.style.display = trashCount > 0 ? 'flex' : 'none';
    badge.textContent = trashCount;
  }
}

// Phone Back button: step back one screen at a time. On the home screen the first
// press asks to confirm, a second press within 2.5 s closes the app.
let exitArmed = false, exitTimer = null;
function handleBack() {
  if (document.getElementById('modal-backdrop').classList.contains('open')) return closeModal();
  const s = state.currentScreen;
  if (s === 'screen-viewer') {
    const v = document.getElementById('screen-viewer');
    if (v.classList.contains('viewer-full')) return v.classList.remove('viewer-full');
    return closeViewer();
  }
  if (s === 'screen-picker') return closePicker();
  if (s === 'screen-album' && state.multiSelectMode) return toggleMultiSelect();
  if (s === 'screen-album' && state.subSelectMode) return toggleSubSelect();
  if (s === 'screen-search') return closeSearch();
  if (s === 'screen-album') return goBackFromAlbum();
  if (s === 'screen-map') return navigateTo('screen-album');
  if (s === 'screen-trash' || s === 'screen-backup') return navigateTo('screen-settings');
  if (s === 'screen-home' && state.homeSelectMode) return toggleHomeSelect();
  if (s !== 'screen-home') return navigateTo('screen-home');
  if (exitArmed) {
    if (window.AndroidNative && window.AndroidNative.exitApp) window.AndroidNative.exitApp();
    return;
  }
  exitArmed = true;
  showToast('กดย้อนกลับอีกครั้งเพื่อปิดแอพ');
  clearTimeout(exitTimer);
  exitTimer = setTimeout(() => { exitArmed = false; }, 2500);
}
// Called by Kotlin's back-button callback (android-overlay/AlbummeNative.kt).
window.nativeBack = handleBack;

function navigateTo(screenId) {
  document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
  state.currentScreen = screenId;
  updateSmartTrashIcons();

  if (screenId === 'screen-home') renderHome();
  if (screenId === 'screen-album') renderAlbumDetail();
  if (screenId === 'screen-search') renderGlobalSearch();
  if (screenId === 'screen-trash') renderTrash();
}

// ==========================================================================
// SCREEN A: Home (Top-level Albums)
// ==========================================================================
function renderHome() {
  updateSmartTrashIcons();
  const query = document.getElementById('album-search-input').value.trim().toLowerCase();
  const topAlbums = state.albums.filter(a => a.parentId === null && a.name.toLowerCase().includes(query));

  const listEl = document.getElementById('album-list-container');
  const emptyEl = document.getElementById('home-empty-state');
  const sel = state.homeSelectMode;
  document.getElementById('btn-home-select').textContent = sel ? 'ยกเลิก' : 'เลือก';
  document.getElementById('home-create-dock').style.display = sel ? 'none' : '';
  document.getElementById('home-select-dock').style.display = sel ? 'flex' : 'none';
  document.getElementById('btn-delete-albums').textContent = `ลบ (${state.homeSelected.size})`;

  if (topAlbums.length === 0) {
    listEl.innerHTML = '';
    emptyEl.style.display = 'flex';
    return;
  }

  emptyEl.style.display = 'none';
  listEl.innerHTML = topAlbums.map(alb => {
    const subAlbums = state.albums.filter(s => s.parentId === alb.id);
    const subIds = subAlbums.map(s => s.id);
    const albumPhotos = state.photos.filter(p => !p.inTrash && (p.albumId === alb.id || subIds.includes(p.albumId)));
    const latestPhoto = albumPhotos[0];

    const coverHtml = latestPhoto
      ? thumbImg(latestPhoto)
      : renderIconHtml('camera', 38);

    const subText = subAlbums.length > 0 ? ` • ${subAlbums.length} อัลบั้มย่อย` : '';

    return `
      <div class="album-card ${sel && state.homeSelected.has(alb.id) ? 'selected' : ''}" onclick="${sel ? `toggleHomeAlbum('${alb.id}')` : `openAlbum('${alb.id}')`}" oncontextmenu="event.preventDefault(); ${sel ? '' : `openAlbumContextMenu('${alb.id}')`}">
        ${sel ? `<div class="album-select-check">${state.homeSelected.has(alb.id) ? '✓' : ''}</div>` : ''}
        <div class="album-cover">${coverHtml}</div>
        <div class="album-info">
          <h3 class="album-name"><span translate="no">${escapeHtml(alb.name)}</span></h3>
          <div class="album-meta tabular-nums">
            <span>${albumPhotos.length} รูป${subText}</span>
          </div>
        </div>
        ${sel ? '' : `<button class="album-more-btn" onclick="event.stopPropagation(); openAlbumContextMenu('${alb.id}')" aria-label="จัดการอัลบั้ม">
          ⋮
        </button>`}
      </div>
    `;
  }).join('');
}

function openAlbum(albumId) {
  state.currentAlbumId = albumId;
  state.multiSelectMode = false;
  state.subSelectMode = false;
  state.subSelected.clear();
  state.selectedPhotoIds.clear();
  navigateTo('screen-album');
}

function goBackFromAlbum() {
  const current = state.albums.find(a => a.id === state.currentAlbumId);
  if (current && current.parentId) {
    openAlbum(current.parentId);
  } else {
    navigateTo('screen-home');
  }
}

// ==========================================================================
// SCREEN B: Inside Album
// ==========================================================================
function renderAlbumDetail() {
  const album = state.albums.find(a => a.id === state.currentAlbumId);
  if (!album) return navigateTo('screen-home');

  document.getElementById('album-view-title').textContent = album.name;

  const subWrapper = document.getElementById('subalbums-wrapper');
  const subBtn = document.getElementById('btn-new-subalbum');
  if (album.parentId === null) {
    const subs = state.albums.filter(a => a.parentId === album.id);
    const subSel = state.subSelectMode;
    document.getElementById('btn-sub-select').textContent = subSel ? 'ยกเลิก' : 'เลือก';
    document.getElementById('btn-delete-subs').textContent = `ลบ (${state.subSelected.size})`;
    subWrapper.style.display = 'block';
    subBtn.style.display = 'inline-flex';
    document.getElementById('subalbum-count-label').textContent = subs.length;
    document.getElementById('subalbum-grid').innerHTML = subs.map(s => {
      const count = state.photos.filter(p => !p.inTrash && p.albumId === s.id).length;
      return `
        <div class="subalbum-chip ${subSel && state.subSelected.has(s.id) ? 'selected' : ''}" onclick="${subSel ? `toggleSubAlbum('${s.id}')` : `openAlbum('${s.id}')`}" oncontextmenu="event.preventDefault(); ${subSel ? '' : `openAlbumContextMenu('${s.id}')`}">
          ${subSel ? `<div class="album-select-check" style="position:static; flex:none;">${state.subSelected.has(s.id) ? '✓' : ''}</div>` : ''}
          <div class="subalbum-icon">${renderIconHtml('folder', 26)}</div>
          <div class="subalbum-text">
            <div class="subalbum-title"><span translate="no">${escapeHtml(s.name)}</span></div>
            <div class="subalbum-count tabular-nums">${count} รูป</div>
          </div>
          ${subSel ? '' : `<span onclick="event.stopPropagation(); openAlbumContextMenu('${s.id}')" style="color:var(--text-muted); padding:4px;">⋮</span>`}
        </div>
      `;
    }).join('');
  } else {
    subWrapper.style.display = 'none';
    subBtn.style.display = 'none';
    state.subSelectMode = false;
  }

  const photos = state.photos.filter(p => !p.inTrash && p.albumId === album.id);
  document.getElementById('album-view-subtitle').textContent = `${photos.length} รูปในอัลบั้มนี้`;
  document.getElementById('album-photo-count-label').textContent = `${photos.length} รูป`;

  document.getElementById('btn-toggle-select').textContent = state.multiSelectMode ? 'ยกเลิก' : 'เลือก';
  document.getElementById('album-fab-dock').style.display = state.multiSelectMode || state.subSelectMode ? 'none' : 'flex';
  document.getElementById('sub-select-dock').style.display = state.subSelectMode ? 'flex' : 'none';
  document.getElementById('album-select-dock').style.display = state.multiSelectMode ? 'flex' : 'none';
  document.getElementById('btn-share-selected').innerHTML = `${renderIconHtml('share', 26)} แชร์ (${state.selectedPhotoIds.size})`;

  const groupedEl = document.getElementById('album-photos-grouped');
  const emptyEl = document.getElementById('album-empty-state');

  if (photos.length === 0) {
    groupedEl.innerHTML = '';
    emptyEl.style.display = 'flex';
    return;
  }

  emptyEl.style.display = 'none';

  const groups = {};
  photos.forEach(p => {
    if (!groups[p.dateLabel]) groups[p.dateLabel] = [];
    groups[p.dateLabel].push(p);
  });

  state.tileContext = photos.map(p => p.id);
  groupedEl.innerHTML = Object.entries(groups).map(([dateStr, items]) => `
    <div class="date-group">
      <div class="date-header tabular-nums">
        <span>${dateStr}</span>
        <span>${items.length} รูป</span>
      </div>
      <div class="photo-grid-3">
        ${items.map(p => renderPhotoTile(p, photos)).join('')}
      </div>
    </div>
  `).join('');
}

function renderPhotoTile(photo, contextList) {
  const isSelected = state.selectedPhotoIds.has(photo.id);
  const gpsBadge = (photo.lat !== null && photo.lng !== null)
    ? `<div class="gps-pin-badge">${renderIconHtml('gps', 15)}</div>`
    : '';
  const checkOverlay = state.multiSelectMode
    ? `<div class="select-check">${isSelected ? '✓' : ''}</div>`
    : '';

  const clickAction = state.multiSelectMode
    ? `togglePhotoSelection('${photo.id}')`
    : `openViewer('${photo.id}', state.tileContext)`; // one shared id list, not a copy inside every tile (that was O(n^2) HTML)

  return `
    <div class="photo-tile ${isSelected ? 'selected' : ''}" onclick="${clickAction}" oncontextmenu="event.preventDefault(); longPressPhoto('${photo.id}')">
      ${checkOverlay}
      ${thumbImg(photo)}
      ${gpsBadge}
    </div>
  `;
}

// Long-press a photo: start selecting with it ticked (then ลบ / ย้าย / แชร์ as usual).
function longPressPhoto(photoId) {
  if (!state.multiSelectMode) { state.multiSelectMode = true; state.selectedPhotoIds.clear(); }
  state.selectedPhotoIds.add(photoId);
  renderAlbumDetail();
}

function toggleMultiSelect() {
  state.multiSelectMode = !state.multiSelectMode;
  state.selectedPhotoIds.clear();
  renderAlbumDetail();
}

function togglePhotoSelection(photoId) {
  const on = !state.selectedPhotoIds.has(photoId);
  if (on) state.selectedPhotoIds.add(photoId); else state.selectedPhotoIds.delete(photoId);
  // touch only the tapped tile: rebuilding thousands of tiles on every tap was the lag
  const tile = [...document.querySelectorAll('#album-photos-grouped .photo-tile')].find(t => t.getAttribute('onclick') === `togglePhotoSelection('${photoId}')`);
  if (!tile) return renderAlbumDetail();
  tile.classList.toggle('selected', on);
  const chk = tile.querySelector('.select-check'); if (chk) chk.textContent = on ? '✓' : '';
  document.getElementById('btn-share-selected').innerHTML = `${renderIconHtml('share', 26)} แชร์ (${state.selectedPhotoIds.size})`;
}

function selectAllInAlbum() {
  const photos = state.photos.filter(p => !p.inTrash && p.albumId === state.currentAlbumId);
  if (state.selectedPhotoIds.size === photos.length) state.selectedPhotoIds.clear();
  else photos.forEach(p => state.selectedPhotoIds.add(p.id));
  renderAlbumDetail();
}

function confirmModal(title, text, okLabel, okJs) {
  openModal(`
    <div class="modal-handle"></div>
    <h3 class="modal-title" style="color:var(--danger);">${renderIconHtml('trash_full', 24)} ${title}</h3>
    <p style="font-size:0.88rem; color:var(--text-secondary);">${text}</p>
    <div class="modal-btn-row">
      <button class="btn btn-secondary" onclick="closeModal()">ยกเลิก</button>
      <button class="btn btn-danger" onclick="closeModal(); ${okJs}">${okLabel}</button>
    </div>
  `);
}

function moveSelectedToTrash() {
  if (state.selectedPhotoIds.size === 0) return showToast('กรุณาเลือกรูปก่อน');
  confirmModal(`ลบ ${state.selectedPhotoIds.size} รูป?`, 'รูปจะถูกย้ายไปถังขยะ กู้คืนได้ภายใน 30 วัน', 'ยืนยันการลบ', 'moveSelectedToTrashNow()');
}

// The camera copy in the phone's Pictures goes when the app's photo is deleted; the reverse never happens (the app keeps its own file).
function dropGallery(photos) {
  const n = photos.filter(p => p.path).map(p => String(p.path).split(/[\\/]/).pop());
  try { if (n.length && window.AndroidNative && window.AndroidNative.deleteGalleryCopies) window.AndroidNative.deleteGalleryCopies(JSON.stringify(n)); } catch (_) {}
}

// folder names as exported: [main] or [main, sub]
function galleryNames(id) {
  const al = state.albums.find(x => x.id === id);
  return al.parentId ? [(state.albums.find(x => x.id === al.parentId) || {}).name, al.name] : [al.name];
}

function dropGalleryFolder(id) {
  if (!state.albums.find(x => x.id === id)) return;
  const names = galleryNames(id);
  try { if (window.AndroidNative && window.AndroidNative.deleteGalleryFolder) window.AndroidNative.deleteGalleryFolder(JSON.stringify(names)); } catch (_) {}
}

function moveSelectedToTrashNow() {
  dropGallery(state.photos.filter(p => state.selectedPhotoIds.has(p.id)));
  state.photos.forEach(p => {
    if (state.selectedPhotoIds.has(p.id)) p.inTrash = true;
  });
  native('trash', { ids: [...state.selectedPhotoIds] });
  const count = state.selectedPhotoIds.size;
  state.selectedPhotoIds.clear();
  state.multiSelectMode = false;
  updateSmartTrashIcons();
  renderAlbumDetail();
  showToast(`ย้าย ${count} รูปไปถังขยะแล้ว`);
}

function shareSelectedPhotos() {
  if (state.selectedPhotoIds.size === 0) return showToast('กรุณาเลือกรูปก่อน');
  AndroidBridge.shareGeneral(Array.from(state.selectedPhotoIds));
}

function shareEntireAlbum() {
  const photos = state.photos.filter(p => !p.inTrash && p.albumId === state.currentAlbumId);
  if (photos.length === 0) return showToast('ไม่มีรูปในอัลบั้มสำหรับแชร์');
  AndroidBridge.shareGeneral(photos.map(p => p.id));
}

function triggerTakePhoto() {
  if (!isPremium() && isLocked(state.currentAlbumId)) return limitHit('LIMIT_LOCKED');
  if (!isPremium() && livePhotos(state.currentAlbumId) >= FREE_PHOTOS) return limitHit('LIMIT_PHOTOS');
  AndroidBridge.takePhoto(state.currentAlbumId);
}

function triggerImportGallery() {
  if (!isPremium() && isLocked(state.currentAlbumId)) return limitHit('LIMIT_LOCKED');
  if (!isPremium() && livePhotos(state.currentAlbumId) >= FREE_PHOTOS) return limitHit('LIMIT_PHOTOS');
  AndroidBridge.pickGallery(state.currentAlbumId);
}

function simulateAddPhoto(albumId, withGps) {
  const newId = 'p-' + Date.now();
  state.photos.unshift({
    id: newId,
    albumId: albumId,
    dateLabel: '28 พฤศจิกายน 2569',
    timeLabel: '13:45 น.',
    lat: withGps ? 13.794900 : null,
    lng: withGps ? 100.322500 : null,
    address: withGps ? 'ศาลายา อ.พุทธมณฑล จ.นครปฐม' : '',
    comment: '',
    inTrash: false,
    src: 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="${withGps ? '#1D4ED8' : '#475569'}"/><text x="50%" y="50%" fill="#FFF" font-family="sans-serif" font-size="20" text-anchor="middle">${withGps ? 'รูปถ่ายใหม่ + GPS' : 'รูปนำเข้าจากคลัง'}</text></svg>`)
  });
  renderAlbumDetail();
  showToast(withGps ? 'บันทึกภาพพร้อมพิกัด GPS แล้ว' : 'เพิ่มรูปจาก Gallery แล้ว');
}

// ==========================================================================
// SCREEN C: Fullscreen Photo Viewer
// ==========================================================================
function openViewer(photoId, listIds) {
  state.viewerPhotoIds = listIds;
  state.viewerIndex = Math.max(0, listIds.indexOf(photoId));
  document.getElementById('screen-viewer').classList.remove('viewer-full');
  navigateTo('screen-viewer');
  renderViewer();
}

function renderViewer() {
  const photoId = state.viewerPhotoIds[state.viewerIndex];
  const photo = state.photos.find(p => p.id === photoId);
  if (!photo) return closeViewer();

  const img = document.getElementById('viewer-image');
  resetViewerZoom();
  img.src = photo.src;
  setViewerSides();

  document.getElementById('viewer-counter').textContent = `${state.viewerIndex + 1} / ${state.viewerPhotoIds.length}`;
  document.getElementById('viewer-comment-input').value = photo.comment || '';
  document.getElementById('comment-save-status').textContent = 'บันทึกอัตโนมัติแล้ว';
  document.getElementById('viewer-date-text').textContent = `${photo.dateLabel} • ${photo.timeLabel}`;

  const gpsTextEl = document.getElementById('viewer-gps-text');
  const gmapsBtn = document.getElementById('btn-open-gmaps');
  const gpsIconEl = document.getElementById('viewer-gps-icon');

  if (photo.lat !== null && photo.lng !== null) {
    gpsIconEl.style.opacity = '1';
    gpsTextEl.textContent = photo.address || `${photo.lat.toFixed(6)}, ${photo.lng.toFixed(6)}`;
    gpsTextEl.style.color = '#F8FAFC';
    gmapsBtn.style.display = 'inline-flex';
  } else {
    gpsIconEl.style.opacity = '0.35';
    gpsTextEl.textContent = 'ไม่มีข้อมูลตำแหน่ง GPS สำหรับรูปนี้';
    gpsTextEl.style.color = '#94A3B8';
    gmapsBtn.style.display = 'none';
  }
}

function stepViewer(delta) {
  const next = state.viewerIndex + delta;
  if (next >= 0 && next < state.viewerPhotoIds.length) {
    state.viewerIndex = next;
    renderViewer();
  }
}

// Tap the photo: hide/show bars so the picture fills the screen.
function toggleViewerFull() {
  document.getElementById('screen-viewer').classList.toggle('viewer-full');
}

// Photo gestures: pinch to zoom (1x-5x), drag when zoomed, swipe to change photo at 1x.
const vz = { s: 1, x: 0, y: 0 };
function applyViewerZoom() {
  const img = document.getElementById('viewer-image');
  img.style.transform = vz.s === 1 && !vz.x && !vz.y ? '' : `translate(${vz.x}px, ${vz.y}px) scale(${vz.s})`;
  img.classList.toggle('zoomed', vz.s > 1.01);
}
function resetViewerZoom() { vz.s = 1; vz.x = 0; vz.y = 0; applyViewerZoom(); }

// Neighbour photos sit left/right of the current one so a drag moves them together (like the system gallery).
const vSlide = { busy: false, axis: null, dx: 0, t0: 0 };
const viewerEls = () => [document.getElementById('viewer-prev'), document.getElementById('viewer-image'), document.getElementById('viewer-next')];
const hasViewerNeighbour = (dir) => { const n = state.viewerIndex + dir; return n >= 0 && n < state.viewerPhotoIds.length; };

function setViewerSides() {
  const [prev, , next] = viewerEls();
  [[prev, -1], [next, 1]].forEach(([el, d]) => {
    const p = hasViewerNeighbour(d) && state.photos.find(x => x.id === state.viewerPhotoIds[state.viewerIndex + d]);
    if (p) { if (el.getAttribute('src') !== p.src) el.src = p.src; el.style.visibility = 'visible'; }
    else { el.removeAttribute('src'); el.style.visibility = 'hidden'; }
  });
}

function slideViewer(dx, animate) {
  const W = document.getElementById('viewer-stage').clientWidth;
  const [prev, cur, next] = viewerEls();
  [[prev, dx - W], [cur, dx], [next, dx + W]].forEach(([el, x]) => {
    el.style.transition = animate ? 'transform 0.22s ease-out' : 'none';
    el.style.transform = `translateX(${x}px)`;
  });
}

// Finish a swipe/arrow press: glide the neighbour in, then switch photo.
function commitViewerSlide(dir, fromDx = 0) {
  if (vSlide.busy || !hasViewerNeighbour(dir)) return;
  vSlide.busy = true;
  const W = document.getElementById('viewer-stage').clientWidth;
  slideViewer(fromDx, false);
  void document.getElementById('viewer-image').offsetWidth; // apply start position before animating
  slideViewer(-dir * W, true);
  setTimeout(async () => {
    const p = state.photos.find(x => x.id === state.viewerPhotoIds[state.viewerIndex + dir]);
    if (p) { const pre = new Image(); pre.src = p.src; try { await pre.decode(); } catch (_) {} }
    state.viewerIndex += dir;
    viewerEls().forEach(el => { el.style.transition = 'none'; el.style.transform = ''; });
    renderViewer();
    vSlide.busy = false;
  }, 230);
}

function initViewerSwipe() {
  const stage = document.getElementById('viewer-stage');
  const img = document.getElementById('viewer-image');
  const dist = t => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  let x0 = 0, y0 = 0, lx = 0, ly = 0, d0 = 0, s0 = 1, multi = false;
  stage.addEventListener('touchstart', e => {
    if (vSlide.busy) return;
    img.style.transition = 'none';
    if (e.touches.length > 1) { multi = true; d0 = dist(e.touches); s0 = vz.s; }
    else { x0 = lx = e.touches[0].clientX; y0 = ly = e.touches[0].clientY; vSlide.axis = null; vSlide.dx = 0; vSlide.t0 = Date.now(); }
  }, { passive: true });
  stage.addEventListener('touchmove', e => {
    e.preventDefault();
    if (vSlide.busy) return;
    if (e.touches.length > 1) {
      vz.s = Math.min(5, Math.max(1, s0 * dist(e.touches) / d0));
    } else if (vz.s > 1 && !multi) {
      const t = e.touches[0];
      const mx = img.clientWidth * (vz.s - 1) / 2, my = img.clientHeight * (vz.s - 1) / 2;
      vz.x = Math.min(mx, Math.max(-mx, vz.x + t.clientX - lx));
      vz.y = Math.min(my, Math.max(-my, vz.y + t.clientY - ly));
      lx = t.clientX; ly = t.clientY;
    } else if (!multi) {
      const t = e.touches[0], dx = t.clientX - x0, dy = t.clientY - y0;
      if (!vSlide.axis && Math.hypot(dx, dy) > 8) vSlide.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (vSlide.axis === 'x') {
        // no photo on that side: resist
        vSlide.dx = hasViewerNeighbour(dx < 0 ? 1 : -1) ? dx : dx * 0.3;
        slideViewer(vSlide.dx, false);
      }
      return;
    }
    if (vz.s === 1) { vz.x = 0; vz.y = 0; }
    applyViewerZoom();
  }, { passive: false });
  stage.addEventListener('touchend', e => {
    if (e.touches.length) return;
    if (vSlide.busy) return;
    img.style.transition = '';
    const wasMulti = multi; multi = false;
    if (vz.s < 1.05) resetViewerZoom();
    if (wasMulti || vz.s > 1) return;
    if (vSlide.axis === 'x') {
      const dx = vSlide.dx, W = stage.clientWidth, v = Math.abs(dx) / Math.max(1, Date.now() - vSlide.t0);
      const dir = dx < 0 ? 1 : -1;
      if (hasViewerNeighbour(dir) && (Math.abs(dx) > W * 0.2 || v > 0.5)) commitViewerSlide(dir, dx);
      else { slideViewer(0, true); setTimeout(() => viewerEls().forEach(el => { el.style.transition = 'none'; el.style.transform = ''; }), 230); }
    }
    vSlide.axis = null;
  }, { passive: true });
}

function closeViewer() {
  document.getElementById('screen-viewer').classList.remove('viewer-full');
  navigateTo(state.currentAlbumId ? 'screen-album' : 'screen-search');
}

let commentTimer = null;
function handleCommentAutoSave() {
  const status = document.getElementById('comment-save-status');
  status.textContent = 'กำลังบันทึก...';
  clearTimeout(commentTimer);
  commentTimer = setTimeout(() => {
    const photo = state.photos.find(p => p.id === state.viewerPhotoIds[state.viewerIndex]);
    if (photo) {
      photo.comment = document.getElementById('viewer-comment-input').value;
      native('set_comment', { id: photo.id, comment: photo.comment });
    }
    status.textContent = 'บันทึกอัตโนมัติแล้ว';
  }, 350);
}

function openInGoogleMaps() {
  const photo = state.photos.find(p => p.id === state.viewerPhotoIds[state.viewerIndex]);
  if (photo && photo.lat !== null) {
    AndroidBridge.openGoogleMaps(photo.lat, photo.lng);
  }
}

function shareCurrentGeneral() {
  const photo = state.photos.find(p => p.id === state.viewerPhotoIds[state.viewerIndex]);
  if (photo) AndroidBridge.shareGeneral([photo.id], true);
}

function openLineShareSheet() {
  const photo = state.photos.find(p => p.id === state.viewerPhotoIds[state.viewerIndex]);
  if (!photo) return;

  openModal(`
    <div class="modal-handle"></div>
    <h3 class="modal-title">${renderIconHtml('share', 32)} แชร์เข้า LINE</h3>
    <p style="font-size:0.86rem; color:var(--text-secondary); margin:0 0 12px 0;">เลือกรูปแบบการส่งข้อมูลเข้าห้องแชท LINE</p>
    <div style="display:flex; flex-direction:column; gap:10px;">
      <button class="btn btn-secondary" style="width:100%; justify-content:flex-start;" onclick="closeModal(); AndroidBridge.shareLine('${photo.id}', 'image_only', '')">
        ${renderIconHtml('gallery', 24)}
        <span>ส่งเฉพาะรูปภาพ</span>
      </button>
      <button class="btn btn-line" style="width:100%; justify-content:flex-start;" onclick="closeModal(); AndroidBridge.shareLine('${photo.id}', 'text')">
        ${renderIconHtml('gps', 24)}
        <span>ส่งคอมเมนต์ + ตำแหน่ง</span>
      </button>
    </div>
  `);
}

function deleteCurrentPhotoToTrash() {
  confirmModal('ลบรูปนี้?', 'รูปจะถูกย้ายไปถังขยะ กู้คืนได้ภายใน 30 วัน', 'ยืนยันการลบ', 'deleteCurrentPhotoNow()');
}

function deleteCurrentPhotoNow() {
  const photo = state.photos.find(p => p.id === state.viewerPhotoIds[state.viewerIndex]);
  if (!photo) return;
  dropGallery([photo]);
  photo.inTrash = true;
  native('trash', { ids: [photo.id] });
  state.viewerPhotoIds.splice(state.viewerIndex, 1);
  updateSmartTrashIcons();
  showToast('ย้ายรูปไปถังขยะแล้ว');
  if (state.viewerPhotoIds.length === 0) {
    closeViewer();
  } else {
    state.viewerIndex = Math.min(state.viewerIndex, state.viewerPhotoIds.length - 1);
    renderViewer();
  }
}

// ==========================================================================
// SCREEN D: Album Map Overview (Leaflet + OpenStreetMap)
// ==========================================================================
function openAlbumMap() {
  navigateTo('screen-map');
  const album = state.albums.find(a => a.id === state.currentAlbumId);
  const subIds = state.albums.filter(a => a.parentId === album.id).map(a => a.id);
  const geoPhotos = state.photos.filter(p =>
    !p.inTrash &&
    (p.albumId === album.id || subIds.includes(p.albumId)) &&
    p.lat !== null && p.lng !== null
  );

  document.getElementById('map-subtitle').textContent = `${album.name} (${geoPhotos.length} จุดพิกัด)`;
  const mapContainer = document.getElementById('map-container');
  const emptyEl = document.getElementById('map-empty-state');
  document.getElementById('map-pin-card').style.display = 'none';

  if (geoPhotos.length === 0) {
    mapContainer.style.display = 'none';
    emptyEl.style.display = 'flex';
    return;
  }

  mapContainer.style.display = 'block';
  emptyEl.style.display = 'none';

  if (typeof L !== 'undefined') {
    setTimeout(() => {
      if (state.leafletMap) state.leafletMap.remove();
      state.leafletMap = L.map('leaflet-map');
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
      }).addTo(state.leafletMap);

      const bounds = [];
      const customPinIcon = L.divIcon({
        html: renderIconHtml('gps', 34),
        className: '',
        iconSize: [34, 34],
        iconAnchor: [17, 32]
      });

      geoPhotos.forEach(p => {
        bounds.push([p.lat, p.lng]);
        const marker = L.marker([p.lat, p.lng], { icon: customPinIcon }).addTo(state.leafletMap);
        marker.on('click', () => selectMapPin(p));
      });
      state.leafletMap.fitBounds(bounds, { padding: [45, 45], maxZoom: 16 });
      selectMapPin(geoPhotos[0]);
    }, 60);
  } else {
    selectMapPin(geoPhotos[0]);
  }
}

function selectMapPin(photo) {
  state.selectedMapPhotoId = photo.id;
  document.getElementById('map-pin-card').style.display = 'flex';
  document.getElementById('map-card-img').src = photo.src;
  document.getElementById('map-card-date').textContent = `${photo.dateLabel} • ${photo.timeLabel}`;
  document.getElementById('map-card-addr').textContent = photo.address || `${photo.lat.toFixed(5)}, ${photo.lng.toFixed(5)}`;
}

function openPhotoFromMapCard() {
  if (state.selectedMapPhotoId) {
    openViewer(state.selectedMapPhotoId, [state.selectedMapPhotoId]);
  }
}

// ==========================================================================
// SCREEN E: Global Search Across All Albums
// ==========================================================================
function renderGlobalSearch() {
  const q = document.getElementById('global-search-input').value.trim().toLowerCase();
  const activePhotos = state.photos.filter(p => !p.inTrash);

  const matched = activePhotos.filter(p => {
    if (!q) return true;
    const alb = state.albums.find(a => a.id === p.albumId);
    const albName = alb ? alb.name.toLowerCase() : '';
    return (
      (p.comment && p.comment.toLowerCase().includes(q)) ||
      (p.address && p.address.toLowerCase().includes(q)) ||
      (p.dateLabel && p.dateLabel.toLowerCase().includes(q)) ||
      albName.includes(q)
    );
  });

  document.getElementById('search-result-count').textContent = `พบ ${matched.length} รูป`;
  const grid = document.getElementById('search-results-grid');
  const ids = matched.map(m => m.id);

  grid.innerHTML = matched.map(p => {
    const alb = state.albums.find(a => a.id === p.albumId);
    return `
      <div class="photo-tile" onclick="openViewer('${p.id}', ${JSON.stringify(ids).replace(/"/g, '&quot;')})">
        ${thumbImg(p)}
        <div class="tile-caption-bar"><span translate="no">${escapeHtml(alb ? alb.name : '')}</span></div>
      </div>
    `;
  }).join('');
}

// ==========================================================================
// SCREEN F: Trash
// ==========================================================================
function renderTrash() {
  updateSmartTrashIcons();
  const trashed = state.photos.filter(p => p.inTrash);
  const grid = document.getElementById('trash-grid');
  const empty = document.getElementById('trash-empty-state');
  const dock = document.getElementById('trash-bottom-dock');
  const clearBtn = document.getElementById('btn-empty-trash');

  if (trashed.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'flex';
    dock.style.display = 'none';
    clearBtn.style.display = 'none';
    return;
  }

  empty.style.display = 'none';
  dock.style.display = 'flex';
  clearBtn.style.display = 'inline-flex';

  grid.innerHTML = trashed.map(p => {
    const alb = state.albums.find(a => a.id === p.albumId);
    const isSel = state.selectedTrashIds.has(p.id);
    return `
      <div class="photo-tile ${isSel ? 'selected' : ''}" onclick="toggleTrashItem('${p.id}')">
        <div class="select-check">${isSel ? '✓' : ''}</div>
        ${thumbImg(p)}
        <div class="tile-caption-bar">${alb ? `<span translate="no">${escapeHtml(alb.name)}</span>` : 'ไม่ทราบอัลบั้ม'}</div>
      </div>
    `;
  }).join('');
}

function toggleTrashItem(id) {
  if (state.selectedTrashIds.has(id)) state.selectedTrashIds.delete(id);
  else state.selectedTrashIds.add(id);
  renderTrash();
}

function toggleSelectAllTrash() {
  const trashed = state.photos.filter(p => p.inTrash);
  if (state.selectedTrashIds.size === trashed.length) state.selectedTrashIds.clear();
  else trashed.forEach(p => state.selectedTrashIds.add(p.id));
  renderTrash();
}

function restoreSelectedTrash() {
  if (state.selectedTrashIds.size === 0) return showToast('กรุณาเลือกรูปที่จะกู้คืน');
  state.photos.forEach(p => {
    if (state.selectedTrashIds.has(p.id)) p.inTrash = false;
  });
  native('restore', { ids: [...state.selectedTrashIds] });
  const count = state.selectedTrashIds.size;
  state.selectedTrashIds.clear();
  renderTrash();
  showToast(`กู้คืน ${count} รูปเรียบร้อยแล้ว`);
}

function confirmDeleteTrashPermanent() {
  if (state.selectedTrashIds.size === 0) return showToast('กรุณาเลือกรูปที่จะลบถาวร');
  openModal(`
    <div class="modal-handle"></div>
    <h3 class="modal-title" style="color:var(--danger);">${renderIconHtml('trash_full', 24)} ยืนยันการลบถาวร?</h3>
    <p style="font-size:0.9rem; color:var(--text-secondary);">รูปที่เลือกจำนวน ${state.selectedTrashIds.size} รูปจะถูกลบออกจากเครื่องถาวร ไม่สามารถกู้คืนได้</p>
    <div class="modal-btn-row">
      <button class="btn btn-secondary" onclick="closeModal()">ยกเลิก</button>
      <button class="btn btn-danger" onclick="executeDeleteTrashPermanent()">ลบถาวร</button>
    </div>
  `);
}

function executeDeleteTrashPermanent() {
  native('delete_forever', { ids: [...state.selectedTrashIds] });
  state.photos = state.photos.filter(p => !state.selectedTrashIds.has(p.id));
  state.selectedTrashIds.clear();
  closeModal();
  renderTrash();
  showToast('ลบถาวรเรียบร้อยแล้ว');
}

function confirmEmptyTrash() {
  openModal(`
    <div class="modal-handle"></div>
    <h3 class="modal-title" style="color:var(--danger);">${renderIconHtml('trash_full', 24)} ล้างถังขยะทั้งหมด?</h3>
    <p style="font-size:0.9rem; color:var(--text-secondary);">รูปทั้งหมดในถังขยะจะถูกลบถาวรทันทีและไม่สามารถย้อนกลับได้</p>
    <div class="modal-btn-row">
      <button class="btn btn-secondary" onclick="closeModal()">ยกเลิก</button>
      <button class="btn btn-danger" onclick="native('empty_trash'); state.photos = state.photos.filter(p => !p.inTrash); state.selectedTrashIds.clear(); closeModal(); renderTrash(); showToast('ล้างถังขยะแล้ว');">ล้างทั้งหมด</button>
    </div>
  `);
}

// ==========================================================================
// SCREEN G: Backup & Restore Simulation
// ==========================================================================
function showBackupProgress(label, done, total) {
  document.getElementById('backup-progress-card').style.display = 'block';
  document.getElementById('backup-summary-text').textContent = '';
  document.getElementById('backup-status-text').textContent = `${label} ${done}/${total}`;
  document.getElementById('backup-count-text').textContent = `${total ? Math.round(done / total * 100) : 0}%`;
  document.getElementById('backup-progress-fill').style.width = `${total ? done / total * 100 : 0}%`;
}

function showBackupSummary(text, ok = true) {
  document.getElementById('backup-progress-card').style.display = 'block';
  document.getElementById('backup-status-text').textContent = ok ? 'เสร็จสมบูรณ์' : 'ไม่สำเร็จ';
  document.getElementById('backup-count-text').textContent = ok ? '100%' : '';
  document.getElementById('backup-progress-fill').style.width = ok ? '100%' : '0%';
  document.getElementById('backup-summary-text').textContent = text;
}

window.onBackupProgress = (kind, done, total) =>
  showBackupProgress(kind === 'backup' ? 'กำลังสำรองรูป' : 'กำลังอ่านไฟล์สำรอง', done, total);

// Results from Kotlin: backupDone | restoreDone (error/cancel) | restoreReady (files copied, Rust merges them).
async function handleBackupResult(r) {
  if (r.cancelled) return;
  if (r.error) return showBackupSummary(r.error, false);
  if (r.kind === 'backupDone') {
    return showBackupSummary(`สำรอง ${r.saved} รูปเรียบร้อย ไปที่โฟลเดอร์ ${r.folder}` + (r.failed ? ` (สำรองไม่ได้ ${r.failed} รูป)` : ''), !r.failed || r.saved > 0);
  }
  if (r.kind === 'restoreReady') {
    showBackupProgress('กำลังกู้คืน', 0, 1);
    try {
      const had = new Set(state.photos.map(p => p.id));
      const [snap, rep, noFile, inBackup, filesFound] = await tauri.core.invoke('restore_backup', { dir: r.dir });
      applySnapshot(snap);
      try { // gallery copies with their album folders for what the restore added
        const add = state.photos.filter(p => !had.has(p.id) && p.path && state.albums.some(a => a.id === p.albumId))
          .map(p => ({ path: p.path, names: galleryNames(p.albumId) }));
        if (add.length && window.AndroidNative && window.AndroidNative.exportPhotos) window.AndroidNative.exportPhotos(JSON.stringify(add));
      } catch (_) {}
      showBackupSummary(`กู้คืนสำเร็จ: เพิ่มอัลบั้ม ${rep.albumsAdded} รูปใหม่ ${rep.photosAdded} (มีอยู่แล้ว ${rep.alreadyHad}` + (noFile ? `, ไม่มีไฟล์รูป ${noFile}` : '') + `) • ในไฟล์สำรองมี ${inBackup} รูป พบไฟล์รูป ${filesFound} ไฟล์`);
    } catch (e) {
      if (limitHit(e)) return showBackupSummary('การกู้คืนใช้ได้เฉพาะ Premium', false);
      showBackupSummary(String(e).includes('BAD_BACKUP') ? 'ไฟล์สำรองนี้ไม่ใช่รูปแบบที่รองรับ' : String(e), false);
    }
  }
}

const hasNativeBackup = () => !!(tauri && window.AndroidNative && window.AndroidNative.startBackup);

async function startBackup() {
  if (hasNativeBackup()) {
    try {
      const [path, n] = await tauri.core.invoke('backup_manifest');
      showBackupProgress('กำลังเตรียมสำรอง', 0, n);
      window.AndroidNative.startBackup(path);
    } catch (e) { showToast(String(e)); }
    return;
  }
  if (tauri) return showToast('สำรองข้อมูลใช้ได้เฉพาะในแอพบนมือถือ');
  runProgressTask('กำลังสำรองรูป', 40, 'สำรองข้อมูลครบ 40/40 รายการเรียบร้อยแล้ว');
}

function startRestore() {
  if (!isPremium()) return openPaywall('การกู้คืนข้อมูลสำรองใช้ได้เฉพาะ Premium');
  if (hasNativeBackup()) return window.AndroidNative.startRestore();
  if (tauri) return showToast('กู้คืนข้อมูลใช้ได้เฉพาะในแอพบนมือถือ');
  runProgressTask('กำลังกู้คืนรูปใหม่', 25, 'กู้คืนสำเร็จ: เพิ่มใหม่ 6 รายการ (ข้ามรายการที่มีอยู่แล้ว 19 รายการ)');
}

function runProgressTask(label, total, doneSummary) {
  const card = document.getElementById('backup-progress-card');
  const statusEl = document.getElementById('backup-status-text');
  const countEl = document.getElementById('backup-count-text');
  const fillEl = document.getElementById('backup-progress-fill');
  const sumEl = document.getElementById('backup-summary-text');

  card.style.display = 'block';
  sumEl.textContent = '';
  let step = 0;

  const timer = setInterval(() => {
    step += 5;
    if (step > total) step = total;
    statusEl.textContent = `${label} ${step}/${total}`;
    countEl.textContent = `${Math.round((step / total) * 100)}%`;
    fillEl.style.width = `${(step / total) * 100}%`;

    if (step >= total) {
      clearInterval(timer);
      statusEl.textContent = 'เสร็จสมบูรณ์';
      sumEl.textContent = doneSummary;
    }
  }, 120);
}

// ==========================================================================
// SCREEN H: General Modals (Create, Rename with 3D Fountain Pen, Move, Delete)
// ==========================================================================
function openCreateAlbumModal(parentId) {
  if (!isPremium()) {
    if (!parentId && state.albums.filter(a => !a.parentId).length >= FREE_MAIN_ALBUMS) return limitHit('LIMIT_ALBUMS');
    if (parentId && isLocked(parentId)) return limitHit('LIMIT_LOCKED');
    if (parentId && state.albums.filter(a => a.parentId === parentId).length >= FREE_SUB_ALBUMS) return limitHit('LIMIT_SUBALBUMS');
  }
  const title = parentId ? 'สร้างอัลบั้มย่อยใหม่' : 'สร้างอัลบั้มใหม่';
  openModal(`
    <div class="modal-handle"></div>
    <h3 class="modal-title">${renderIconHtml('folder', 26)} ${title}</h3>
    <input id="new-album-name-input" class="modal-input" type="text" placeholder="ระบุชื่ออัลบั้ม..." autofocus />
    <div class="modal-btn-row">
      <button class="btn btn-secondary" onclick="closeModal()">ยกเลิก</button>
      <button class="btn btn-primary" onclick="confirmCreateAlbum(${parentId ? `'${parentId}'` : 'null'})">สร้าง</button>
    </div>
  `);
}

function confirmCreateAlbum(parentId) {
  const input = document.getElementById('new-album-name-input');
  const name = input.value.trim();
  if (!name) return showToast('กรุณากรอกชื่ออัลบั้ม');
  state.albums.unshift({
    id: 'alb-' + Date.now(),
    parentId: parentId,
    name: name,
    createdAt: '28 พ.ย. 2569'
  });
  closeModal();
  if (parentId) renderAlbumDetail();
  else renderHome();
  showToast('สร้างอัลบั้มเรียบร้อย');
  native('create_album', { name, parentId });
}

function openAlbumContextMenu(albumId) {
  const alb = state.albums.find(a => a.id === albumId);
  if (!alb) return;
  openModal(`
    <div class="modal-handle"></div>
    <h3 class="modal-title">${renderIconHtml('folder', 26)} <span translate="no">${escapeHtml(alb.name)}</span></h3>
    <div style="display:flex; flex-direction:column; gap:10px; margin-top:12px;">
      <button class="btn btn-secondary" style="width:100%; justify-content:flex-start;" onclick="openRenameAlbumModal('${alb.id}')">
        ${renderIconHtml('pen', 24)}
        <span>เปลี่ยนชื่ออัลบั้ม</span>
      </button>
      <button class="btn btn-danger-soft" style="width:100%; justify-content:flex-start;" onclick="confirmDeleteAlbum('${alb.id}')">
        ${renderIconHtml('trash_empty', 24)}
        <span>ลบอัลบั้ม (พร้อมอัลบั้มย่อยและรูปข้างใน)</span>
      </button>
    </div>
  `);
}

function openRenameAlbumModal(albumId) {
  const alb = state.albums.find(a => a.id === albumId);
  openModal(`
    <div class="modal-handle"></div>
    <h3 class="modal-title">${renderIconHtml('pen', 26)} เปลี่ยนชื่ออัลบั้ม</h3>
    <input id="rename-album-input" class="modal-input" type="text" value="${escapeHtml(alb.name)}" />
    <div class="modal-btn-row">
      <button class="btn btn-secondary" onclick="closeModal()">ยกเลิก</button>
      <button class="btn btn-primary" onclick="executeRenameAlbum('${alb.id}')">บันทึก</button>
    </div>
  `);
}

function executeRenameAlbum(albumId) {
  const alb = state.albums.find(a => a.id === albumId);
  const newName = document.getElementById('rename-album-input').value.trim();
  if (!newName) return showToast('กรุณากรอกชื่ออัลบั้ม');
  const oldNames = galleryNames(albumId);
  alb.name = newName;
  try { if (window.AndroidNative && window.AndroidNative.renameGalleryFolder) window.AndroidNative.renameGalleryFolder(JSON.stringify(oldNames), JSON.stringify(galleryNames(albumId))); } catch (_) {}
  native('rename_album', { id: albumId, name: newName });
  closeModal();
  if (state.currentScreen === 'screen-album') renderAlbumDetail();
  else renderHome();
  showToast('เปลี่ยนชื่ออัลบั้มแล้ว');
}

function toggleHomeSelect() {
  state.homeSelectMode = !state.homeSelectMode;
  state.homeSelected.clear();
  renderHome();
}

function toggleHomeAlbum(id) {
  if (state.homeSelected.has(id)) state.homeSelected.delete(id); else state.homeSelected.add(id);
  renderHome();
}

function selectAllHomeAlbums() {
  const all = state.albums.filter(a => a.parentId === null).map(a => a.id);
  if (state.homeSelected.size === all.length) state.homeSelected.clear(); else all.forEach(id => state.homeSelected.add(id));
  renderHome();
}

function confirmDeleteSelectedAlbums() {
  const n = state.homeSelected.size;
  if (!n) return showToast('กรุณาเลือกอัลบั้มก่อน');
  confirmModal(`ลบ ${n} อัลบั้ม?`, 'อัลบั้มย่อยและรูปภาพทั้งหมดภายในอัลบั้มที่เลือกจะถูกลบถาวร', 'ยืนยันการลบ', 'deleteSelectedAlbumsNow()');
}

async function removeAlbums(ids) {
  for (const id of ids) {
    const gone = [id, ...state.albums.filter(a => a.parentId === id).map(a => a.id)];
    dropGallery(state.photos.filter(p => gone.includes(p.albumId)));
    dropGalleryFolder(id);
    state.albums = state.albums.filter(a => !gone.includes(a.id));
    state.photos = state.photos.filter(p => !gone.includes(p.albumId));
    await native('delete_album', { id });
  }
  closeModal();
  showToast(`ลบ ${ids.length} อัลบั้มเรียบร้อยแล้ว`);
}

async function deleteSelectedAlbumsNow() {
  const ids = [...state.homeSelected];
  await removeAlbums(ids);
  state.homeSelected.clear();
  state.homeSelectMode = false;
  renderHome();
}

function toggleSubSelect() {
  state.subSelectMode = !state.subSelectMode;
  state.subSelected.clear();
  renderAlbumDetail();
}

function toggleSubAlbum(id) {
  if (state.subSelected.has(id)) state.subSelected.delete(id); else state.subSelected.add(id);
  renderAlbumDetail();
}

function selectAllSubs() {
  const all = state.albums.filter(a => a.parentId === state.currentAlbumId).map(a => a.id);
  if (state.subSelected.size === all.length) state.subSelected.clear(); else all.forEach(id => state.subSelected.add(id));
  renderAlbumDetail();
}

function confirmDeleteSelectedSubs() {
  const n = state.subSelected.size;
  if (!n) return showToast('กรุณาเลือกอัลบั้มก่อน');
  confirmModal(`ลบ ${n} อัลบั้ม?`, 'รูปภาพทั้งหมดภายในอัลบั้มที่เลือกจะถูกลบถาวร', 'ยืนยันการลบ', 'deleteSelectedSubsNow()');
}

async function deleteSelectedSubsNow() {
  await removeAlbums([...state.subSelected]);
  state.subSelected.clear();
  state.subSelectMode = false;
  renderAlbumDetail();
}

function openSearch() { state.searchFrom = state.currentScreen; navigateTo('screen-search'); }
function closeSearch() { navigateTo(state.searchFrom || 'screen-home'); }

function confirmDeleteAlbum(albumId) {
  const alb = state.albums.find(a => a.id === albumId);
  openModal(`
    <div class="modal-handle"></div>
    <h3 class="modal-title" style="color:var(--danger);">${renderIconHtml('trash_full', 24)} ลบอัลบั้ม "<span translate="no">${escapeHtml(alb.name)}</span>"?</h3>
    <p style="font-size:0.88rem; color:var(--text-secondary);">อัลบั้มย่อยและรูปภาพทั้งหมดภายในอัลบั้มนี้จะถูกลบไปด้วย</p>
    <div class="modal-btn-row">
      <button class="btn btn-secondary" onclick="closeModal()">ยกเลิก</button>
      <button class="btn btn-danger" onclick="executeDeleteAlbum('${alb.id}')">ยืนยันการลบ</button>
    </div>
  `);
}

function executeDeleteAlbum(albumId) {
  const subIds = state.albums.filter(a => a.parentId === albumId).map(a => a.id);
  const allTargetIds = [albumId, ...subIds];
  dropGallery(state.photos.filter(p => allTargetIds.includes(p.albumId)));
  dropGalleryFolder(albumId);
  state.albums = state.albums.filter(a => !allTargetIds.includes(a.id));
  state.photos = state.photos.filter(p => !allTargetIds.includes(p.albumId));
  native('delete_album', { id: albumId });
  closeModal();
  if (state.currentScreen === 'screen-album') renderAlbumDetail();
  else renderHome();
  showToast('ลบอัลบั้มเรียบร้อยแล้ว');
}

function openMoveModal() {
  if (state.selectedPhotoIds.size === 0) return showToast('กรุณาเลือกรูปก่อน');
  const targets = state.albums.filter(a => a.id !== state.currentAlbumId);
  openModal(`
    <div class="modal-handle"></div>
    <h3 class="modal-title">${renderIconHtml('folder', 26)} ย้าย ${state.selectedPhotoIds.size} รูปไปยังอัลบั้ม</h3>
    <div style="display:flex; flex-direction:column; gap:8px; max-height:50vh; overflow-y:auto; margin-top:10px;">
      ${targets.map(t => `
        <button class="btn btn-secondary" style="width:100%; justify-content:flex-start;" onclick="executeMovePhotos('${t.id}')">
          ${t.parentId ? '<span style="opacity:0.6;">↳</span>' : ''}
          ${renderIconHtml(t.parentId ? 'folder' : 'camera', 22)}
          <span><span translate="no">${escapeHtml(t.name)}</span></span>
        </button>
      `).join('')}
    </div>
  `);
}

function executeMovePhotos(targetAlbumId) {
  state.photos.forEach(p => {
    if (state.selectedPhotoIds.has(p.id)) p.albumId = targetAlbumId;
  });
  native('move_photos', { ids: [...state.selectedPhotoIds], target: targetAlbumId });
  const count = state.selectedPhotoIds.size;
  state.selectedPhotoIds.clear();
  state.multiSelectMode = false;
  closeModal();
  renderAlbumDetail();
  showToast(`ย้าย ${count} รูปเรียบร้อยแล้ว`);
}

function showPermissionErrorModal(permissionType) {
  openModal(`
    <div class="modal-handle"></div>
    <h3 class="modal-title">${renderIconHtml('gps', 24)} ไม่ได้รับอนุญาตเข้าถึง${permissionType}</h3>
    <p style="font-size:0.88rem; color:var(--text-secondary);">กรุณาเปิดสิทธิ์${permissionType}ในการตั้งค่าของแอป Android เพื่อใช้งานฟีเจอร์นี้</p>
    <div class="modal-btn-row">
      <button class="btn btn-secondary" onclick="closeModal()">ปิด</button>
      <button class="btn btn-primary" onclick="closeModal(); showToast('เปิดหน้าตั้งค่าสิทธิ์ของแอป');">ไปที่ตั้งค่า</button>
    </div>
  `);
}

// Modal & Toast Utilities
function openModal(html) {
  document.getElementById('modal-content').innerHTML = html;
  document.getElementById('modal-backdrop').classList.add('open');
}

function closeModal() {
  document.getElementById('modal-backdrop').classList.remove('open');
}

function closeModalOnBackdrop(e) {
  if (e.target.id === 'modal-backdrop') closeModal();
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Not on Google Play: CI publishes every build as a GitHub Release; offer it when it is newer than this install.
const RELEASES_API = 'https://api.github.com/repos/naoya19/Albumme-GPS/releases/latest';
const appBuild = () => parseInt(window.AndroidNative && window.AndroidNative.appBuild && window.AndroidNative.appBuild()) || 0;
let appUpdate = null; // { build, url } when a newer release exists

function showUpdateDots() {
  for (const id of ['settings-dot', 'about-dot']) document.getElementById(id).hidden = !appUpdate;
  document.getElementById('about-sub').textContent = appUpdate ? `มีเวอร์ชันใหม่ (build ${appUpdate.build})` : 'เวอร์ชันของแอพและการอัปเดต';
}

// Returns 'new' | 'latest' | 'error'. Quiet at startup; About shows the result.
async function checkForUpdate() {
  const mine = appBuild();
  if (!mine) return 'error';
  try {
    const rel = await (await fetch(RELEASES_API, { signal: AbortSignal.timeout(6000) })).json();
    const build = parseInt(String(rel.tag_name).replace('build-', ''));
    const apk = (rel.assets || []).find((a) => a.name.endsWith('.apk'));
    if (!(build > mine) || !apk) { appUpdate = null; showUpdateDots(); return 'latest'; }
    appUpdate = { build, url: apk.browser_download_url };
    showUpdateDots();
    return 'new';
  } catch (_) { return 'error'; }
}

function openAbout() {
  const b = appBuild();
  openModal(`<div class="modal-handle"></div>
    <h3 class="modal-title">Albumme GPS</h3>
    <p style="margin:4px 0 12px; color:var(--text-secondary);">${b ? `build ${b}` : 'build ไม่ทราบ (เปิดนอกแอพ)'}</p>
    ${appUpdate
      ? `<button class="btn btn-primary" id="about-update" style="width:100%">มีเวอร์ชันใหม่ (build ${appUpdate.build}) กดเพื่อดาวน์โหลดและติดตั้ง</button>`
      : `<p style="margin:0 0 10px;">เป็นรุ่นล่าสุดแล้ว</p><button class="btn btn-secondary" id="about-check" style="width:100%">ตรวจสอบอัปเดต</button>`}`);
  const up = document.getElementById('about-update');
  if (up) up.onclick = () => window.AndroidNative.openExternalUrl(appUpdate.url);
  const ck = document.getElementById('about-check');
  if (ck) ck.onclick = async () => {
    ck.textContent = 'กำลังตรวจสอบ...';
    const r = await checkForUpdate();
    if (r === 'error') showToast('ตรวจสอบอัปเดตไม่ได้ (ไม่มีอินเทอร์เน็ตหรือเชื่อมต่อ GitHub ไม่ได้)');
    openAbout();
  };
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initViewerSwipe();
  initPicker();
  hydrateStaticIcons();
  if (tauri) { state.albums = []; state.photos = []; }
  renderHome();
  native('load').then(() => window.drainNative());
  initPremium();
  checkForUpdate();
});
