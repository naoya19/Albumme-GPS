/* ==========================================================================
   Albumme GPS — Interactive UI Controller & Android WebView Bridge Ready
   ========================================================================== */

// Native Android Bridge Adapter (Connect your Kotlin/Java @JavascriptInterface here)
const AndroidBridge = {
  takePhoto: (albumId) => {
    if (nativeNotReady()) return showToast('ฟีเจอร์นี้จะเพิ่มในขั้นถัดไป');
    if (window.AndroidNative && window.AndroidNative.takePhoto) {
      window.AndroidNative.takePhoto(albumId);
    } else {
      simulateAddPhoto(albumId, true);
    }
  },
  pickGallery: (albumId) => {
    if (nativeNotReady()) return showToast('ฟีเจอร์นี้จะเพิ่มในขั้นถัดไป');
    if (window.AndroidNative && window.AndroidNative.pickGallery) {
      window.AndroidNative.pickGallery(albumId);
    } else {
      simulateAddPhoto(albumId, false);
    }
  },
  shareGeneral: (photoIds) => {
    if (nativeNotReady()) return showToast('ฟีเจอร์นี้จะเพิ่มในขั้นถัดไป');
    if (window.AndroidNative && window.AndroidNative.shareGeneral) {
      window.AndroidNative.shareGeneral(JSON.stringify(photoIds));
    } else {
      showToast(`เปิดเมนูแชร์ของระบบ (${photoIds.length} รูป)`);
    }
  },
  shareLine: (photoId, mode, textPayload) => {
    if (nativeNotReady()) return showToast('ฟีเจอร์นี้จะเพิ่มในขั้นถัดไป');
    if (window.AndroidNative && window.AndroidNative.shareLine) {
      window.AndroidNative.shareLine(photoId, mode, textPayload);
    } else {
      showToast(mode === 'image_only' ? 'ส่งเฉพาะรูปเข้า LINE แล้ว' : 'ส่งรูป + คอมเมนต์ + ลิงก์พิกัดเข้า LINE แล้ว');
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

// Native storage (Tauri + Rust core). In a plain browser `__TAURI__` is missing,
// so the sample data below stays in memory and the UI works as a demo.
const tauri = window.__TAURI__;
const nativeNotReady = () => tauri && !window.AndroidNative;

function rerender() {
  const fn = { 'screen-home': renderHome, 'screen-album': renderAlbumDetail, 'screen-trash': renderTrash, 'screen-search': renderGlobalSearch }[state.currentScreen];
  if (fn) fn();
}

function applySnapshot(snap) {
  state.albums = snap.albums;
  state.photos = snap.photos.map(p => ({ ...p, src: tauri.core.convertFileSrc(p.path) }));
  rerender();
}

// Screens update optimistically, then this replaces the state with the saved truth
// (or reloads it if the change failed).
async function native(cmd, args = {}) {
  if (!tauri) return;
  try {
    applySnapshot(await tauri.core.invoke(cmd, args));
  } catch (e) {
    showToast(String(e));
    try { applySnapshot(await tauri.core.invoke('load')); } catch (_) { /* keep what is on screen */ }
  }
}

// Sample Initial Data (Thai Buddhist Era Dates)
const state = {
  currentScreen: 'screen-home',
  currentAlbumId: null,
  multiSelectMode: false,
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
    { id: 'alb-3', parentId: null, name: 'อัลบั้มเปล่า (ทดสอบไอคอนปก)', createdAt: '27 พ.ย. 2569' }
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

// Navigation Helper
function navigateTo(screenId) {
  document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
  document.getElementById(screenId).classList.add('active');
  state.currentScreen = screenId;

  if (screenId === 'screen-home') renderHome();
  if (screenId === 'screen-album') renderAlbumDetail();
  if (screenId === 'screen-search') renderGlobalSearch();
  if (screenId === 'screen-trash') renderTrash();
}

// ==========================================================================
// SCREEN A: Home (Top-level Albums)
// ==========================================================================
function renderHome() {
  const query = document.getElementById('album-search-input').value.trim().toLowerCase();
  const topAlbums = state.albums.filter(a => a.parentId === null && a.name.toLowerCase().includes(query));

  const trashCount = state.photos.filter(p => p.inTrash).length;
  const badge = document.getElementById('trash-badge');
  badge.style.display = trashCount > 0 ? 'flex' : 'none';
  badge.textContent = trashCount;

  const listEl = document.getElementById('album-list-container');
  const emptyEl = document.getElementById('home-empty-state');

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
      ? `<img src="${latestPhoto.src}" alt="${alb.name}" loading="lazy" />`
      : `<span style="font-size:26px;">📷</span>`;

    const subText = subAlbums.length > 0 ? ` • ${subAlbums.length} อัลบั้มย่อย` : '';

    return `
      <div class="album-card" onclick="openAlbum('${alb.id}')" oncontextmenu="event.preventDefault(); openAlbumContextMenu('${alb.id}')">
        <div class="album-cover">${coverHtml}</div>
        <div class="album-info">
          <h3 class="album-name">${escapeHtml(alb.name)}</h3>
          <div class="album-meta tabular-nums">
            <span>${albumPhotos.length} รูป${subText}</span>
          </div>
        </div>
        <button class="album-more-btn" onclick="event.stopPropagation(); openAlbumContextMenu('${alb.id}')" aria-label="จัดการอัลบั้ม">
          ⋮
        </button>
      </div>
    `;
  }).join('');
}

function openAlbum(albumId) {
  state.currentAlbumId = albumId;
  state.multiSelectMode = false;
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

  // Sub-albums (Allowed only if current album is top-level: parentId === null)
  const subWrapper = document.getElementById('subalbums-wrapper');
  const subBtn = document.getElementById('btn-new-subalbum');
  if (album.parentId === null) {
    const subs = state.albums.filter(a => a.parentId === album.id);
    subWrapper.style.display = 'block';
    subBtn.style.display = 'inline-flex';
    document.getElementById('subalbum-count-label').textContent = subs.length;
    document.getElementById('subalbum-grid').innerHTML = subs.map(s => {
      const count = state.photos.filter(p => !p.inTrash && p.albumId === s.id).length;
      return `
        <div class="subalbum-chip" onclick="openAlbum('${s.id}')" oncontextmenu="event.preventDefault(); openAlbumContextMenu('${s.id}')">
          <div class="subalbum-icon">📁</div>
          <div class="subalbum-text">
            <div class="subalbum-title">${escapeHtml(s.name)}</div>
            <div class="subalbum-count tabular-nums">${count} รูป</div>
          </div>
          <span onclick="event.stopPropagation(); openAlbumContextMenu('${s.id}')" style="color:var(--text-muted); padding:4px;">⋮</span>
        </div>
      `;
    }).join('');
  } else {
    subWrapper.style.display = 'none';
    subBtn.style.display = 'none';
  }

  // Photos in this album
  const photos = state.photos.filter(p => !p.inTrash && p.albumId === album.id);
  document.getElementById('album-view-subtitle').textContent = `${photos.length} รูปในอัลบั้มนี้`;
  document.getElementById('album-photo-count-label').textContent = `${photos.length} รูป`;

  // Toggle Multi-select UI
  document.getElementById('btn-toggle-select').textContent = state.multiSelectMode ? 'ยกเลิก' : 'เลือก';
  document.getElementById('album-fab-dock').style.display = state.multiSelectMode ? 'none' : 'flex';
  document.getElementById('album-select-dock').style.display = state.multiSelectMode ? 'flex' : 'none';
  document.getElementById('btn-share-selected').textContent = `แชร์ (${state.selectedPhotoIds.size})`;

  const groupedEl = document.getElementById('album-photos-grouped');
  const emptyEl = document.getElementById('album-empty-state');

  if (photos.length === 0) {
    groupedEl.innerHTML = '';
    emptyEl.style.display = 'flex';
    return;
  }

  emptyEl.style.display = 'none';

  // Group photos by dateLabel
  const groups = {};
  photos.forEach(p => {
    if (!groups[p.dateLabel]) groups[p.dateLabel] = [];
    groups[p.dateLabel].push(p);
  });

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
    ? `<div class="gps-pin-badge"><span class="dot"></span>📍</div>`
    : '';
  const checkOverlay = state.multiSelectMode
    ? `<div class="select-check">${isSelected ? '✓' : ''}</div>`
    : '';

  const clickAction = state.multiSelectMode
    ? `togglePhotoSelection('${photo.id}')`
    : `openViewer('${photo.id}', ${JSON.stringify(contextList.map(x => x.id)).replace(/"/g, '&quot;')})`;

  return `
    <div class="photo-tile ${isSelected ? 'selected' : ''}" onclick="${clickAction}">
      ${checkOverlay}
      <img src="${photo.src}" alt="" loading="lazy" />
      ${gpsBadge}
    </div>
  `;
}

function toggleMultiSelect() {
  state.multiSelectMode = !state.multiSelectMode;
  state.selectedPhotoIds.clear();
  renderAlbumDetail();
}

function togglePhotoSelection(photoId) {
  if (state.selectedPhotoIds.has(photoId)) {
    state.selectedPhotoIds.delete(photoId);
  } else {
    state.selectedPhotoIds.add(photoId);
  }
  renderAlbumDetail();
}

function selectAllInAlbum() {
  const photos = state.photos.filter(p => !p.inTrash && p.albumId === state.currentAlbumId);
  if (state.selectedPhotoIds.size === photos.length) {
    state.selectedPhotoIds.clear();
  } else {
    photos.forEach(p => state.selectedPhotoIds.add(p.id));
  }
  renderAlbumDetail();
}

function moveSelectedToTrash() {
  if (state.selectedPhotoIds.size === 0) return showToast('กรุณาเลือกรูปก่อน');
  state.photos.forEach(p => {
    if (state.selectedPhotoIds.has(p.id)) p.inTrash = true;
  });
  native('trash', { ids: [...state.selectedPhotoIds] });
  const count = state.selectedPhotoIds.size;
  state.selectedPhotoIds.clear();
  state.multiSelectMode = false;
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
  AndroidBridge.takePhoto(state.currentAlbumId);
}

function triggerImportGallery() {
  AndroidBridge.pickGallery(state.currentAlbumId);
}

function simulateAddPhoto(albumId, withGps) {
  const newId = 'p-' + Date.now();
  state.photos.unshift({
    id: newId,
    albumId: albumId,
    dateLabel: '27 พฤศจิกายน 2569',
    timeLabel: '18:30 น.',
    lat: withGps ? 13.756331 : null,
    lng: withGps ? 100.501762 : null,
    address: withGps ? 'หน้างานตรวจรับจุดใหม่ กรุงเทพฯ' : '',
    comment: '',
    inTrash: false,
    src: 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect width="400" height="400" fill="${withGps ? '#0D9488' : '#64748B'}"/><text x="50%" y="50%" fill="#FFF" font-family="sans-serif" font-size="20" text-anchor="middle">${withGps ? 'รูปถ่ายใหม่ + GPS' : 'รูปนำเข้าจากคลัง'}</text></svg>`)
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
  navigateTo('screen-viewer');
  renderViewer();
}

function renderViewer() {
  const photoId = state.viewerPhotoIds[state.viewerIndex];
  const photo = state.photos.find(p => p.id === photoId);
  if (!photo) return closeViewer();

  const img = document.getElementById('viewer-image');
  img.classList.remove('zoomed');
  img.src = photo.src;

  document.getElementById('viewer-counter').textContent = `${state.viewerIndex + 1} / ${state.viewerPhotoIds.length}`;
  document.getElementById('viewer-comment-input').value = photo.comment || '';
  document.getElementById('comment-save-status').textContent = 'บันทึกอัตโนมัติแล้ว';
  document.getElementById('viewer-date-text').textContent = `${photo.dateLabel} • ${photo.timeLabel}`;

  const gpsTextEl = document.getElementById('viewer-gps-text');
  const gmapsBtn = document.getElementById('btn-open-gmaps');

  if (photo.lat !== null && photo.lng !== null) {
    gpsTextEl.textContent = `📍 ${photo.address || `${photo.lat.toFixed(6)}, ${photo.lng.toFixed(6)}`}`;
    gpsTextEl.style.color = '#F8FAFC';
    gmapsBtn.style.display = 'inline-flex';
  } else {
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

function toggleViewerZoom() {
  document.getElementById('viewer-image').classList.toggle('zoomed');
}

function closeViewer() {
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
  if (photo) AndroidBridge.shareGeneral([photo.id]);
}

function openLineShareSheet() {
  const photo = state.photos.find(p => p.id === state.viewerPhotoIds[state.viewerIndex]);
  if (!photo) return;
  const hasGps = photo.lat !== null && photo.lng !== null;
  const mapsLink = hasGps ? `https://maps.google.com/?q=${photo.lat},${photo.lng}` : '(ไม่มีพิกัด GPS)';
  const textPayload = `${photo.comment || 'รูปถ่ายหน้างาน'}
📍 ${photo.address || ''}
${mapsLink}`.trim();

  openModal(`
    <div class="modal-handle"></div>
    <h3 class="modal-title">แชร์เข้า LINE</h3>
    <p style="font-size:0.86rem; color:var(--text-secondary); margin:0 0 12px 0;">เลือกรูปแบบการส่งข้อมูลเข้าห้องแชท LINE</p>
    <div style="display:flex; flex-direction:column; gap:10px;">
      <button class="btn btn-secondary" style="width:100%; justify-content:flex-start;" onclick="closeModal(); AndroidBridge.shareLine('${photo.id}', 'image_only', '')">
        🖼️ ส่งเฉพาะรูปภาพ
      </button>
      <button class="btn btn-line" style="width:100%; justify-content:flex-start;" onclick="closeModal(); AndroidBridge.shareLine('${photo.id}', 'with_gps', ${JSON.stringify(textPayload).replace(/"/g, '&quot;')})">
        📍 ส่งรูป + คอมเมนต์ + ลิงก์ตำแหน่ง
      </button>
    </div>
  `);
}

function deleteCurrentPhotoToTrash() {
  const photo = state.photos.find(p => p.id === state.viewerPhotoIds[state.viewerIndex]);
  if (!photo) return;
  photo.inTrash = true;
  native('trash', { ids: [photo.id] });
  state.viewerPhotoIds.splice(state.viewerIndex, 1);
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
      if (state.leafletMap) {
        state.leafletMap.remove();
      }
      state.leafletMap = L.map('leaflet-map');
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
      }).addTo(state.leafletMap);

      const bounds = [];
      geoPhotos.forEach(p => {
        bounds.push([p.lat, p.lng]);
        const marker = L.marker([p.lat, p.lng]).addTo(state.leafletMap);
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
        <img src="${p.src}" alt="" loading="lazy" />
        <div class="tile-caption-bar">${escapeHtml(alb ? alb.name : '')}</div>
      </div>
    `;
  }).join('');
}

// ==========================================================================
// SCREEN F: Trash
// ==========================================================================
function renderTrash() {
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
        <img src="${p.src}" alt="" loading="lazy" />
        <div class="tile-caption-bar">${escapeHtml(alb ? alb.name : 'ไม่ทราบอัลบั้ม')}</div>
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
    <h3 class="modal-title" style="color:var(--danger);">ยืนยันการลบถาวร?</h3>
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
    <h3 class="modal-title" style="color:var(--danger);">ล้างถังขยะทั้งหมด?</h3>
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
function startBackupSimulation() {
  if (nativeNotReady()) return showToast('สำรองข้อมูลจะเพิ่มในขั้นถัดไป');
  runProgressTask('กำลังสำรองรูป', 40, 'สำรองข้อมูลครบ 40/40 รายการเรียบร้อยแล้ว');
}

function startRestoreSimulation() {
  if (nativeNotReady()) return showToast('กู้คืนข้อมูลจะเพิ่มในขั้นถัดไป');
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
// SCREEN H: General Modals (Create, Rename, Move, Confirm, Permission Error)
// ==========================================================================
function openCreateAlbumModal(parentId) {
  const title = parentId ? 'สร้างอัลบั้มย่อยใหม่' : 'สร้างอัลบั้มใหม่';
  openModal(`
    <div class="modal-handle"></div>
    <h3 class="modal-title">${title}</h3>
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
    createdAt: '27 พ.ย. 2569'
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
    <h3 class="modal-title">${escapeHtml(alb.name)}</h3>
    <div style="display:flex; flex-direction:column; gap:10px; margin-top:12px;">
      <button class="btn btn-secondary" style="width:100%; justify-content:flex-start;" onclick="openRenameAlbumModal('${alb.id}')">
        ✏️ เปลี่ยนชื่ออัลบั้ม
      </button>
      <button class="btn btn-danger-soft" style="width:100%; justify-content:flex-start;" onclick="confirmDeleteAlbum('${alb.id}')">
        🗑️ ลบอัลบั้ม (พร้อมอัลบั้มย่อยและรูปข้างใน)
      </button>
    </div>
  `);
}

function openRenameAlbumModal(albumId) {
  const alb = state.albums.find(a => a.id === albumId);
  openModal(`
    <div class="modal-handle"></div>
    <h3 class="modal-title">เปลี่ยนชื่ออัลบั้ม</h3>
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
  alb.name = newName;
  native('rename_album', { id: albumId, name: newName });
  closeModal();
  if (state.currentScreen === 'screen-album') renderAlbumDetail();
  else renderHome();
  showToast('เปลี่ยนชื่ออัลบั้มแล้ว');
}

function confirmDeleteAlbum(albumId) {
  const alb = state.albums.find(a => a.id === albumId);
  openModal(`
    <div class="modal-handle"></div>
    <h3 class="modal-title" style="color:var(--danger);">ลบอัลบั้ม "${escapeHtml(alb.name)}"?</h3>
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
    <h3 class="modal-title">ย้าย ${state.selectedPhotoIds.size} รูปไปยังอัลบั้ม</h3>
    <div style="display:flex; flex-direction:column; gap:8px; max-height:50vh; overflow-y:auto; margin-top:10px;">
      ${targets.map(t => `
        <button class="btn btn-secondary" style="width:100%; justify-content:flex-start;" onclick="executeMovePhotos('${t.id}')">
          ${t.parentId ? '↳ 📁' : '📂'} ${escapeHtml(t.name)}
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
    <h3 class="modal-title">ไม่ได้รับอนุญาตเข้าถึง${permissionType}</h3>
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

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
  if (tauri) { state.albums = []; state.photos = []; }
  renderHome();
  native('load');
});
