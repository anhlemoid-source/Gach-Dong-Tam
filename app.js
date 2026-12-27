// ============================================================================
// ĐỒNG TÂM BÁO GIÁ V2.1 — APPLICATION LOGIC (app.js)
// Nâng cấp V2.1:
//  1. Khởi động tức thì (<0.05s) từ bộ nhớ đệm localStorage + đồng bộ ngầm bằng JSONP GET
//  2. Lazy rendering từng tab (tabDirty) giúp cuộn và mở trang siêu mượt trên điện thoại
//  3. Sửa triệt để lỗi Lưu ảnh / Lưu tất cả trên iPhone (Safari & Zalo), Android & Máy tính (+ Tải .ZIP)
//  4. Đồng bộ tăng cỡ chữ app +1 size và ảnh xuất ra +2 size
// ============================================================================

const API_URL = 'https://script.google.com/macros/s/AKfycbwpwJGYPM6i4UimJ_Ne8GBHl9nCL3bmHohJDlVc2q9a3z5ugecAQaiUBXrOHXoJdQdW/exec';

// ============================================================================
// LOGO CHỮ ĐỒNG TÂM CHUẨN (DONGTAM / Vì cuộc sống tươi đẹp)
// ============================================================================
function dtLogoSVG(size) {
  if (size === 'lg') {
    return `<svg class="dt-logo-svg" width="220" height="72" viewBox="0 0 240 78" aria-label="DONGTAM">
      <text x="120" y="39" text-anchor="middle" fill="#9E1B22" font-family="Montserrat,Arial,sans-serif" font-weight="900" font-style="italic" font-size="34" letter-spacing="1">DONGTAM</text>
      <text x="120" y="64" text-anchor="middle" fill="#8A94A6" font-family="Montserrat,Arial,sans-serif" font-weight="500" font-style="italic" font-size="16">Vì cuộc sống tươi đẹp</text>
    </svg>`;
  }
  return `<svg class="dt-logo-svg" width="32" height="32" viewBox="0 0 36 36" aria-label="DT">
    <rect x="1" y="1" width="34" height="34" rx="8" fill="#FDF2F2" stroke="#C8A258" stroke-width="1.2"/>
    <text x="17.5" y="23.5" text-anchor="middle" fill="#9E1B22" font-family="Montserrat,Arial,sans-serif" font-weight="900" font-style="italic" font-size="16">DT</text>
  </svg>`;
}

// ============================================================================
// BỘ ICON TỐI GIẢN NÉT MẢNH ĐỒNG NHẤT (1.45px)
// ============================================================================
const ICONS = {
  home:       '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9.5 20v-6h5v6"/>',
  sparkle:    '<path d="M12 2.5 14.3 9l6.2 2.3-6.2 2.3L12 20l-2.3-6.4L3.5 11.3 9.7 9 12 2.5Z"/><path d="M18.5 3.5v3M17 5h3"/>',
  crown:      '<path d="M3 17.5 5 7l4.5 4L12 5.5 14.5 11 19 7l2 10.5H3Z"/><path d="M4 20.5h16"/>',
  tag:        '<path d="M20.5 11.5 12.5 3.5H5v7.5l8 8a2.1 2.1 0 0 0 3 0l4.5-4.5a2.1 2.1 0 0 0 0-3Z"/><circle cx="8.5" cy="8.5" r="1.2"/>',
  star:       '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
  tile:       '<rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M3 12 12 3M12 21l9-9M7.5 7.5l9 9M3 16.5l4.5 4.5M16.5 3 21 7.5"/>',
  glassblock: '<rect x="3.5" y="5" width="14" height="14" rx="2"/><path d="M7.5 5V3.5h11a2 2 0 0 1 2 2v11H19"/><path d="M7 9.5h7M7 14.5h4"/>',
  roof:       '<path d="M3 12.5 12 5l9 7.5"/><path d="M5 11v7.5h14V11"/><path d="M5 15c2 0 2 1.8 4 1.8s2-1.8 4-1.8 2 1.8 4 1.8 2-1.8 2-1.8"/><path d="M15.5 7.8V5h2.5v4.8"/>',
  pattern:    '<rect x="3" y="3" width="18" height="18" rx="1.5"/><path d="M12 3v18M3 12h18"/><circle cx="7.5" cy="7.5" r="1.6"/><circle cx="16.5" cy="16.5" r="1.6"/><path d="M15 7.5h3M16.5 6v3M6 16.5h3M7.5 15v3"/>',
  sanitary:   '<path d="M5 11.5h14v1.5a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5v-1.5Z"/><path d="M9.5 18v3h5v-3"/><path d="M8 11.5V6.5a2 2 0 0 1 4 0V8"/><path d="M16.5 4.5v2.5M15.2 5.7h2.6"/>',
  adhesive:   '<path d="M6 4h12l1 15.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5L6 4Z"/><path d="M5.7 9h12.6M9 13h6M9 16.5h4"/>',
  grout:      '<rect x="5" y="4" width="9" height="16" rx="1.5"/><path d="M14 7h4.5M14 12h5.5M14 17h4.5"/><path d="M8.5 9v6"/>',
  paint:      '<rect x="4" y="4" width="12" height="5" rx="1.2"/><path d="M16 6.5h3v4l-7 2V15"/><rect x="10.5" y="15" width="3" height="6" rx="1"/>',
  concrete:   '<circle cx="8" cy="16" r="2.3"/><circle cx="12" cy="16" r="2.3"/><circle cx="16" cy="16" r="2.3"/><circle cx="10" cy="12" r="2.3"/><circle cx="14" cy="12" r="2.3"/><circle cx="12" cy="8" r="2.3"/>',
  door:       '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M12 3v18"/><circle cx="10" cy="12" r=".7"/><circle cx="14" cy="12" r=".7"/>',
  search:     '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.8-3.8"/>',
  refresh:    '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v4.5h-4.5"/>',
  gallery:    '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.4"/><path d="m21 15-4.5-4.5-5.5 5.5-2.5-2.5L3 19"/>',
  cart:       '<circle cx="9" cy="19.5" r="1.5"/><circle cx="17.5" cy="19.5" r="1.5"/><path d="M2.5 4h2.8l2.2 10.2a1.5 1.5 0 0 0 1.5 1.2h8.6a1.5 1.5 0 0 0 1.4-1.1l1.8-6.8H6.2"/>',
  external:   '<path d="M14 4h6v6"/><path d="M10 14 20 4"/><path d="M18 13v6a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V7.5A1.5 1.5 0 0 1 5.5 6H11"/>',
  bag:        '<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  logout:     '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  menu:       '<path d="M4 7h16M4 12h16M4 17h16"/>',
  user:       '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  lock:       '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  key:        '<circle cx="8" cy="14" r="3.5"/><path d="M11 11.5 19.5 3M16.5 6l2.5 2.5M14 8.5l2 2"/>',
  send:       '<path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4 18-7Z"/>',
  box:        '<path d="M12 3 4 7.5v9L12 21l8-4.5v-9L12 3Z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
  truck:      '<path d="M2 7h11v9H2V7Z"/><path d="M13 10h4.5L21 13.5V16h-8v-6Z"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  cloud:      '<path d="M6.5 18h11a4 4 0 0 0 .8-7.9A5.5 5.5 0 0 0 7.7 8.4 4.2 4.2 0 0 0 6.5 18Z"/><path d="M12 11v6M9.5 13.5 12 11l2.5 2.5"/>',
  printer:    '<path d="M6 9V4h12v5"/><rect x="4" y="9" width="16" height="8" rx="1.5"/><path d="M7 14h10v6H7v-6Z"/>',
  download:   '<path d="M12 4v11M8 11l4 4 4-4"/><path d="M4 19h16"/>',
  trash:      '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  close:      '<path d="M6 6l12 12M18 6 6 18"/>',
  check:      '<path d="m5 12.5 4.2 4.2L19 7"/>',
  chevRight:  '<path d="m9 6 6 6-6 6"/>'
};

function ic(name, cls) {
  return `<svg class="ic ${cls || ''}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

function hydrateIcons() {
  document.querySelectorAll('[data-ic]').forEach(node => {
    const name = node.getAttribute('data-ic');
    node.innerHTML = ic(name, node.getAttribute('data-ic-cls') || '');
  });
  if (el('auth-dt-logo')) el('auth-dt-logo').innerHTML = dtLogoSVG('lg');
  if (el('top-dt-logo')) el('top-dt-logo').innerHTML = dtLogoSVG('sm');
}

// ============================================================================
// TRẠNG THÁI ỨNG DỤNG & LAZY TAB RENDERING
// ============================================================================
const el = id => document.getElementById(id);
let authToken = localStorage.getItem('dt_v8_token') || '';
let curUser = null;
let curPerms = { canSeeStock: false, canSeeDealerPrice: false, canSeeLogs: false, roleLabel: '' };
let lastStockUpdate = '';

let products = [];
let ngoiList = [];
let kinhList = [];
let gachBongList = [];
let tbvsList = [];
let keoList = [];
let ronList = [];
let sonList = [];

let cart = [];
let gioAnh = [];
let favSet = new Set();
try { cart = JSON.parse(localStorage.getItem('dt_v8_cart') || '[]'); } catch (e) {}
try { gioAnh = JSON.parse(localStorage.getItem('dt_v8_ga') || '[]'); } catch (e) {}
try { favSet = new Set(JSON.parse(localStorage.getItem('dt_v8_fav') || '[]')); } catch (e) {}

let gaMode = localStorage.getItem('dt_v8_gamode') || 'dl';
let gaQual = localStorage.getItem('dt_v8_gaqual') || 'std';
let consultantSig = localStorage.getItem('dt_v8_sig') || '';

let curTab = 'home';
let tabDirty = {
  home: true, gach: true, ngoi: true, kinh: true,
  gachbong: true, tbvs: true, keo: true, ron: true,
  son: true, sale: true, order: true
};

let curNganh = 'all';
let curSize = 'all';
let onlyPromo = false;
let onlyImg = false;
let onlyFav = false;
let stockFilter = 'all';
let saleFilter = 'all';
let gbFilter = 'all';
let tbFilter = 'all';
let ronFilter = 'all';
let sonFilter = 'all';
let curPage = 0;
const PAGE_SIZE = 32;

let curItem = null; // { type, raw }
let curSelectedPrice = 0;
let curSelectedPriceLabel = '';
let dpUnit = 'm2';

// ============================================================================
// TIỆN ÍCH CHUNG & NHẬN DIỆN THIẾT BỊ
// ============================================================================
function toast(msg, ms) {
  const t = el('toast');
  t.textContent = msg;
  t.style.display = 'block';
  clearTimeout(t._tm);
  t._tm = setTimeout(() => { t.style.display = 'none'; }, ms || 3000);
}

function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, m => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[m]));
}

function normVN(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase();
}

function fmt(n) {
  return n > 0 ? Math.round(n).toLocaleString('vi-VN') + ' ₫' : 'Liên hệ';
}

function fmtFace(v) {
  const s = String(v == null ? '' : v).trim();
  if (!s || s === '0') return '';
  return /face/i.test(s) ? s : (s + ' Face');
}

function savePct(base, promo) {
  if (!(base > 0 && promo > 0 && promo < base)) return 0;
  return Math.round(((base - promo) / base) * 100);
}

function num(v) {
  if (typeof v === 'number') return isNaN(v) ? 0 : v;
  if (!v) return 0;
  let s = String(v).replace(/[^\d.,-]/g, '').trim();
  if (!s) return 0;
  if (s.includes('.') && s.includes(',')) {
    s = s.replace(/\./g, '').replace(',', '.');
  } else if (s.includes(',')) {
    const p = s.split(',');
    s = p[p.length - 1].length === 3 ? s.replace(/,/g, '') : s.replace(',', '.');
  } else if (s.includes('.')) {
    const p = s.split('.');
    if (p[p.length - 1].length === 3) s = s.replace(/\./g, '');
  }
  return parseFloat(s) || 0;
}

function pickField(obj, keys) {
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    if (obj[k] !== undefined && obj[k] !== null && String(obj[k]).trim() !== '') return obj[k];
  }
  return '';
}

function guessSonUnit(qc) {
  const s = String(qc || '').toLowerCase();
  if (s.includes('40')) return 'bao';
  if (s.includes('18') || s.includes('20')) return 'thùng';
  return 'lon';
}

function isIOS() {
  const ua = navigator.userAgent || '';
  return /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isZaloWebView() {
  const ua = navigator.userAgent || '';
  return /Zalo|ZaloTheme|ZaloLanguage/i.test(ua);
}

function isAndroid() {
  return /Android/i.test(navigator.userAgent || '');
}

function getDeviceInfo() {
  const ua = navigator.userAgent || '';
  const isMob = /Mobi|Android|iPhone|iPad/i.test(ua);
  const os = isIOS() ? 'iOS' : /Android/i.test(ua) ? 'Android' : /Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'macOS' : 'Khác';
  return (isMob ? 'Mobile' : 'Desktop') + ' · ' + os + (isZaloWebView() ? ' (Zalo)' : '');
}

async function apiPost(body) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    redirect: 'follow',
    body: JSON.stringify(body)
  });
  return res.json();
}

// Gọi JSONP GET siêu nhanh, không dính CORS preflight trên Safari/Zalo
function fetchJSONP(url, timeoutMs) {
  return new Promise((resolve, reject) => {
    const cbName = 'dtCb_' + Date.now() + '_' + Math.floor(Math.random() * 9999);
    let done = false;
    const sc = document.createElement('script');
    const clean = () => {
      done = true;
      clearTimeout(tm);
      try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
      if (sc.parentNode) sc.parentNode.removeChild(sc);
    };
    const tm = setTimeout(() => { if (!done) { clean(); reject(new Error('timeout')); } }, timeoutMs || 12000);
    window[cbName] = data => { if (!done) { clean(); resolve(data); } };
    sc.onerror = () => { if (!done) { clean(); reject(new Error('jsonp_err')); } };
    sc.async = true;
    sc.src = url + (url.includes('?') ? '&' : '?') + 'callback=' + cbName;
    document.head.appendChild(sc);
  });
}

function copyText(txt, msg) {
  navigator.clipboard.writeText(txt).then(() => toast(msg || 'Đã sao chép!')).catch(() => toast('Không thể sao chép tự động.'));
}

// ============================================================================
// CACHE TỨC THÌ TRONG LOCALSTORAGE (KHÓA THEO TỪNG TOKEN ĐĂNG NHẬP)
// ============================================================================
function cacheKeyForToken(tk) {
  const prefix = String(tk || '').slice(0, 12);
  return 'dt_v21_cache_' + prefix;
}

function saveDataCache(res) {
  if (!authToken || !res) return;
  try {
    // Dọn các bản cache cũ của token khác để không đầy bộ nhớ
    Object.keys(localStorage).forEach(k => {
      if (k.startsWith('dt_v21_cache_') && k !== cacheKeyForToken(authToken)) {
        localStorage.removeItem(k);
      }
    });
    const packed = {
      savedAt: Date.now(),
      user: res.user,
      permissions: res.permissions,
      lastStockUpdate: res.lastStockUpdate || '',
      San_Pham: res.San_Pham || [],
      Ngoi: res.Ngoi || [],
      Gach_Kinh: res.Gach_Kinh || [],
      Gach_Bong: res.Gach_Bong || [],
      Thiet_Bi_Ve_Sinh: res.Thiet_Bi_Ve_Sinh || [],
      Keo_Dan_Gach: res.Keo_Dan_Gach || [],
      Bot_Cha_Ron: res.Bot_Cha_Ron || [],
      Son_Nuoc: res.Son_Nuoc || []
    };
    localStorage.setItem(cacheKeyForToken(authToken), JSON.stringify(packed));
  } catch (e) {}
}

function clearDataCache() {
  try {
    Object.keys(localStorage).forEach(k => {
      if (k.startsWith('dt_v21_cache_')) localStorage.removeItem(k);
    });
  } catch (e) {}
}

function hydrateFromCache() {
  if (!authToken) return false;
  try {
    const raw = localStorage.getItem(cacheKeyForToken(authToken));
    if (!raw) return false;
    const cached = JSON.parse(raw);
    if (!cached || !Array.isArray(cached.San_Pham) || !cached.San_Pham.length) return false;
    applyDataPayload(cached, true);
    return true;
  } catch (e) {
    return false;
  }
}

// ============================================================================
// ĐĂNG NHẬP & PHÂN QUYỀN
// ============================================================================
async function handleLoginSubmit(ev) {
  ev.preventDefault();
  const username = el('l-user').value.trim();
  const password = el('l-pass').value.trim();
  const errBox = el('auth-err');
  const btn = el('btn-login');

  errBox.style.display = 'none';
  btn.disabled = true;
  btn.textContent = 'Đang xác thực tài khoản...';

  try {
    const res = await apiPost({ action: 'login', username, password, device: getDeviceInfo() });
    if (res.status === 'OK' && res.token) {
      authToken = res.token;
      localStorage.setItem('dt_v8_token', authToken);
      curUser = res.user;
      curPerms = res.permissions;
      if (!consultantSig && curUser) {
        consultantSig = curUser.fullName + (curUser.phone ? ' · ' + curUser.phone : '');
        localStorage.setItem('dt_v8_sig', consultantSig);
      }
      enterApp();
      await loadData(false);
    } else {
      errBox.textContent = res.message || 'Đăng nhập thất bại.';
      errBox.style.display = 'block';
    }
  } catch (e) {
    errBox.textContent = 'Không kết nối được máy chủ Google Apps Script. Hãy kiểm tra triển khai WebAPI_v2.1.gs.';
    errBox.style.display = 'block';
  } finally {
    btn.disabled = false;
    btn.innerHTML = ic('key') + ' Đăng nhập hệ thống';
  }
}

function enterApp() {
  el('auth-screen').classList.add('hidden');
  el('app-shell').classList.add('ready');
  applyRoleUI();
}

function showLogin(msg) {
  el('app-shell').classList.remove('ready');
  el('auth-screen').classList.remove('hidden');
  if (msg) {
    el('auth-err').textContent = msg;
    el('auth-err').style.display = 'block';
  }
}

async function handleLogout() {
  if (!confirm('Bạn muốn đăng xuất khỏi tài khoản hiện tại?')) return;
  const tk = authToken;
  authToken = '';
  localStorage.removeItem('dt_v8_token');
  clearDataCache();
  curUser = null;
  products = []; ngoiList = []; kinhList = [];
  gachBongList = []; tbvsList = []; keoList = []; ronList = []; sonList = [];
  showLogin('');
  try { await apiPost({ action: 'logout', token: tk }); } catch (e) {}
}

function applyRoleUI() {
  if (!curUser) return;
  const chip = el('role-chip');
  chip.className = 'role-chip ' + (curPerms.role === 'ADMIN' ? 'is-admin' : curPerms.role === 'KINH_DOANH' ? 'is-sales' : 'is-dealer');
  el('role-chip-text').textContent = `${curUser.fullName} · ${curPerms.roleLabel}`;

  el('hero-role-eyebrow').textContent = `ĐỒNG TÂM BÁO GIÁ V2.1 · ${curPerms.roleLabel.toUpperCase()}`;
  el('hero-greeting').textContent = `Xin chào, ${curUser.fullName}`;
  el('hero-sub').textContent = curPerms.canSeeStock
    ? 'Toàn quyền tra cứu giá bán 8 ngành hàng, giá Kích cầu, CT Nhà Đẹp, tồn kho 3 kho (Long An, Tân Kiên, Bình Dương) & xuất ảnh báo giá.'
    : 'Tra cứu bảng giá 8 ngành hàng, chương trình Kích cầu, CT Nhà Đẹp & xuất ảnh báo giá khách hàng.';

  el('f-stock').style.display = curPerms.canSeeStock ? 'inline-flex' : 'none';
  el('gm-dl').style.display = curPerms.canSeeDealerPrice ? 'block' : 'none';
  if (!curPerms.canSeeDealerPrice && gaMode === 'dl') gaMode = 'le';
  el('ga-sig').value = consultantSig || (curUser.fullName + (curUser.phone ? ' · ' + curUser.phone : ''));
  syncGaOpts();
}

// ============================================================================
// XỬ LÝ PAYLOAD 8 NGÀNH HÀNG + ĐỒNG BỘ NGẦM SIÊU NHANH
// ============================================================================
function markAllTabsDirty() {
  Object.keys(tabDirty).forEach(k => { tabDirty[k] = true; });
}

function renderCurrentTabOnly() {
  if (!tabDirty[curTab]) return;
  if (curTab === 'home') buildHome();
  else if (curTab === 'gach') renderGach();
  else if (curTab === 'ngoi') renderNgoi();
  else if (curTab === 'kinh') renderKinh();
  else if (curTab === 'gachbong') { buildGachBongChips(); renderGachBong(); }
  else if (curTab === 'tbvs') { buildTBVSChips(); renderTBVS(); }
  else if (curTab === 'keo') renderKeo();
  else if (curTab === 'ron') renderRon();
  else if (curTab === 'son') { buildSonChips(); renderSon(); }
  else if (curTab === 'sale') renderSale();
  else if (curTab === 'order') renderOrder();
  tabDirty[curTab] = false;
}

function applyDataPayload(res, isFromLocalCache) {
  if (res.user) curUser = res.user;
  if (res.permissions) curPerms = res.permissions;
  lastStockUpdate = res.lastStockUpdate || '';
  applyRoleUI();

  // 1. Gạch Ceramic & Porcelain
  products = (res.San_Pham || []).map(r => {
    const ma = String(pickField(r, ['Ma_Gach', 'Ma_SP'])).trim();
    if (!ma) return null;
    const m2 = num(pickField(r, ['M2_Moi_Thung'])) || 1;
    const giaM2 = num(pickField(r, ['Gia_Niem_Yet_M2']));
    const giaTh = num(pickField(r, ['Gia_Niem_Yet_Thung'])) || (giaM2 > 0 ? Math.round(giaM2 * m2) : 0);
    const giaKC = num(pickField(r, ['Gia_Khuyen_Mai_KC', 'Gia_Kich_Cau', 'Gia_Khuyen_Mai_M2']));
    const giaND = num(pickField(r, ['Gia_Khuyen_Mai_Nha_Dep', 'Gia_Nha_Dep', 'CT_Nha_Dep']));
    const promos = [giaKC, giaND].filter(x => x > 0);
    const giaKM = promos.length ? Math.min(...promos) : 0;
    const giaTaiKho = num(pickField(r, ['Gia_Tai_Kho']));
    const giaDiGiao = num(pickField(r, ['Gia_Di_Giao']));
    const hasStockCol = curPerms.canSeeStock && (r.Ton_Kho !== undefined && r.Ton_Kho !== '');
    return {
      ma,
      sap: String(pickField(r, ['Ma_SAP'])).trim(),
      kt: String(pickField(r, ['Kich_Thuoc'])).trim(),
      cn: String(pickField(r, ['Can_Nang'])).trim(),
      kg: num(pickField(r, ['Can_Nang'])),
      nh: String(pickField(r, ['Nganh_Hang'])).trim(),
      qc: String(pickField(r, ['Quy_Cach'])).trim(),
      m2,
      bm: String(pickField(r, ['Be_Mat_Tinh_Nang'])).trim(),
      giaM2, giaTh, giaKC, giaND, giaKM, giaTaiKho, giaDiGiao,
      hasPromo: giaKC > 0 || giaND > 0,
      img: String(pickField(r, ['Link_Anh'])).trim(),
      face: String(pickField(r, ['So_Face', 'So_face', 'SO_FACE'])).trim(),
      faceLabel: fmtFace(pickField(r, ['So_Face', 'So_face', 'SO_FACE'])),
      tonKho: hasStockCol ? num(r.Ton_Kho) : null,
      capNhatTon: curPerms.canSeeStock ? String(r.Cap_Nhat_Ton || '').trim() : '',
      tinhTrangSX: curPerms.canSeeStock ? String(pickField(r, ['San_Xuat', 'Tinh_Trang_San_Xuat'])).trim() : ''
    };
  }).filter(Boolean);

  // 2. Ngói màu
  ngoiList = (res.Ngoi || []).map((r, i) => {
    const code = String(pickField(r, ['Ma_SP', 'Ma_Gach', 'Ten_SP'])).trim();
    if (!code) return null;
    const ten = String(pickField(r, ['Ten_SP', 'Ma_SP'])).trim();
    const mau = String(pickField(r, ['Mau_Sac'])).trim();
    return {
      id: code + '_' + i,
      ma: code,
      ten: mau && !ten.includes(mau) ? `${ten} ${code !== ten ? code + ' · ' : '· '}${mau}` : ten,
      pl: String(pickField(r, ['Phan_Loai', 'Nhom'])).trim() || 'Ngói màu',
      qc: String(pickField(r, ['Quy_Cach_mm', 'Quy_Cach', 'Kich_Thuoc'])).trim(),
      vt: num(pickField(r, ['Vien_Moi_Thung', 'Vien_Thung', 'SL_Thung'])) || 6,
      gv: num(pickField(r, ['Gia_Le_Vien_VAT', 'Gia_Niem_Yet_Vien', 'Gia_Niem_Yet'])),
      gt: num(pickField(r, ['Gia_Le_Thung_VAT', 'Gia_Niem_Yet_Thung'])),
      giaTaiKho: num(pickField(r, ['DL_Kho_Tu_1500', 'DL_Kho_Duoi_1500', 'Gia_Tai_Kho', 'Gia_Dai_Ly_Kho'])),
      giaDiGiao: num(pickField(r, ['DL_Giao_Tu_1500', 'DL_Giao_Duoi_1500', 'Gia_Di_Giao', 'Gia_Dai_Ly_Giao'])),
      img: String(pickField(r, ['Link_Anh'])).trim()
    };
  }).filter(Boolean);

  // 3. Gạch kính
  kinhList = (res.Gach_Kinh || []).map((r, i) => {
    const code = String(pickField(r, ['Ma_Hang', 'Ma_SP', 'Ma_Gach', 'Ten_SP'])).trim();
    if (!code) return null;
    return {
      id: 'gk_' + code + '_' + i,
      ma: code,
      ten: 'Gạch kính ' + code,
      qc: String(pickField(r, ['Quy_Cach_cm', 'Quy_Cach', 'Kich_Thuoc'])).trim() || '19×19×9.5 cm',
      vt: num(pickField(r, ['Vien_Moi_Thung', 'Vien_Thung'])) || 16,
      gt: num(pickField(r, ['Gia_Le_Thung_VAT', 'Gia_Niem_Yet_Thung', 'Gia_Niem_Yet'])),
      gv: num(pickField(r, ['Gia_Le_Vien_VAT', 'Gia_Niem_Yet_Vien'])),
      giaTaiKho: num(pickField(r, ['DL_Kho_Tu_50', 'DL_Kho_21_49', 'DL_Kho_Duoi_20', 'Gia_Tai_Kho'])),
      giaDiGiao: num(pickField(r, ['DL_Giao_Tu_50', 'DL_Giao_21_49', 'DL_Giao_Duoi_20', 'Gia_Di_Giao'])),
      img: String(pickField(r, ['Link_Anh'])).trim()
    };
  }).filter(Boolean);

  // 4. Gạch Bông
  gachBongList = (res.Gach_Bong || []).map((r, i) => {
    const ten = String(pickField(r, ['Ten_SP'])).trim();
    if (!ten) return null;
    const pl = String(pickField(r, ['Phan_Loai'])).trim() || 'Gạch bông';
    const qc = String(pickField(r, ['Quy_Cach_mm', 'Quy_Cach'])).trim();
    return {
      id: 'gb_' + i,
      pl,
      ten: `${pl} · ${ten}`,
      shortTen: ten,
      qc: qc ? qc + ' mm' : '',
      vienM2: num(pickField(r, ['Vien_Moi_M2'])),
      giaM2: num(pickField(r, ['Gia_Niem_Yet_M2'])),
      giaTaiKho: num(pickField(r, ['Gia_Tai_Kho_M2'])),
      giaDiGiao: num(pickField(r, ['Gia_Di_Giao_M2'])),
      note: String(pickField(r, ['Ghi_Chu'])).trim(),
      img: String(pickField(r, ['Link_Anh'])).trim()
    };
  }).filter(Boolean);

  // 5. Thiết bị vệ sinh
  tbvsList = (res.Thiet_Bi_Ve_Sinh || []).map((r, i) => {
    const ten = String(pickField(r, ['Ten_SP'])).trim();
    if (!ten) return null;
    const pl = String(pickField(r, ['Phan_Loai'])).trim() || 'Thiết bị vệ sinh';
    const ma = String(pickField(r, ['Ma_Hang'])).trim();
    const dvt = String(pickField(r, ['DVT'])).trim() || 'Bộ';
    return {
      id: 'tb_' + i,
      pl,
      ten,
      ma,
      dvt,
      giaNY: num(pickField(r, ['Gia_Niem_Yet'])),
      giaTaiKho: num(pickField(r, ['Gia_Tai_Kho'])),
      giaDiGiao: num(pickField(r, ['Gia_Di_Giao'])),
      img: String(pickField(r, ['Link_Anh'])).trim()
    };
  }).filter(Boolean);

  // 6. Keo dán gạch
  keoList = (res.Keo_Dan_Gach || []).map((r, i) => {
    const ten = String(pickField(r, ['San_Pham', 'Ten_SP'])).trim();
    if (!ten) return null;
    return {
      id: 'keo_' + i,
      ten,
      ma: String(pickField(r, ['Ma_SP'])).trim(),
      qc: String(pickField(r, ['Quy_Cach'])).trim() || '25 kg',
      giaNY: num(pickField(r, ['Gia_Niem_Yet'])),
      khoDuoi50: num(pickField(r, ['DL_Kho_Duoi_50'])),
      khoTu50: num(pickField(r, ['DL_Kho_Tu_50'])),
      giaoDuoi50: num(pickField(r, ['DL_Giao_Duoi_50'])),
      giaoTu50: num(pickField(r, ['DL_Giao_Tu_50'])),
      img: String(pickField(r, ['Link_Anh'])).trim()
    };
  }).filter(Boolean);

  // 7. Bột chà ron
  ronList = (res.Bot_Cha_Ron || []).map((r, i) => {
    const sp = String(pickField(r, ['San_Pham', 'Ten_SP'])).trim();
    if (!sp) return null;
    const maMau = String(pickField(r, ['Ma_Mau'])).trim();
    const qc = String(pickField(r, ['Quy_Cach'])).trim();
    return {
      id: 'ron_' + i,
      sp,
      maMau,
      ten: `${sp} (${qc})`,
      qc,
      giaNY: num(pickField(r, ['Gia_Niem_Yet'])),
      khoDuoi50: num(pickField(r, ['DL_Kho_Duoi_50'])),
      khoTu50: num(pickField(r, ['DL_Kho_Tu_50'])),
      giaoDuoi50: num(pickField(r, ['DL_Giao_Duoi_50'])),
      giaoTu50: num(pickField(r, ['DL_Giao_Tu_50'])),
      img: String(pickField(r, ['Link_Anh'])).trim()
    };
  }).filter(Boolean);

  // 8. Sơn nước & Phụ gia sơn
  sonList = (res.Son_Nuoc || []).map((r, i) => {
    const ten = String(pickField(r, ['Ten_SP'])).trim();
    if (!ten) return null;
    const pl = String(pickField(r, ['Phan_Loai'])).trim() || 'Sơn nước';
    const dong = String(pickField(r, ['Dong_SP'])).trim();
    const base = String(pickField(r, ['Loai_Base'])).trim();
    const ma = String(pickField(r, ['Ma_SP'])).trim();
    const qc = String(pickField(r, ['Quy_Cach'])).trim();
    return {
      id: 'son_' + i,
      pl,
      dong,
      ten,
      base,
      ma,
      qc,
      dvt: guessSonUnit(qc),
      giaNY: num(pickField(r, ['Gia_Niem_Yet_VAT8', 'Gia_Niem_Yet'])),
      giaC1: num(pickField(r, ['Gia_NPP_C1_Kho_VAT10', 'Gia_Tai_Kho'])),
      uuDiem: String(pickField(r, ['Uu_Diem_Ghi_Chu'])).trim(),
      img: String(pickField(r, ['Link_Anh'])).trim()
    };
  }).filter(Boolean);

  const totalAll = products.length + ngoiList.length + kinhList.length + gachBongList.length + tbvsList.length + keoList.length + ronList.length + sonList.length;
  el('sync-status').textContent = `8 ngành · ${totalAll} sản phẩm${isFromLocalCache ? ' · ⚡' : ' · ✓'}`;
  if (curPerms.canSeeStock && lastStockUpdate) {
    el('stock-ts-meta').style.display = 'inline';
    el('stock-ts-meta').textContent = `Kho 3 nhà máy: ${lastStockUpdate}`;
  } else {
    el('stock-ts-meta').style.display = 'none';
  }

  buildSizeOptions();
  updCounts();
  markAllTabsDirty();
  renderCurrentTabOnly();
}

async function loadData(isManual) {
  if (!authToken) { showLogin(''); return; }
  const hasLoadedUI = products.length > 0;
  if (isManual) toast('Đang cập nhật dữ liệu mới từ Google Sheets...');
  if (!hasLoadedUI) el('sync-status').textContent = 'Đang kết nối dữ liệu...';

  try {
    let res = null;
    const qs = `?action=getData&token=${encodeURIComponent(authToken)}${isManual ? '&force=1&t=' + Date.now() : ''}`;

    // Ưu tiên 1: JSONP GET (nhanh & ổn định trên Zalo / Safari iOS, dùng CacheService máy chủ)
    try {
      res = await fetchJSONP(API_URL + qs, 11000);
    } catch (e1) {}

    // Dự phòng 2: POST JSON
    if (!res || !res.status) {
      res = await apiPost({ action: 'getData', token: authToken, force: Boolean(isManual) });
    }

    if (res.status === 'UNAUTHORIZED') {
      authToken = '';
      localStorage.removeItem('dt_v8_token');
      clearDataCache();
      showLogin('Phiên đăng nhập đã hết hạn hoặc tài khoản bị tạm khóa.');
      return;
    }
    if (res.status !== 'OK') throw new Error(res.message || 'Lỗi tải dữ liệu');

    saveDataCache(res);
    applyDataPayload(res, false);
    if (isManual) toast('Đã cập nhật dữ liệu 8 ngành hàng mới nhất!');
  } catch (e) {
    if (hasLoadedUI) {
      if (isManual) toast('Google phản hồi chậm, đang dùng dữ liệu đã lưu trên máy.');
    } else {
      el('sync-status').textContent = 'Lỗi đồng bộ dữ liệu';
      toast('Không tải được dữ liệu: ' + e.message);
    }
  }
}

// ============================================================================
// HIỂN THỊ TRANG CHỦ & ĐIỀU HƯỚNG
// ============================================================================
function buildHome() {
  const kcCnt = products.filter(p => p.giaKC > 0).length;
  const ndCnt = products.filter(p => p.giaND > 0).length;
  const saleCnt = products.filter(p => p.hasPromo).length;
  const inStockCnt = curPerms.canSeeStock ? products.filter(p => p.tonKho !== null && p.tonKho > 0).length : 0;

  if (saleCnt > 0) {
    el('promo-spotlight').style.display = 'flex';
    el('ps-title').textContent = `Đang có ${saleCnt} mã sản phẩm GIÁ TỐT ưu đãi sâu`;
    el('ps-sub').textContent = `Gồm ${kcCnt} mã Giá Kích cầu · ${ndCnt} mã Chương trình Nhà Đẹp — bấm để lọc ngay`;
  } else {
    el('promo-spotlight').style.display = 'none';
  }

  const cards = [
    { label: 'Sản phẩm Giá tốt', val: saleCnt, sub: `${kcCnt} Kích cầu · ${ndCnt} Nhà Đẹp`, icon: 'tag', fn: "swTab('sale')", promo: true },
    { label: 'Gạch ốp lát', val: products.length, sub: 'Ceramic & Porcelain', icon: 'tile', fn: "goGach('all','all')" },
    { label: 'Ngói màu', val: ngoiList.length, sub: 'Titan · Alpha · Phụ kiện', icon: 'roof', fn: "swTab('ngoi')" },
    { label: 'Gạch kính', val: kinhList.length, sub: '19×19×9.5 cm', icon: 'glassblock', fn: "swTab('kinh')" },
    { label: 'Gạch Bông', val: gachBongList.length, sub: 'Vuông · Lục giác · Patchwork', icon: 'pattern', fn: "swTab('gachbong')" },
    { label: 'Thiết bị vệ sinh', val: tbvsList.length, sub: 'Cầu Pearl · Lavabo · Combo', icon: 'sanitary', fn: "swTab('tbvs')" },
    { label: 'Keo dán gạch', val: keoList.length, sub: 'GECKO bao 25 kg', icon: 'adhesive', fn: "swTab('keo')" },
    { label: 'Bột chà ron', val: ronList.length, sub: 'GROUTEX 1 kg & 5 kg', icon: 'grout', fn: "swTab('ron')" },
    { label: 'Sơn nước', val: sonList.length, sub: 'Sơn phủ · Lót · Bột trét · Chống thấm', icon: 'paint', fn: "swTab('son')" }
  ];
  if (curPerms.canSeeStock) {
    cards.push({ label: 'Sẵn hàng tại 3 kho', val: inStockCnt, sub: 'Long An · Tân Kiên · Bình Dương', icon: 'box', fn: "openInStockOnly()" });
  }

  el('home-kpis').innerHTML = cards.map(c => `
    <div class="kpi-card ${c.promo ? 'is-promo' : ''}" onclick="${c.fn}">
      <div class="kpi-top"><span>${esc(c.label)}</span>${ic(c.icon)}</div>
      <div class="kpi-val">${c.val}</div>
      <div class="kpi-sub">${esc(c.sub)}</div>
    </div>
  `).join('');

  const sizeMap = {};
  products.forEach(p => { if (p.kt) sizeMap[p.kt] = (sizeMap[p.kt] || 0) + 1; });
  const sizes = Object.keys(sizeMap).sort((a, b) => sizeMap[b] - sizeMap[a]);
  el('home-sizes').innerHTML = sizes.map(s => `
    <div class="size-card" onclick="goGach('all','${esc(s)}')">
      <b>${esc(s)}</b>
      <span>${sizeMap[s]} mã sản phẩm</span>
    </div>
  `).join('');
}

function buildSizeOptions() {
  const sizes = [...new Set(products.map(p => p.kt).filter(Boolean))].sort();
  const prev = el('sz-select').value || 'all';
  el('sz-select').innerHTML = '<option value="all">Mọi kích thước</option>' +
    sizes.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
  el('sz-select').value = sizes.includes(prev) ? prev : 'all';
}

function swTab(t) {
  curTab = t;
  document.querySelectorAll('.tc').forEach(x => x.classList.remove('on'));
  const target = el('tab-' + t);
  if (target) target.classList.add('on');

  document.querySelectorAll('.sb-item').forEach(x => x.classList.remove('on'));
  el('sb-' + t)?.classList.add('on');
  ['home', 'gach', 'sale', 'ngoi', 'order'].forEach(k => el('bn-' + k)?.classList.toggle('on', k === t));

  el('sidebar').classList.remove('open');
  if (t === 'order') tabDirty.order = true;
  renderCurrentTabOnly();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function toggleSidebar() { el('sidebar').classList.toggle('open'); }

function goGach(nganh, size) {
  curNganh = nganh;
  curSize = size;
  onlyFav = false;
  onlyPromo = false;
  curPage = 0;
  el('sz-select').value = size;
  tabDirty.gach = true;
  swTab('gach');
  syncFilters();
  renderGach();
}

function openInStockOnly() {
  stockFilter = 'in';
  goGach('all', 'all');
}

function openPreset(type) {
  if (type === 'fav') {
    onlyFav = true;
    curNganh = 'all'; curSize = 'all'; curPage = 0;
    tabDirty.gach = true;
    swTab('gach');
    el('sb-gach').classList.remove('on');
    el('sb-fav').classList.add('on');
    syncFilters(); renderGach();
    return;
  }
  if (type === 'new') {
    el('sq').value = 'H+';
    goGach('all', 'all');
    el('sb-gach').classList.remove('on');
    el('sb-new').classList.add('on');
    toast('Đang lọc các dòng gạch kháng khuẩn H+ thế hệ mới');
    return;
  }
  if (type === 'best') {
    el('sq').value = '';
    stockFilter = curPerms.canSeeStock ? 'bulk50' : 'all';
    goGach('Porcelain', 'all');
    el('sb-gach').classList.remove('on');
    el('sb-best').classList.add('on');
    toast('Đang hiển thị dòng Porcelain bán chạy');
  }
}

function openFutureCat(name) {
  el('sidebar').classList.remove('open');
  toast(`Ngành "${name}" sẵn sàng mở rộng khi bạn bổ sung bảng giá vào Google Sheets.`);
}

// ============================================================================
// RENDER 8 NGÀNH HÀNG + TAB GIÁ TỐT
// ============================================================================
function setNganh(n) { curNganh = n; curPage = 0; syncFilters(); renderGach(); }

function setSaleFilter(f) {
  saleFilter = f;
  el('sf-all').className = 'chip ' + (f === 'all' ? 'on-brand' : '');
  el('sf-kc').className = 'chip ' + (f === 'kc' ? 'on-brand' : '');
  el('sf-nd').className = 'chip ' + (f === 'nd' ? 'on-gold' : '');
  renderSale();
}

function cycleStockFilter() {
  stockFilter = stockFilter === 'all' ? 'in' : (stockFilter === 'in' ? 'bulk50' : 'all');
  curPage = 0;
  syncFilters();
  renderGach();
}

function syncFilters() {
  el('f-all').classList.toggle('on', curNganh === 'all');
  el('f-por').classList.toggle('on', curNganh === 'Porcelain');
  el('f-cer').classList.toggle('on', curNganh === 'Ceramic');
  el('f-promo').classList.toggle('on-brand', onlyPromo);
  el('f-img').classList.toggle('on', onlyImg);
  el('f-fav').classList.toggle('on', onlyFav);

  const fs = el('f-stock');
  fs.classList.toggle('on-green', stockFilter !== 'all');
  el('f-stock-lbl').textContent = stockFilter === 'all' ? 'Tồn kho: Tất cả' :
                                  stockFilter === 'in' ? 'Chỉ hàng còn kho' : 'Sẵn ≥ 50 thùng';
}

function stockBadgeHTML(tonKho) {
  if (!curPerms.canSeeStock || tonKho === null || tonKho === undefined) return '';
  if (tonKho <= 0) return '<div class="stock-pill stock-out"><span class="dot"></span>Liên hệ</div>';
  if (tonKho <= 20) return `<div class="stock-pill stock-low"><span class="dot"></span>Còn ít · ${Math.round(tonKho)} TH</div>`;
  return `<div class="stock-pill stock-ok"><span class="dot"></span>Còn ${Math.round(tonKho).toLocaleString('vi-VN')} TH</div>`;
}

function bestUnitPrice(p) {
  if (p.giaKM > 0) return p.giaKM;
  if (curPerms.canSeeDealerPrice && p.giaTaiKho > 0) return p.giaTaiKho;
  return p.giaM2;
}

function gachCardHTML(p) {
  const picked = gioAnh.some(x => x.id === 'gach:' + p.ma);
  const faved = favSet.has(p.ma);
  const pctKC = p.giaKC > 0 ? savePct(p.giaM2, p.giaKC) : 0;
  const pctND = p.giaND > 0 ? savePct(p.giaM2, p.giaND) : 0;

  let priceBlock = '';
  if (p.giaKC > 0) {
    priceBlock += `<div class="promo-strip-kc"><span>KÍCH CẦU${pctKC > 0 ? ' -' + pctKC + '%' : ''}</span><b>${fmt(p.giaKC)}</b></div>`;
  }
  if (p.giaND > 0) {
    priceBlock += `<div class="promo-strip-nd"><span>CT NHÀ ĐẸP${pctND > 0 ? ' -' + pctND + '%' : ''}</span><b>${fmt(p.giaND)}</b></div>`;
  }

  if (curPerms.canSeeDealerPrice && (p.giaTaiKho > 0 || p.giaDiGiao > 0)) {
    priceBlock += `
      <div class="p-price-sub" style="margin-top:2px">
        <span>Kho: <b style="color:${p.hasPromo ? 'var(--ink)' : 'var(--brand)'}">${fmt(p.giaTaiKho)}</b></span>
        <span>Giao: <b>${fmt(p.giaDiGiao)}</b></span>
      </div>
      <div class="p-price-sub">
        <span>Niêm yết:</span>
        <span>${fmt(p.giaM2)}/m²</span>
      </div>`;
  } else {
    priceBlock += `
      <div class="${p.hasPromo ? 'p-price-sub' : 'p-price-main'}">
        ${p.hasPromo ? `<span>Niêm yết:</span><span>${fmt(p.giaM2)}/m²</span>` : `${fmt(p.giaM2)} <span style="font-size:12px;font-weight:500;color:var(--ink-3)">/m²</span>`}
      </div>`;
  }

  return `
    <div class="p-card ${p.hasPromo ? 'has-promo' : ''}" onclick="openDetail('gach','${esc(p.ma)}')">
      <div class="p-img">
        ${(p.kt || p.faceLabel) ? `<span class="tag-sz">${esc([p.kt ? p.kt.replace(' cm', '') : '', p.faceLabel].filter(Boolean).join(' · '))}</span>` : ''}
        <div class="card-act-row">
          <button class="mini-fab ${faved ? 'faved' : ''}" title="Ghim mẫu" onclick="toggleFav(event,'${esc(p.ma)}')">${ic('star', 'ic-sm')}</button>
          <button class="mini-fab ${picked ? 'picked' : ''}" title="Thêm vào Giỏ hàng" onclick="togglePick(event,'gach','${esc(p.ma)}')">${ic(picked ? 'check' : 'cart', 'ic-sm')}</button>
        </div>
        ${p.img
          ? `<img src="${esc(DT_EXPORT.lhUrl(p.img, 420))}" loading="lazy" decoding="async" alt="${esc(p.ma)}" onerror="this.outerHTML='<div class=no-img>Chưa có ảnh</div>'">`
          : `<div class="no-img">${ic('tile')}<span>Chưa có ảnh</span></div>`}
      </div>
      <div class="p-body">
        <div class="p-code">${esc(p.ma)}</div>
        <div class="p-desc">${esc([p.nh, p.bm, p.qc].filter(Boolean).join(' · '))}</div>
        ${stockBadgeHTML(p.tonKho)}
        <div class="p-price-box">${priceBlock}</div>
      </div>
    </div>`;
}

function renderGach() {
  const q = normVN(el('sq').value.trim());
  const fl = products.filter(p => {
    if (curNganh !== 'all' && p.nh.toLowerCase() !== curNganh.toLowerCase()) return false;
    if (curSize !== 'all' && p.kt !== curSize) return false;
    if (onlyPromo && !p.hasPromo) return false;
    if (onlyImg && !p.img) return false;
    if (onlyFav && !favSet.has(p.ma)) return false;
    if (curPerms.canSeeStock) {
      if (stockFilter === 'in' && !(p.tonKho > 0)) return false;
      if (stockFilter === 'bulk50' && !(p.tonKho >= 50)) return false;
    }
    if (q) {
      const hay = normVN(`${p.ma} ${p.sap} ${p.kt} ${p.nh} ${p.bm} ${p.qc} ${p.faceLabel}`);
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(fl.length / PAGE_SIZE));
  if (curPage >= totalPages) curPage = 0;
  const slice = fl.slice(curPage * PAGE_SIZE, (curPage + 1) * PAGE_SIZE);

  el('pcount').textContent = `Hiển thị ${slice.length} / ${fl.length} mã gạch`;
  el('plist').innerHTML = slice.length
    ? slice.map(gachCardHTML).join('')
    : '<div class="panel" style="grid-column:1/-1;text-align:center;padding:38px;color:var(--ink-3)">Không tìm thấy mã gạch phù hợp bộ lọc hiện tại.</div>';

  let pagHtml = '';
  if (totalPages > 1) {
    for (let i = 0; i < totalPages; i++) {
      pagHtml += `<button class="${i === curPage ? 'on' : ''}" onclick="curPage=${i};renderGach();window.scrollTo(0,0)">${i + 1}</button>`;
    }
  }
  el('pag').innerHTML = pagHtml;
}

function renderNgoi() {
  const q = normVN(el('nq').value.trim());
  const list = ngoiList.filter(n => !q || normVN(`${n.ma} ${n.ten} ${n.pl} ${n.qc}`).includes(q));
  el('ncount').textContent = `Hiển thị ${list.length} mã ngói màu & phụ kiện`;
  el('ngoi-list').innerHTML = list.length ? list.map(n => {
    const picked = gioAnh.some(x => x.id === 'ngoi:' + n.id);
    return `
      <div class="p-card" onclick="openDetail('ngoi','${esc(n.id)}')">
        <div class="p-img">
          <span class="tag-sz">${esc(n.pl)}</span>
          <div class="card-act-row">
            <button class="mini-fab ${picked ? 'picked' : ''}" onclick="togglePick(event,'ngoi','${esc(n.id)}')">${ic(picked ? 'check' : 'cart', 'ic-sm')}</button>
          </div>
          ${n.img ? `<img src="${esc(DT_EXPORT.lhUrl(n.img, 420))}" loading="lazy" decoding="async" alt="${esc(n.ten)}">` : `<div class="no-img">${ic('roof')}<span>${esc(n.ma)}</span></div>`}
        </div>
        <div class="p-body">
          <div class="p-code">${esc(n.ten)}</div>
          <div class="p-desc">${esc(n.qc)} · ${n.vt} viên/thùng</div>
          <div class="p-price-box">
            <div class="p-price-brand">${fmt(n.gv)} <span style="font-size:12px;font-weight:500;color:var(--ink-3)">/viên</span></div>
            <div class="p-price-sub">
              <span>Thùng: ${fmt(n.gt)}</span>
              ${curPerms.canSeeDealerPrice && n.giaTaiKho > 0 ? `<span>ĐL: <b>${fmt(n.giaTaiKho)}</b></span>` : ''}
            </div>
          </div>
        </div>
      </div>`;
  }).join('') : '<div class="panel" style="grid-column:1/-1;text-align:center;color:var(--ink-3)">Chưa có dữ liệu ngói.</div>';
}

function renderKinh() {
  el('kcount').textContent = `Hiển thị ${kinhList.length} mã gạch kính`;
  el('kinh-list').innerHTML = kinhList.length ? kinhList.map(k => {
    const picked = gioAnh.some(x => x.id === 'kinh:' + k.id);
    return `
      <div class="p-card" onclick="openDetail('kinh','${esc(k.id)}')">
        <div class="p-img">
          <span class="tag-sz">${esc(k.qc)}</span>
          <div class="card-act-row">
            <button class="mini-fab ${picked ? 'picked' : ''}" onclick="togglePick(event,'kinh','${esc(k.id)}')">${ic(picked ? 'check' : 'cart', 'ic-sm')}</button>
          </div>
          ${k.img ? `<img src="${esc(DT_EXPORT.lhUrl(k.img, 420))}" loading="lazy" decoding="async" alt="${esc(k.ten)}">` : `<div class="no-img">${ic('glassblock')}<span>${esc(k.ma)}</span></div>`}
        </div>
        <div class="p-body">
          <div class="p-code">${esc(k.ten)}</div>
          <div class="p-desc">${k.vt} viên/thùng</div>
          <div class="p-price-box">
            <div class="p-price-brand">${fmt(k.gt)} <span style="font-size:12px;font-weight:500;color:var(--ink-3)">/thùng</span></div>
            <div class="p-price-sub"><span>Viên: ${fmt(k.gv)}</span>${curPerms.canSeeDealerPrice && k.giaTaiKho > 0 ? `<span>ĐL: <b>${fmt(k.giaTaiKho)}</b></span>` : ''}</div>
          </div>
        </div>
      </div>`;
  }).join('') : '<div class="panel" style="grid-column:1/-1;text-align:center;color:var(--ink-3)">Chưa có dữ liệu gạch kính.</div>';
}

function buildGachBongChips() {
  const cats = [...new Set(gachBongList.map(x => x.pl).filter(Boolean))];
  el('gb-chips').innerHTML = `<button class="chip ${gbFilter === 'all' ? 'on' : ''}" onclick="gbFilter='all';buildGachBongChips();renderGachBong()">Tất cả (${gachBongList.length})</button>` +
    cats.map(c => `<button class="chip ${gbFilter === c ? 'on' : ''}" onclick="gbFilter='${esc(c)}';buildGachBongChips();renderGachBong()">${esc(c)}</button>`).join('');
}

function renderGachBong() {
  const q = normVN((el('gbq')?.value || '').trim());
  const list = gachBongList.filter(x => {
    if (gbFilter !== 'all' && x.pl !== gbFilter) return false;
    if (q && !normVN(`${x.pl} ${x.shortTen} ${x.qc} ${x.note}`).includes(q)) return false;
    return true;
  });
  el('gbcount').textContent = `Hiển thị ${list.length} / ${gachBongList.length} quy cách gạch bông`;
  el('gb-list').innerHTML = list.length ? list.map(x => {
    const picked = gioAnh.some(g => g.id === 'gachbong:' + x.id);
    return `
      <div class="p-card" onclick="openDetail('gachbong','${esc(x.id)}')">
        <div class="p-img">
          <span class="tag-sz">${esc(x.pl)}</span>
          <div class="card-act-row">
            <button class="mini-fab ${picked ? 'picked' : ''}" onclick="togglePick(event,'gachbong','${esc(x.id)}')">${ic(picked ? 'check' : 'cart', 'ic-sm')}</button>
          </div>
          ${x.img ? `<img src="${esc(DT_EXPORT.lhUrl(x.img, 420))}" loading="lazy" decoding="async" alt="${esc(x.ten)}">` : `<div class="no-img">${ic('pattern')}<span>${esc(x.qc)}</span></div>`}
        </div>
        <div class="p-body">
          <div class="p-code">${esc(x.shortTen)}</div>
          <div class="p-desc">${esc(x.qc)}${x.vienM2 ? ` · ${x.vienM2} viên/m²` : ''}</div>
          <div class="p-price-box">
            ${curPerms.canSeeDealerPrice && x.giaTaiKho > 0
              ? `<div class="p-price-sub"><span>Kho: <b style="color:var(--brand)">${fmt(x.giaTaiKho)}</b></span><span>Giao: <b>${fmt(x.giaDiGiao)}</b></span></div><div class="p-price-sub"><span>Niêm yết:</span><span>${fmt(x.giaM2)}/m²</span></div>`
              : `<div class="p-price-brand">${fmt(x.giaM2)} <span style="font-size:12px;font-weight:500;color:var(--ink-3)">/m²</span></div>`}
          </div>
        </div>
      </div>`;
  }).join('') : '<div class="panel" style="grid-column:1/-1;text-align:center;color:var(--ink-3)">Không tìm thấy mẫu gạch bông phù hợp.</div>';
}

function buildTBVSChips() {
  const cats = [...new Set(tbvsList.map(x => x.pl).filter(Boolean))];
  el('tb-chips').innerHTML = `<button class="chip ${tbFilter === 'all' ? 'on' : ''}" onclick="tbFilter='all';buildTBVSChips();renderTBVS()">Tất cả (${tbvsList.length})</button>` +
    cats.map(c => `<button class="chip ${tbFilter === c ? 'on' : ''}" onclick="tbFilter='${esc(c)}';buildTBVSChips();renderTBVS()">${esc(c)}</button>`).join('');
}

function renderTBVS() {
  const q = normVN((el('tbq')?.value || '').trim());
  const list = tbvsList.filter(x => {
    if (tbFilter !== 'all' && x.pl !== tbFilter) return false;
    if (q && !normVN(`${x.pl} ${x.ten} ${x.ma} ${x.dvt}`).includes(q)) return false;
    return true;
  });
  el('tbcount').textContent = `Hiển thị ${list.length} / ${tbvsList.length} sản phẩm thiết bị vệ sinh`;
  el('tb-list').innerHTML = list.length ? list.map(x => {
    const picked = gioAnh.some(g => g.id === 'tbvs:' + x.id);
    return `
      <div class="p-card" onclick="openDetail('tbvs','${esc(x.id)}')">
        <div class="p-img">
          <span class="tag-sz">${esc(x.ma || x.pl)}</span>
          <div class="card-act-row">
            <button class="mini-fab ${picked ? 'picked' : ''}" onclick="togglePick(event,'tbvs','${esc(x.id)}')">${ic(picked ? 'check' : 'cart', 'ic-sm')}</button>
          </div>
          ${x.img ? `<img src="${esc(DT_EXPORT.lhUrl(x.img, 420))}" loading="lazy" decoding="async" alt="${esc(x.ten)}">` : `<div class="no-img">${ic('sanitary')}<span>${esc(x.ma || x.pl)}</span></div>`}
        </div>
        <div class="p-body">
          <div class="p-code">${esc(x.ten)}</div>
          <div class="p-desc">${esc(x.pl)}${x.ma ? ' · Mã ' + esc(x.ma) : ''} · ĐVT: ${esc(x.dvt)}</div>
          <div class="p-price-box">
            ${curPerms.canSeeDealerPrice && x.giaTaiKho > 0
              ? `<div class="p-price-sub"><span>Kho: <b style="color:var(--brand)">${fmt(x.giaTaiKho)}</b></span><span>Giao: <b>${fmt(x.giaDiGiao)}</b></span></div><div class="p-price-sub"><span>Niêm yết:</span><span>${fmt(x.giaNY)}/${esc(x.dvt)}</span></div>`
              : `<div class="p-price-brand">${fmt(x.giaNY)} <span style="font-size:12px;font-weight:500;color:var(--ink-3)">/${esc(x.dvt)}</span></div>`}
          </div>
        </div>
      </div>`;
  }).join('') : '<div class="panel" style="grid-column:1/-1;text-align:center;color:var(--ink-3)">Không tìm thấy thiết bị vệ sinh phù hợp.</div>';
}

function renderKeo() {
  el('keocount').textContent = `Hiển thị ${keoList.length} sản phẩm keo dán gạch`;
  el('keo-list').innerHTML = keoList.length ? keoList.map(x => {
    const picked = gioAnh.some(g => g.id === 'keo:' + x.id);
    return `
      <div class="p-card" onclick="openDetail('keo','${esc(x.id)}')">
        <div class="p-img">
          <span class="tag-sz">${esc(x.qc)}</span>
          <div class="card-act-row">
            <button class="mini-fab ${picked ? 'picked' : ''}" onclick="togglePick(event,'keo','${esc(x.id)}')">${ic(picked ? 'check' : 'cart', 'ic-sm')}</button>
          </div>
          ${x.img ? `<img src="${esc(DT_EXPORT.lhUrl(x.img, 420))}" loading="lazy" decoding="async" alt="${esc(x.ten)}">` : `<div class="no-img">${ic('adhesive')}<span>${esc(x.ma)}</span></div>`}
        </div>
        <div class="p-body">
          <div class="p-code">${esc(x.ten)}</div>
          <div class="p-desc">Mã: ${esc(x.ma)} · ${esc(x.qc)}/bao</div>
          <div class="p-price-box">
            ${curPerms.canSeeDealerPrice && x.khoDuoi50 > 0
              ? `<div class="p-price-sub"><span>Kho ≥50: <b style="color:var(--brand)">${fmt(x.khoTu50)}</b></span><span>&lt;50: <b>${fmt(x.khoDuoi50)}</b></span></div><div class="p-price-sub"><span>Niêm yết:</span><span>${fmt(x.giaNY)}/bao</span></div>`
              : `<div class="p-price-brand">${fmt(x.giaNY)} <span style="font-size:12px;font-weight:500;color:var(--ink-3)">/bao</span></div>`}
          </div>
        </div>
      </div>`;
  }).join('') : '<div class="panel" style="grid-column:1/-1;text-align:center;color:var(--ink-3)">Chưa có dữ liệu keo dán gạch.</div>';
}

function setRonFilter(f) {
  ronFilter = f;
  ['all', 'kk', 'thuong', '1kg', '5kg'].forEach(k => el('rf-' + k)?.classList.toggle('on', k === f));
  renderRon();
}

function renderRon() {
  const q = normVN((el('ronq')?.value || '').trim());
  const list = ronList.filter(x => {
    const isKK = normVN(x.sp).includes('khang khuan');
    if (ronFilter === 'kk' && !isKK) return false;
    if (ronFilter === 'thuong' && isKK) return false;
    if (ronFilter === '1kg' && !x.qc.includes('1')) return false;
    if (ronFilter === '5kg' && !x.qc.includes('5')) return false;
    if (q && !normVN(`${x.sp} ${x.maMau} ${x.qc}`).includes(q)) return false;
    return true;
  });
  el('roncount').textContent = `Hiển thị ${list.length} / ${ronList.length} dòng bột chà ron`;
  el('ron-list').innerHTML = list.length ? list.map(x => {
    const picked = gioAnh.some(g => g.id === 'ron:' + x.id);
    return `
      <div class="p-card" onclick="openDetail('ron','${esc(x.id)}')">
        <div class="p-img">
          <span class="tag-sz">${esc(x.qc)}</span>
          <div class="card-act-row">
            <button class="mini-fab ${picked ? 'picked' : ''}" onclick="togglePick(event,'ron','${esc(x.id)}')">${ic(picked ? 'check' : 'cart', 'ic-sm')}</button>
          </div>
          ${x.img ? `<img src="${esc(DT_EXPORT.lhUrl(x.img, 420))}" loading="lazy" decoding="async" alt="${esc(x.ten)}">` : `<div class="no-img">${ic('grout')}<span>${esc(x.qc)}</span></div>`}
        </div>
        <div class="p-body">
          <div class="p-code">${esc(x.sp)}</div>
          <div class="p-desc">${esc(x.maMau)} · ${esc(x.qc)}/bao</div>
          <div class="p-price-box">
            ${curPerms.canSeeDealerPrice && x.khoDuoi50 > 0
              ? `<div class="p-price-sub"><span>Kho ≥50: <b style="color:var(--brand)">${fmt(x.khoTu50)}</b></span><span>&lt;50: <b>${fmt(x.khoDuoi50)}</b></span></div><div class="p-price-sub"><span>Niêm yết:</span><span>${fmt(x.giaNY)}/bao</span></div>`
              : `<div class="p-price-brand">${fmt(x.giaNY)} <span style="font-size:12px;font-weight:500;color:var(--ink-3)">/bao</span></div>`}
          </div>
        </div>
      </div>`;
  }).join('') : '<div class="panel" style="grid-column:1/-1;text-align:center;color:var(--ink-3)">Không tìm thấy bột chà ron phù hợp.</div>';
}

function buildSonChips() {
  const cats = [...new Set(sonList.map(x => x.pl).filter(Boolean))];
  el('son-chips').innerHTML = `<button class="chip ${sonFilter === 'all' ? 'on' : ''}" onclick="sonFilter='all';buildSonChips();renderSon()">Tất cả (${sonList.length})</button>` +
    cats.map(c => `<button class="chip ${sonFilter === c ? 'on' : ''}" onclick="sonFilter='${esc(c)}';buildSonChips();renderSon()">${esc(c)}</button>`).join('');
}

function renderSon() {
  const q = normVN((el('sonq')?.value || '').trim());
  const list = sonList.filter(x => {
    if (sonFilter !== 'all' && x.pl !== sonFilter) return false;
    if (q && !normVN(`${x.pl} ${x.dong} ${x.ten} ${x.base} ${x.ma} ${x.qc} ${x.uuDiem}`).includes(q)) return false;
    return true;
  });
  el('soncount').textContent = `Hiển thị ${list.length} / ${sonList.length} sản phẩm sơn nước & phụ gia`;
  el('son-list').innerHTML = list.length ? list.map(x => {
    const picked = gioAnh.some(g => g.id === 'son:' + x.id);
    const titleShow = x.base ? `${x.ten} (${x.base})` : x.ten;
    return `
      <div class="p-card" onclick="openDetail('son','${esc(x.id)}')">
        <div class="p-img">
          <span class="tag-sz">${esc([x.qc, x.base].filter(Boolean).join(' · '))}</span>
          <div class="card-act-row">
            <button class="mini-fab ${picked ? 'picked' : ''}" onclick="togglePick(event,'son','${esc(x.id)}')">${ic(picked ? 'check' : 'cart', 'ic-sm')}</button>
          </div>
          ${x.img ? `<img src="${esc(DT_EXPORT.lhUrl(x.img, 420))}" loading="lazy" decoding="async" alt="${esc(titleShow)}">` : `<div class="no-img">${ic('paint')}<span>${esc(x.ma || x.dong)}</span></div>`}
        </div>
        <div class="p-body">
          <div class="p-code">${esc(titleShow)}</div>
          <div class="p-desc">${esc([x.pl, x.ma, x.qc].filter(Boolean).join(' · '))}</div>
          <div class="p-price-box">
            ${curPerms.canSeeDealerPrice && x.giaC1 > 0
              ? `<div class="p-price-sub"><span>NPP C1: <b style="color:var(--brand)">${fmt(x.giaC1)}</b></span><span>${esc(x.qc)}</span></div>${x.giaNY > 0 ? `<div class="p-price-sub"><span>Niêm yết:</span><span>${fmt(x.giaNY)}</span></div>` : ''}`
              : `<div class="p-price-brand">${fmt(x.giaNY || x.giaC1)} <span style="font-size:12px;font-weight:500;color:var(--ink-3)">/${esc(x.dvt)}</span></div>`}
          </div>
        </div>
      </div>`;
  }).join('') : '<div class="panel" style="grid-column:1/-1;text-align:center;color:var(--ink-3)">Không tìm thấy sản phẩm sơn phù hợp.</div>';
}

function renderSale() {
  const q = normVN(el('ssq').value.trim());
  const allPromo = products.filter(p => p.hasPromo);
  const kcOnly = products.filter(p => p.giaKC > 0);
  const ndOnly = products.filter(p => p.giaND > 0);

  el('s-cnt-all').textContent = allPromo.length;
  el('s-cnt-kc').textContent = kcOnly.length;
  el('s-cnt-nd').textContent = ndOnly.length;

  const base = saleFilter === 'kc' ? kcOnly : (saleFilter === 'nd' ? ndOnly : allPromo);
  const list = base.filter(p => !q || normVN(`${p.ma} ${p.bm} ${p.kt} ${p.faceLabel}`).includes(q));
  el('scount').textContent = `Đang hiển thị ${list.length} mã sản phẩm Giá tốt`;
  el('slist').innerHTML = list.length
    ? list.map(gachCardHTML).join('')
    : '<div class="panel" style="grid-column:1/-1;text-align:center;padding:34px;color:var(--ink-3)">Chưa có mã sản phẩm trong nhóm ưu đãi này.</div>';
}

// ============================================================================
// CHI TIẾT SẢN PHẨM & MÁY TÍNH QUY ĐỔI (CẢ 8 NGÀNH HÀNG)
// ============================================================================
function findRaw(type, key) {
  if (type === 'gach') return products.find(p => p.ma === key);
  if (type === 'ngoi') return ngoiList.find(n => n.id === key || n.ma === key);
  if (type === 'kinh') return kinhList.find(k => k.id === key || k.ma === key);
  if (type === 'gachbong') return gachBongList.find(x => x.id === key);
  if (type === 'tbvs') return tbvsList.find(x => x.id === key);
  if (type === 'keo') return keoList.find(x => x.id === key);
  if (type === 'ron') return ronList.find(x => x.id === key);
  if (type === 'son') return sonList.find(x => x.id === key);
  return null;
}

function openDetail(type, key) {
  const raw = findRaw(type, key);
  if (!raw) return;
  curItem = { type, raw };

  el('dp-unit-seg').style.display = 'none';
  el('dp-room-box').style.display = 'none';
  el('dp-stock-bar').style.display = 'none';

  const tiles = [];

  if (type === 'gach') {
    el('dp-ma').textContent = raw.ma;
    el('dp-sub').textContent = [raw.kt, raw.nh, raw.faceLabel, raw.bm, raw.qc, raw.cn, raw.sap ? 'SAP: ' + raw.sap : ''].filter(Boolean).join(' · ');
    el('dp-unit-seg').style.display = 'grid';
    el('dp-room-box').style.display = 'block';
    dpUnit = 'm2';
    el('u-m2').classList.add('on'); el('u-th').classList.remove('on');
    el('dp-ul').textContent = 'm²';
    el('dp-q').value = 50;

    if (curPerms.canSeeStock && raw.tonKho !== null && raw.tonKho !== undefined) {
      el('dp-stock-bar').style.display = 'block';
      const extra = [raw.tinhTrangSX, raw.capNhatTon ? '3 kho (Long An, Tân Kiên, Bình Dương) · ' + raw.capNhatTon : '3 kho (Long An, Tân Kiên, Bình Dương)'].filter(Boolean).join(' · ');
      el('dp-stock-bar').innerHTML = `${stockBadgeHTML(raw.tonKho)} <span style="font-size:12.5px;color:var(--ink-3);margin-left:6px">${esc(extra)}</span>`;
    }

    if (raw.giaKC > 0) {
      const pct = savePct(raw.giaM2, raw.giaKC);
      tiles.push({ l: `★ Giá Kích cầu / m²${pct ? ' (-' + pct + '%)' : ''}`, v: raw.giaKC, sub: `${fmt(raw.giaKC * raw.m2)} / thùng`, c: 'kc' });
    }
    if (raw.giaND > 0) {
      const pct = savePct(raw.giaM2, raw.giaND);
      tiles.push({ l: `★ CT Nhà Đẹp / m²${pct ? ' (-' + pct + '%)' : ''}`, v: raw.giaND, sub: `${fmt(raw.giaND * raw.m2)} / thùng`, c: 'nd' });
    }
    if (curPerms.canSeeDealerPrice) {
      if (raw.giaTaiKho > 0) tiles.push({ l: 'Đại lý Nhận kho / m²', v: raw.giaTaiKho, sub: `${fmt(raw.giaTaiKho * raw.m2)} / thùng`, c: 'hl' });
      if (raw.giaDiGiao > 0) tiles.push({ l: 'Đại lý Đi giao / m²', v: raw.giaDiGiao, sub: `${fmt(raw.giaDiGiao * raw.m2)} / thùng`, c: 'dl' });
    }
    tiles.push({ l: 'Giá niêm yết / m²', v: raw.giaM2, sub: raw.giaTh > 0 ? `${fmt(raw.giaTh)} / thùng` : '', c: '' });
  } else if (type === 'ngoi') {
    el('dp-ma').textContent = raw.ten;
    el('dp-sub').textContent = `${raw.pl} · ${raw.qc} · ${raw.vt} viên/thùng`;
    el('dp-ul').textContent = 'viên';
    el('dp-q').value = 100;
    if (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) tiles.push({ l: 'Đại lý Nhận kho / viên', v: raw.giaTaiKho, sub: '', c: 'hl' });
    if (curPerms.canSeeDealerPrice && raw.giaDiGiao > 0) tiles.push({ l: 'Đại lý Đi giao / viên', v: raw.giaDiGiao, sub: '', c: 'dl' });
    tiles.push({ l: 'Niêm yết / viên', v: raw.gv, sub: raw.gt > 0 ? `${fmt(raw.gt)} / thùng` : '', c: '' });
  } else if (type === 'kinh') {
    el('dp-ma').textContent = raw.ten;
    el('dp-sub').textContent = `${raw.qc} · ${raw.vt} viên/thùng`;
    el('dp-ul').textContent = 'thùng';
    el('dp-q').value = 10;
    if (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) tiles.push({ l: 'Đại lý Nhận kho / thùng', v: raw.giaTaiKho, sub: '', c: 'hl' });
    if (curPerms.canSeeDealerPrice && raw.giaDiGiao > 0) tiles.push({ l: 'Đại lý Đi giao / thùng', v: raw.giaDiGiao, sub: '', c: 'dl' });
    tiles.push({ l: 'Niêm yết / thùng', v: raw.gt, sub: raw.gv > 0 ? `${fmt(raw.gv)} / viên` : '', c: '' });
  } else if (type === 'gachbong') {
    el('dp-ma').textContent = raw.ten;
    el('dp-sub').textContent = [raw.qc, raw.vienM2 ? raw.vienM2 + ' viên/m²' : '', raw.note].filter(Boolean).join(' · ');
    el('dp-ul').textContent = 'm²';
    el('dp-q').value = 20;
    if (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) tiles.push({ l: 'Đại lý Nhận kho / m²', v: raw.giaTaiKho, sub: '', c: 'hl' });
    if (curPerms.canSeeDealerPrice && raw.giaDiGiao > 0) tiles.push({ l: 'Đại lý Đi giao / m²', v: raw.giaDiGiao, sub: '', c: 'dl' });
    tiles.push({ l: 'Giá niêm yết / m²', v: raw.giaM2, sub: 'Đã gồm VAT 8%', c: '' });
  } else if (type === 'tbvs') {
    el('dp-ma').textContent = raw.ten;
    el('dp-sub').textContent = [raw.pl, raw.ma ? 'Mã: ' + raw.ma : '', 'ĐVT: ' + raw.dvt].filter(Boolean).join(' · ');
    el('dp-ul').textContent = raw.dvt;
    el('dp-q').value = 1;
    if (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) tiles.push({ l: `Nhận kho / ${raw.dvt}`, v: raw.giaTaiKho, sub: '', c: 'hl' });
    if (curPerms.canSeeDealerPrice && raw.giaDiGiao > 0) tiles.push({ l: `Đi giao / ${raw.dvt}`, v: raw.giaDiGiao, sub: '', c: 'dl' });
    tiles.push({ l: `Niêm yết / ${raw.dvt}`, v: raw.giaNY, sub: 'Đã gồm VAT 8%', c: '' });
  } else if (type === 'keo' || type === 'ron') {
    el('dp-ma').textContent = raw.ten;
    el('dp-sub').textContent = type === 'keo'
      ? `Mã: ${raw.ma} · ${raw.qc}/bao · VAT 8%`
      : `${raw.maMau} · ${raw.qc}/bao · VAT 8%`;
    el('dp-ul').textContent = 'bao';
    el('dp-q').value = 10;
    if (curPerms.canSeeDealerPrice) {
      if (raw.khoTu50 > 0) tiles.push({ l: 'ĐL Kho (≥ 50 bao)', v: raw.khoTu50, sub: '', c: 'hl' });
      if (raw.khoDuoi50 > 0) tiles.push({ l: 'ĐL Kho (< 50 bao)', v: raw.khoDuoi50, sub: '', c: 'hl' });
      if (raw.giaoTu50 > 0) tiles.push({ l: 'ĐL Giao (≥ 50 bao)', v: raw.giaoTu50, sub: '', c: 'dl' });
      if (raw.giaoDuoi50 > 0) tiles.push({ l: 'ĐL Giao (< 50 bao)', v: raw.giaoDuoi50, sub: '', c: 'dl' });
    }
    tiles.push({ l: 'Giá niêm yết / bao', v: raw.giaNY, sub: 'Đã gồm VAT 8%', c: '' });
  } else if (type === 'son') {
    el('dp-ma').textContent = raw.base ? `${raw.ten} (${raw.base})` : raw.ten;
    el('dp-sub').textContent = [raw.pl, raw.dong, raw.ma ? 'Mã: ' + raw.ma : '', raw.qc, raw.uuDiem].filter(Boolean).join(' · ');
    el('dp-ul').textContent = raw.dvt;
    el('dp-q').value = 2;
    if (curPerms.canSeeDealerPrice && raw.giaC1 > 0) {
      tiles.push({ l: 'Giá NPP C1 Kho (VAT 10%)', v: raw.giaC1, sub: 'Nhận tại Nhà máy Sơn', c: 'hl' });
    }
    if (raw.giaNY > 0) {
      tiles.push({ l: 'Giá lẻ niêm yết (VAT 8%)', v: raw.giaNY, sub: raw.qc, c: '' });
    }
    if (!tiles.length) tiles.push({ l: 'Đơn giá', v: 0, sub: '', c: '' });
  }

  if (raw.img) {
    el('dp-iw').style.display = 'flex';
    el('dp-img').src = DT_EXPORT.lhUrl(raw.img, 960);
  } else {
    el('dp-iw').style.display = 'none';
    el('dp-img').removeAttribute('src');
  }

  window._dpTiles = tiles;
  const firstValid = tiles.findIndex(t => t.v > 0);
  selectDetailPrice(firstValid >= 0 ? firstValid : 0);

  el('rm-d').value = ''; el('rm-r').value = '';
  el('bd').classList.add('open');
  el('dp').classList.add('open');
}

function selectDetailPrice(idx) {
  const tiles = window._dpTiles || [];
  const chosen = tiles[idx] || tiles[0] || { v: 0, l: '' };
  curSelectedPrice = chosen.v || 0;
  curSelectedPriceLabel = chosen.l || '';
  el('dp-prices').innerHTML = tiles.map((t, i) => `
    <div class="p-tile ${t.c} ${i === idx ? 'sel' : ''}" onclick="selectDetailPrice(${i})">
      <span>${esc(t.l)}</span>
      <b>${fmt(t.v)}</b>
      ${t.sub ? `<small>${esc(t.sub)}</small>` : ''}
    </div>`).join('');
  calcDetail();
}

function setUnit(u) {
  dpUnit = u;
  el('u-m2').classList.toggle('on', u === 'm2');
  el('u-th').classList.toggle('on', u === 'th');
  el('dp-ul').textContent = u === 'm2' ? 'm²' : 'thùng';
  el('dp-q').value = u === 'm2' ? 50 : 10;
  calcDetail();
}

function stepQty(d) {
  const inp = el('dp-q');
  const step = curItem.type === 'gach' ? (dpUnit === 'm2' ? 5 : 1)
             : curItem.type === 'ngoi' ? 10
             : (curItem.type === 'kinh' || curItem.type === 'gachbong' || curItem.type === 'keo' || curItem.type === 'ron') ? 5
             : 1;
  inp.value = Math.max(1, (parseFloat(inp.value) || 0) + d * step);
  calcDetail();
}

function calcRoom() {
  const d = parseFloat(el('rm-d').value) || 0;
  const r = parseFloat(el('rm-r').value) || 0;
  if (d <= 0 || r <= 0) return toast('Nhập chiều dài & chiều rộng hợp lệ.');
  const dt = +(d * r * 1.05).toFixed(2);
  setUnit('m2');
  el('dp-q').value = dt;
  calcDetail();
  toast(`Diện tích phòng ${+(d * r).toFixed(2)} m² (+5% = ${dt} m²)`);
}

function calcDetail() {
  if (!curItem) return;
  const { type, raw } = curItem;
  const q = Math.max(0, parseFloat(el('dp-q').value) || 0);
  const warn = el('dp-stock-warn');
  warn.style.display = 'none';
  const dg = curSelectedPrice || 0;

  if (type === 'gach') {
    const th = dpUnit === 'm2' ? Math.ceil(q / raw.m2) : Math.ceil(q);
    const m2 = +(th * raw.m2).toFixed(2);
    const kgTxt = raw.kg > 0 ? ` · <b>${Math.round(th * raw.kg).toLocaleString('vi-VN')} kg</b>` : '';
    el('dp-cv').innerHTML = `Quy đổi: <b>${th} thùng</b> (~ <b>${m2} m²</b>)${kgTxt}<br>Tạm tính (${fmt(dg)}/m²): <b style="color:var(--brand)">${fmt(m2 * dg)}</b>`;
    if (curPerms.canSeeStock && raw.tonKho !== null && th > raw.tonKho) {
      warn.style.display = 'block';
      warn.textContent = raw.tonKho <= 0
        ? `Tồn kho 3 kho (Long An, Tân Kiên, Bình Dương): Liên hệ kiểm tra hàng thực tế.`
        : `Lưu ý tồn kho: Khách cần ${th} thùng nhưng tổng 3 kho hiện còn ${Math.round(raw.tonKho)} thùng.`;
    }
  } else if (type === 'ngoi') {
    const th = Math.ceil(q / raw.vt);
    el('dp-cv').innerHTML = `Số lượng: <b>${Math.round(q)} viên</b> (~ ${th} thùng)<br>Tạm tính (${fmt(dg)}/viên): <b style="color:var(--brand)">${fmt(q * dg)}</b>`;
  } else if (type === 'kinh') {
    el('dp-cv').innerHTML = `Số lượng: <b>${Math.round(q)} thùng</b> (${Math.round(q) * raw.vt} viên)<br>Tạm tính (${fmt(dg)}/thùng): <b style="color:var(--brand)">${fmt(q * dg)}</b>`;
  } else if (type === 'gachbong') {
    const vienTxt = raw.vienM2 > 0 ? ` (~ ${Math.ceil(q * raw.vienM2).toLocaleString('vi-VN')} viên)` : '';
    el('dp-cv').innerHTML = `Diện tích: <b>${q} m²</b>${vienTxt}<br>Tạm tính (${fmt(dg)}/m²): <b style="color:var(--brand)">${fmt(q * dg)}</b>`;
  } else if (type === 'tbvs') {
    el('dp-cv').innerHTML = `Số lượng: <b>${Math.round(q)} ${esc(raw.dvt)}</b><br>Tạm tính (${fmt(dg)}/${esc(raw.dvt)}): <b style="color:var(--brand)">${fmt(q * dg)}</b>`;
  } else if (type === 'keo' || type === 'ron') {
    el('dp-cv').innerHTML = `Số lượng: <b>${Math.round(q)} bao</b> (${esc(raw.qc)}/bao)<br>Tạm tính (${fmt(dg)}/bao): <b style="color:var(--brand)">${fmt(q * dg)}</b>`;
  } else if (type === 'son') {
    el('dp-cv').innerHTML = `Số lượng: <b>${Math.round(q)} ${esc(raw.dvt)}</b> (${esc(raw.qc)})<br>Tạm tính (${fmt(dg)}/${esc(raw.dvt)}): <b style="color:var(--brand)">${fmt(q * dg)}</b>`;
  }
}

let _lbCloudUrl = '';
let _lbDownloadUrl = '';
let _lbCaption = '';

function openLightbox(src, hintText, opts) {
  if (!src) return;
  el('lb-img').src = src;
  el('lb-hint').textContent = hintText || 'Nhấn giữ trực tiếp vào ảnh để Lưu hoặc Chuyển tiếp';
  _lbCloudUrl = (opts && opts.cloudUrl) || '';
  _lbDownloadUrl = (opts && opts.downloadUrl) || _lbCloudUrl;
  _lbCaption = (opts && opts.caption) || '';
  const actEl = el('lb-actions');
  if (actEl) {
    actEl.style.display = _lbCloudUrl ? 'flex' : 'none';
    const extBtn = el('lb-btn-ext');
    if (extBtn) extBtn.textContent = isIOS() ? 'Tải qua Safari' : 'Tải file ảnh về máy';
  }
  el('lb').classList.add('open');
}

function closeLightbox() {
  el('lb').classList.remove('open');
}

function copyCurrentLightboxLink() {
  if (!_lbCloudUrl) return;
  const txt = _lbCaption ? (_lbCaption + '\nẢnh báo giá HD: ' + _lbCloudUrl) : _lbCloudUrl;
  copyText(txt, 'Đã copy nội dung & link ảnh! Dán thẳng vào khung chat Zalo.');
}

function openCurrentLightboxInBrowser() {
  const target = _lbDownloadUrl || _lbCloudUrl;
  if (!target) return;
  if (isAndroid()) {
    window.location.href = target;
  } else {
    openUrlInExternalBrowser(target);
  }
}

function openUrlInExternalBrowser(url) {
  const clean = String(url || window.location.href);
  if (isIOS()) {
    // Mở trực tiếp trên Safari iOS từ Zalo WebView
    window.location.href = 'x-safari-' + clean;
    setTimeout(() => {
      try { window.open(clean, '_blank'); } catch (e) {}
    }, 700);
    return;
  }
  if (isAndroid()) {
    const noProto = clean.replace(/^https?:\/\//i, '');
    const scheme = clean.startsWith('http://') ? 'http' : 'https';
    window.location.href = `intent://${noProto}#Intent;scheme=${scheme};package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(clean)};end`;
    return;
  }
  window.open(clean, '_blank');
}

function openAppInExternalBrowser() {
  openUrlInExternalBrowser(window.location.href);
}

function zoomCurrentImg() {
  if (!curItem || !curItem.raw.img) return;
  openLightbox(DT_EXPORT.lhUrl(curItem.raw.img, 1600), 'Nhấn giữ vào ảnh để Lưu · Chạm ngoài để đóng');
}

function buildZaloText(type, raw, qtyVal) {
  if (type === 'gach') {
    const lines = [
      'ĐỒNG TÂM BÁO GIÁ (Đã gồm VAT)',
      `• Mã sản phẩm: ${raw.ma} (${raw.kt}${raw.nh ? ' · ' + raw.nh : ''})`,
      raw.faceLabel ? `• Số mặt vân: ${raw.faceLabel}` : '',
      raw.bm ? `• Bề mặt: ${raw.bm}` : '',
      raw.qc ? `• Quy cách: ${raw.qc}${raw.cn ? ' (' + raw.cn + ')' : ''}` : ''
    ].filter(Boolean);
    if (raw.giaKC > 0) lines.push(`★ GIÁ KÍCH CẦU: ${fmt(raw.giaKC)}/m² (${fmt(raw.giaKC * raw.m2)}/thùng)`);
    if (raw.giaND > 0) lines.push(`★ GIÁ CT NHÀ ĐẸP: ${fmt(raw.giaND)}/m² (${fmt(raw.giaND * raw.m2)}/thùng)`);
    if (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) lines.push(`• Đại lý Nhận tại kho: ${fmt(raw.giaTaiKho)}/m²`);
    if (curPerms.canSeeDealerPrice && raw.giaDiGiao > 0) lines.push(`• Đại lý Đi giao: ${fmt(raw.giaDiGiao)}/m²`);
    lines.push(`• Giá niêm yết: ${fmt(raw.giaM2)}/m² (${fmt(raw.giaTh)}/thùng)`);
    if (qtyVal > 0) {
      const m2 = +(qtyVal * raw.m2).toFixed(2);
      const dg = curSelectedPrice || bestUnitPrice(raw);
      lines.push(`• Dự kiến: ${qtyVal} thùng (${m2} m²) → ${fmt(m2 * dg)}`);
    }
    return lines.join('\n');
  }
  if (type === 'ngoi') {
    const lines = [`ĐỒNG TÂM BÁO GIÁ — NGÓI MÀU`, `• Sản phẩm: ${raw.ten}`, `• Quy cách: ${raw.qc} (${raw.vt} viên/thùng)`, `• Giá niêm yết: ${fmt(raw.gv)}/viên (${fmt(raw.gt)}/thùng)`];
    if (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) lines.push(`• ĐL nhận kho: ${fmt(raw.giaTaiKho)}/viên · ĐL đi giao: ${fmt(raw.giaDiGiao)}/viên`);
    return lines.join('\n');
  }
  if (type === 'kinh') {
    const lines = [`ĐỒNG TÂM BÁO GIÁ — GẠCH KÍNH`, `• Mã: ${raw.ten}`, `• Quy cách: ${raw.qc} (${raw.vt} viên/thùng)`, `• Giá niêm yết: ${fmt(raw.gt)}/thùng (${fmt(raw.gv)}/viên)`];
    if (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) lines.push(`• ĐL nhận kho: ${fmt(raw.giaTaiKho)}/thùng · ĐL đi giao: ${fmt(raw.giaDiGiao)}/thùng`);
    return lines.join('\n');
  }
  if (type === 'gachbong') {
    const lines = [`ĐỒNG TÂM BÁO GIÁ — GẠCH BÔNG (VAT 8%)`, `• Sản phẩm: ${raw.ten}`, `• Quy cách: ${raw.qc}${raw.vienM2 ? ' (' + raw.vienM2 + ' viên/m²)' : ''}`, `• Giá niêm yết: ${fmt(raw.giaM2)}/m²`];
    if (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) lines.push(`• ĐL nhận kho: ${fmt(raw.giaTaiKho)}/m² · ĐL đi giao: ${fmt(raw.giaDiGiao)}/m²`);
    return lines.join('\n');
  }
  if (type === 'tbvs') {
    const lines = [`ĐỒNG TÂM BÁO GIÁ — THIẾT BỊ VỆ SINH (VAT 8%)`, `• Sản phẩm: ${raw.ten}${raw.ma ? ' (' + raw.ma + ')' : ''}`, `• Phân loại: ${raw.pl} · ĐVT: ${raw.dvt}`, `• Giá niêm yết: ${fmt(raw.giaNY)}/${raw.dvt}`];
    if (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) lines.push(`• ĐL nhận kho: ${fmt(raw.giaTaiKho)}/${raw.dvt} · ĐL đi giao: ${fmt(raw.giaDiGiao)}/${raw.dvt}`);
    return lines.join('\n');
  }
  if (type === 'keo' || type === 'ron') {
    const lines = [
      `ĐỒNG TÂM BÁO GIÁ — ${type === 'keo' ? 'KEO DÁN GẠCH' : 'BỘT CHÀ RON'} (VAT 8%)`,
      `• Sản phẩm: ${raw.ten}`,
      type === 'keo' ? `• Mã SP: ${raw.ma} · Quy cách: ${raw.qc}/bao` : `• ${raw.maMau} · Quy cách: ${raw.qc}/bao`,
      `• Giá niêm yết: ${fmt(raw.giaNY)}/bao`
    ];
    if (curPerms.canSeeDealerPrice && raw.khoDuoi50 > 0) {
      lines.push(`• ĐL Kho: ${fmt(raw.khoDuoi50)} (<50 bao) · ${fmt(raw.khoTu50)} (≥50 bao)`);
      lines.push(`• ĐL Giao: ${fmt(raw.giaoDuoi50)} (<50 bao) · ${fmt(raw.giaoTu50)} (≥50 bao)`);
    }
    return lines.join('\n');
  }
  const titleShow = raw.base ? `${raw.ten} (${raw.base})` : raw.ten;
  const lines = [
    'ĐỒNG TÂM BÁO GIÁ — SƠN NƯỚC & PHỤ GIA',
    `• Sản phẩm: ${titleShow}`,
    `• Phân loại: ${raw.pl}${raw.ma ? ' · Mã: ' + raw.ma : ''} · Quy cách: ${raw.qc}`
  ];
  if (raw.giaNY > 0) lines.push(`• Giá lẻ niêm yết (VAT 8%): ${fmt(raw.giaNY)}/${raw.dvt}`);
  if (curPerms.canSeeDealerPrice && raw.giaC1 > 0) lines.push(`• Giá NPP C1 nhận kho (VAT 10%): ${fmt(raw.giaC1)}/${raw.dvt}`);
  if (raw.uuDiem) lines.push(`• Ghi chú: ${raw.uuDiem}`);
  return lines.join('\n');
}

function copyCurrentZalo() {
  if (!curItem) return;
  const q = parseFloat(el('dp-q').value) || 0;
  const th = curItem.type === 'gach' ? (dpUnit === 'm2' ? Math.ceil(q / curItem.raw.m2) : Math.ceil(q)) : Math.round(q);
  copyText(buildZaloText(curItem.type, curItem.raw, th), 'Đã copy nội dung báo giá Zalo!');
}

// ============================================================================
// GIỎ ẢNH, XUẤT ẢNH & LƯU ẢNH CHUẨN TRÊN IPHONE / ZALO / ANDROID / MÁY TÍNH
// ============================================================================
function makeGaObj(type, raw) {
  if (type === 'gach') {
    return {
      id: 'gach:' + raw.ma, type, key: raw.ma, code: raw.ma,
      size: raw.kt, faceLabel: raw.faceLabel || '', img: raw.img,
      specLine: [raw.nh, raw.faceLabel, raw.bm, raw.qc, raw.cn].filter(Boolean).join(' · '),
      raw
    };
  }
  if (type === 'ngoi') {
    return {
      id: 'ngoi:' + raw.id, type, key: raw.id, code: raw.ten,
      size: raw.pl, faceLabel: '', img: raw.img,
      specLine: `${raw.qc} · ${raw.vt} viên/thùng`, raw
    };
  }
  if (type === 'kinh') {
    return {
      id: 'kinh:' + raw.id, type, key: raw.id, code: raw.ten,
      size: raw.qc, faceLabel: '', img: raw.img,
      specLine: `${raw.qc} · ${raw.vt} viên/thùng`, raw
    };
  }
  if (type === 'gachbong') {
    return {
      id: 'gachbong:' + raw.id, type, key: raw.id, code: raw.ten,
      size: raw.qc, faceLabel: '', img: raw.img,
      specLine: [raw.qc, raw.vienM2 ? raw.vienM2 + ' viên/m²' : '', raw.note].filter(Boolean).join(' · '), raw
    };
  }
  if (type === 'tbvs') {
    return {
      id: 'tbvs:' + raw.id, type, key: raw.id, code: raw.ten,
      size: raw.ma || raw.pl, faceLabel: '', img: raw.img,
      specLine: [raw.pl, raw.ma ? 'Mã ' + raw.ma : '', 'ĐVT: ' + raw.dvt].filter(Boolean).join(' · '), raw
    };
  }
  if (type === 'keo') {
    return {
      id: 'keo:' + raw.id, type, key: raw.id, code: raw.ten,
      size: raw.qc, faceLabel: '', img: raw.img,
      specLine: `Mã ${raw.ma} · Quy cách ${raw.qc}/bao`, raw
    };
  }
  if (type === 'ron') {
    return {
      id: 'ron:' + raw.id, type, key: raw.id, code: raw.ten,
      size: raw.qc, faceLabel: '', img: raw.img,
      specLine: `${raw.maMau} · ${raw.qc}/bao`, raw
    };
  }
  const titleShow = raw.base ? `${raw.ten} (${raw.base})` : raw.ten;
  return {
    id: 'son:' + raw.id, type: 'son', key: raw.id, code: titleShow,
    size: [raw.qc, raw.base].filter(Boolean).join(' · '), faceLabel: '', img: raw.img,
    specLine: [raw.pl, raw.ma, raw.qc].filter(Boolean).join(' · '), raw
  };
}

function togglePick(ev, type, key) {
  ev.stopPropagation();
  const id = type + ':' + key;
  const idx = gioAnh.findIndex(x => x.id === id);
  if (idx >= 0) {
    gioAnh.splice(idx, 1);
    toast('Đã bỏ khỏi Giỏ hàng');
  } else {
    if (gioAnh.length >= 10) return toast('Giỏ hàng tối đa 10 mẫu mỗi đợt.');
    const raw = findRaw(type, key);
    if (!raw || !raw.img) return toast('Sản phẩm này chưa có ảnh để xuất.');
    gioAnh.push({ id, type, key });
    toast('Đã thêm vào Giỏ hàng');
  }
  localStorage.setItem('dt_v8_ga', JSON.stringify(gioAnh));
  updCounts();
  markAllTabsDirty();
  renderCurrentTabOnly();
}

function toggleFav(ev, ma) {
  ev.stopPropagation();
  if (favSet.has(ma)) favSet.delete(ma);
  else favSet.add(ma);
  localStorage.setItem('dt_v8_fav', JSON.stringify([...favSet]));
  updCounts();
  tabDirty.gach = true;
  tabDirty.sale = true;
  renderCurrentTabOnly();
}

function resolveGaItems() {
  return gioAnh.map(x => {
    const raw = findRaw(x.type, x.key);
    return raw ? makeGaObj(x.type, raw) : null;
  }).filter(Boolean);
}

function openGioAnh() {
  renderGaList();
  el('bd').classList.add('open');
  el('ga-sheet').classList.add('open');
}

function renderGaList() {
  const items = resolveGaItems();
  const listEl = el('ga-list');
  if (!items.length) {
    listEl.innerHTML = '<div style="text-align:center;padding:30px 10px;color:var(--ink-3)">Chưa chọn mẫu ảnh nào.<br>Bấm biểu tượng giỏ hàng ở góc trên phải mỗi thẻ sản phẩm để thêm vào đây.</div>';
    el('ga-opts').style.display = 'none';
    el('ga-foot').style.display = 'none';
    return;
  }
  el('ga-opts').style.display = 'block';
  el('ga-foot').style.display = 'flex';
  listEl.innerHTML = items.map((it, i) => {
    const r = it.raw;
    const parts = [];
    if (r.giaKC > 0) parts.push(`KC: ${fmt(r.giaKC)}`);
    if (r.giaND > 0) parts.push(`Nhà Đẹp: ${fmt(r.giaND)}`);
    if (gaMode === 'dl' && curPerms.canSeeDealerPrice) {
      if (r.giaTaiKho > 0) parts.push(`Kho: ${fmt(r.giaTaiKho)}`);
      else if (r.khoTu50 > 0) parts.push(`Kho ≥50: ${fmt(r.khoTu50)}`);
      else if (r.giaC1 > 0) parts.push(`NPP C1: ${fmt(r.giaC1)}`);
    }
    if (!parts.length) parts.push(`NY: ${fmt(r.giaM2 || r.gv || r.gt || r.giaNY || r.giaC1)}`);
    return `
      <div class="ga-item">
        <img class="ga-thumb" src="${esc(DT_EXPORT.lhUrl(it.img, 180))}" alt=""/>
        <div class="ga-info">
          <b>${esc(it.code)}</b>
          <span>${esc(parts.join(' · '))}</span>
        </div>
        <button class="btn-ghost" onclick="removeGa(${i})">${ic('close', 'ic-sm')}</button>
      </div>`;
  }).join('');
}

function removeGa(i) {
  gioAnh.splice(i, 1);
  localStorage.setItem('dt_v8_ga', JSON.stringify(gioAnh));
  updCounts(); renderGaList(); markAllTabsDirty(); renderCurrentTabOnly();
}

function clearGioAnh() {
  gioAnh = [];
  localStorage.setItem('dt_v8_ga', '[]');
  updCounts(); renderGaList(); markAllTabsDirty(); renderCurrentTabOnly();
}

function setGaMode(m) {
  gaMode = m;
  localStorage.setItem('dt_v8_gamode', m);
  syncGaOpts();
  renderGaList();
}

function setGaQual(q) {
  gaQual = q;
  localStorage.setItem('dt_v8_gaqual', q);
  syncGaOpts();
}

function saveSig(v) {
  consultantSig = v;
  localStorage.setItem('dt_v8_sig', v);
}

function syncGaOpts() {
  el('gm-le').className = 'opt-btn ' + (gaMode === 'le' ? 'on' : '');
  el('gm-dl').className = 'opt-btn ' + (gaMode === 'dl' ? 'on-brand' : '');
  el('gm-km').className = 'opt-btn ' + (gaMode === 'km' ? 'on-gold' : '');
  el('gq-fast').className = 'opt-btn ' + (gaQual === 'fast' ? 'on' : '');
  el('gq-std').className = 'opt-btn ' + (gaQual === 'std' ? 'on' : '');
  el('gq-raw').className = 'opt-btn ' + (gaQual === 'raw' ? 'on' : '');
}

function sendExportAudit(auditPayload) {
  apiPost({
    action: 'logExport',
    token: authToken,
    ...auditPayload,
    device: getDeviceInfo()
  }).then(r => {
    if (r && r.status === 'OK') {
      el('pv-sub').textContent = 'Ảnh đã sẵn sàng gửi Zalo hoặc lưu về máy.';
    }
  }).catch(() => {});
}

async function exportSingleCurrent(noPrice) {
  if (!curItem) return;
  if (!curItem.raw.img) return toast('Sản phẩm này chưa có ảnh.');
  await executeExport([makeGaObj(curItem.type, curItem.raw)], noPrice);
}

async function exportBatch(noPrice) {
  const items = resolveGaItems();
  if (!items.length) return toast('Giỏ hàng đang trống.');
  await executeExport(items, noPrice);
}

async function ensureCloudUpload(i) {
  const list = DT_EXPORT.getReadyList();
  const item = list[i];
  if (!item) return null;
  if (item.cloud && item.cloud.viewUrl) return item.cloud;

  const base64 = await DT_EXPORT.blobToBase64(item.blob);
  const res = await apiPost({
    action: 'uploadExportImage',
    token: authToken,
    fileName: item.name,
    mimeType: 'image/jpeg',
    base64
  });

  if (res && res.status === 'OK' && res.viewUrl) {
    item.cloud = res;
    // Nâng cấp ảnh preview sang link HTTPS thật (chỉ thay sau khi xác nhận ảnh tải xong)
    // để người dùng nhấn giữ ảnh trong Zalo hiện đủ nút "Lưu ảnh" và "Chuyển tiếp" gốc của Zalo
    const imgEl = document.getElementById('pv-img-' + i);
    if (imgEl && res.isPublic) {
      const probe = new Image();
      probe.onload = () => { imgEl.src = res.viewUrl; };
      probe.src = res.viewUrl;
    }
    return res;
  }
  throw new Error((res && res.message) || 'Không tạo được link ảnh trực tiếp.');
}

async function uploadZipToCloud() {
  const list = DT_EXPORT.getReadyList();
  if (!list.length) return null;
  const zipBlob = await DT_EXPORT.buildZipBlob();
  if (!zipBlob) return null;
  const fname = `DongTam_BaoGia_${new Date().toISOString().slice(0, 10)}_${list.length}anh.zip`;
  const base64 = await DT_EXPORT.blobToBase64(zipBlob);
  const res = await apiPost({
    action: 'uploadExportImage',
    token: authToken,
    fileName: fname,
    mimeType: 'application/zip',
    base64
  });
  if (res && res.status === 'OK' && res.downloadUrl) {
    return { ...res, fileName: fname };
  }
  throw new Error((res && res.message) || 'Không tạo được link tải gói ZIP.');
}

function buildQuickCaptionForItem(entry) {
  const code = entry && entry.item ? entry.item.code : 'Sản phẩm Đồng Tâm';
  const pills = (entry && entry.allPills) || [];
  const priceLine = pills.map(p => `${p.label}: ${p.val}`).join(' · ');
  return `ĐỒNG TÂM BÁO GIÁ · ${code}${priceLine ? '\n' + priceLine : ''}`;
}

async function executeExport(items, noPrice) {
  toast(`Đang khởi tạo ${items.length} ảnh báo giá Đồng Tâm...`, 6000);
  try {
    const modeUse = curPerms.canSeeDealerPrice ? gaMode : (gaMode === 'dl' ? 'le' : gaMode);
    const { list, failedCodes } = await DT_EXPORT.run(
      items,
      {
        mode: modeUse,
        quality: gaQual,
        signature: consultantSig,
        noPrice: Boolean(noPrice),
        apiUrl: API_URL,
        token: authToken
      },
      sendExportAudit,
      (idx, total, code) => toast(`Đang tạo ảnh ${idx}/${total}: ${code}...`, 5000)
    );

    closeModals();
    el('pv-title').textContent = `Đã tạo ${list.length} ảnh ĐỒNG TÂM BÁO GIÁ` + (failedCodes.length ? ` (${failedCodes.length} mã lỗi ảnh)` : '');
    el('pv-sub').textContent = 'Ảnh đã sẵn sàng gửi Zalo hoặc lưu về máy.';

    const inZalo = isZaloWebView();
    const zBar = el('pv-zalo-bar');
    if (zBar) zBar.classList.toggle('show', inZalo);

    const tipEl = el('pv-share-tip');
    if (tipEl) {
      tipEl.innerHTML = inZalo
        ? '<b>Đang mở bằng Zalo:</b> Bấm <b>Lưu</b> / <b>Lưu tất cả</b> để tải trực tiếp về máy, hoặc bấm <b>Gửi</b> để chia sẻ link ảnh HD / nhấn giữ trực tiếp vào ảnh để <b>Lưu ảnh</b> hoặc <b>Chuyển tiếp Zalo</b>.'
        : '<b>Tải &amp; Chia sẻ nhanh:</b> Bấm <b>Gửi</b> để chia sẻ qua Zalo hoặc bấm <b>Lưu</b> / <b>Lưu tất cả</b> để tải về máy (trên iPhone Safari chọn <b>"Lưu hình ảnh"</b> trong bảng hiện ra).';
    }

    el('pv-grid').innerHTML = list.map((o, i) => `
      <div class="pv-card">
        <img id="pv-img-${i}" src="${o.dataUrl}" alt="${esc(o.name)}" onclick="openReadyLightbox(${i})"/>
        <div class="pv-act">
          <button class="btn-primary btn-brand" onclick="shareSingleImg(${i})">Gửi</button>
          <button class="btn-outline" onclick="copyReadyImg(${i})">Copy</button>
          <button class="btn-outline" onclick="downloadReadyImg(${i})">Lưu</button>
        </div>
      </div>`).join('');

    const showZip = list.length > 1 && (!isIOS() || inZalo);
    el('btn-save-zip').style.display = showZip ? 'inline-flex' : 'none';
    el('btn-save-all').innerHTML = ic('download') + (isIOS() && !inZalo ? ' Lưu vào Ảnh' : ' Lưu tất cả');

    el('bd').classList.add('open');
    el('pv-modal').classList.add('open');
    toast(`Đã tạo xong ${list.length} ảnh sẵn sàng gửi & lưu!`);

    // Khi mở trong Zalo WebView: tự động tạo sẵn link HTTPS ngầm cho các ảnh đầu
    // để nhấn giữ ảnh hoạt động ngay lập tức với menu gốc của Zalo
    if (inZalo && list.length <= 4) {
      (async () => {
        for (let i = 0; i < list.length; i++) {
          try { await ensureCloudUpload(i); } catch (e) { break; }
        }
      })();
    }
  } catch (e) {
    toast(e.message || 'Lỗi tạo ảnh. Hãy kiểm tra lại kết nối.', 4500);
  }
}

async function openReadyLightbox(i) {
  const list = DT_EXPORT.getReadyList();
  const entry = list[i];
  if (!entry) return;
  const imgSrc = (entry.cloud && entry.cloud.isPublic && entry.cloud.viewUrl) ? entry.cloud.viewUrl : entry.dataUrl;
  openLightbox(
    imgSrc,
    isZaloWebView()
      ? 'Nhấn giữ trực tiếp vào ảnh → chọn "Lưu ảnh" hoặc "Chuyển tiếp"'
      : 'Nhấn giữ trực tiếp vào ảnh → chọn "Lưu vào Ảnh"',
    entry.cloud ? {
      cloudUrl: entry.cloud.viewUrl,
      downloadUrl: entry.cloud.downloadUrl,
      caption: buildQuickCaptionForItem(entry)
    } : null
  );
}

function triggerDirectBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 60000);
}

function triggerHttpsDownload(downloadUrl, filename) {
  const a = document.createElement('a');
  a.href = downloadUrl;
  if (filename) a.download = filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  setTimeout(() => a.remove(), 5000);
}

async function shareFilesSafely(files, hintOnOpen) {
  if (!files || !files.length) return false;
  if (!navigator.share) return false;
  try {
    if (navigator.canShare && !navigator.canShare({ files })) {
      return false;
    }
    if (hintOnOpen) toast(hintOnOpen, 4200);
    await navigator.share({ files });
    return true;
  } catch (err) {
    if (err && err.name === 'AbortError') return true;
    console.warn('[DT-Share] Share error:', err);
    return false;
  }
}

async function shareUrlSafely(title, text, url) {
  if (!navigator.share || !url) return false;
  try {
    await navigator.share({ title, text, url });
    return true;
  } catch (err) {
    if (err && err.name === 'AbortError') return true;
    return false;
  }
}

async function triggerNativeShare() {
  const list = DT_EXPORT.getReadyList();
  if (!list.length) return;
  if (list.length === 1) {
    await shareSingleImg(0);
    return;
  }

  // Tầng 1: Chia sẻ trực tiếp file ảnh (Safari iOS / Chrome Android)
  const files = DT_EXPORT.getReadyFiles();
  if (!isZaloWebView()) {
    const ok = await shareFilesSafely(files);
    if (ok) return;
  } else {
    // Trong Zalo iOS thử share file trước (nếu phiên bản Zalo cho phép)
    const ok = await shareFilesSafely(files);
    if (ok) return;
  }

  // Tầng 2 (Zalo WebView): Tạo link ảnh HTTPS cho từng mẫu -> chia sẻ / copy dán thẳng vào Zalo
  toast(`Đang tạo link ảnh HD cho ${list.length} mẫu để gửi qua Zalo...`, 8000);
  try {
    const lines = ['ĐỒNG TÂM BÁO GIÁ (Ảnh HD):'];
    let firstUrl = '';
    for (let i = 0; i < list.length; i++) {
      const cloud = await ensureCloudUpload(i);
      if (cloud && cloud.viewUrl) {
        if (!firstUrl) firstUrl = cloud.viewUrl;
        const caption = buildQuickCaptionForItem(list[i]).replace('ĐỒNG TÂM BÁO GIÁ · ', '');
        lines.push(`${i + 1}. ${caption}\n${cloud.viewUrl}`);
      }
    }
    const shareMsg = lines.join('\n\n');
    const sharedUrl = await shareUrlSafely('Đồng Tâm Báo Giá', shareMsg, firstUrl);
    if (!sharedUrl) {
      copyText(shareMsg, `Đã copy trọn bộ ${list.length} link ảnh báo giá! Dán thẳng vào chat Zalo để gửi.`);
    }
  } catch (e) {
    toast('Không chia sẻ trực tiếp được trong Zalo. Hãy bấm "Mở Safari / Chrome" hoặc nhấn giữ từng ảnh!', 5000);
  }
}

async function shareSingleImg(i) {
  const list = DT_EXPORT.getReadyList();
  const entry = list[i];
  if (!entry) return;

  // Tầng 1: Web Share API gửi file ảnh trực tiếp (mượt trên Safari iOS & Chrome Android)
  const okFile = await shareFilesSafely([entry.file]);
  if (okFile) return;

  // Tầng 2 (Zalo WebView chặn share file): Tạo link HTTPS ảnh thật qua WebAPI -> share URL hoặc mở Lightbox HTTPS
  toast('Đang chuẩn bị ảnh chia sẻ trực tiếp trong Zalo...', 6000);
  try {
    const cloud = await ensureCloudUpload(i);
    const caption = buildQuickCaptionForItem(entry);
    const okUrl = await shareUrlSafely(entry.item.code, caption, cloud.viewUrl);
    if (okUrl) return;

    // Zalo Android không có navigator.share -> copy sẵn link + mở Lightbox ảnh HTTPS thật để nhấn giữ Chuyển tiếp
    copyText(`${caption}\nẢnh báo giá: ${cloud.viewUrl}`, 'Đã copy nội dung & link ảnh! Nhấn giữ ảnh để Chuyển tiếp Zalo hoặc dán vào chat.');
    openLightbox(
      cloud.isPublic ? cloud.viewUrl : entry.dataUrl,
      'Nhấn giữ vào ảnh → chọn "Chuyển tiếp / Chia sẻ" hoặc bấm nút bên dưới',
      { cloudUrl: cloud.viewUrl, downloadUrl: cloud.downloadUrl, caption }
    );
  } catch (e) {
    openReadyLightbox(i);
    toast('Khung Zalo chặn chia sẻ file — hãy nhấn giữ ảnh để Lưu/Gửi hoặc bấm "Mở Safari / Chrome"!', 4800);
  }
}

async function copyReadyImg(i) {
  const list = DT_EXPORT.getReadyList();
  const entry = list[i];
  if (!entry) return;
  try {
    const img = new Image();
    img.src = entry.dataUrl;
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext('2d').drawImage(img, 0, 0);
    const pngBlob = await new Promise(r => c.toBlob(r, 'image/png'));
    c.width = 0; c.height = 0;
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
    toast('Đã copy ảnh! Dán thẳng vào Zalo.');
  } catch (e) {
    // Dự phòng trên Zalo mobile: tạo link ảnh HTTPS và copy luôn nội dung + link
    if (isZaloWebView()) {
      try {
        toast('Đang tạo link ảnh để copy dán Zalo...', 5000);
        const cloud = await ensureCloudUpload(i);
        copyText(`${buildQuickCaptionForItem(entry)}\n${cloud.viewUrl}`, 'Đã copy báo giá & link ảnh HD! Dán thẳng vào Zalo.');
        return;
      } catch (e2) {}
    }
    toast('Thiết bị không hỗ trợ Copy ảnh tự động — hãy bấm "Lưu" hoặc nhấn giữ ảnh!', 3800);
  }
}

// LƯU 1 ẢNH CHUẨN MỌI THIẾT BỊ (HỖ TRỢ TRỰC TIẾP TRONG ZALO ANDROID & ZALO IPHONE)
async function downloadReadyImg(i) {
  const list = DT_EXPORT.getReadyList();
  const entry = list[i];
  if (!entry) return;

  // 1. Khi đang mở bằng Zalo WebView (Android hoặc iPhone)
  if (isZaloWebView()) {
    if (isIOS()) {
      const ok = await shareFilesSafely([entry.file], 'Chọn "Lưu hình ảnh" trong bảng vừa mở!');
      if (ok) return;
    }
    toast('Đang tạo link tải ảnh trực tiếp cho Zalo...', 6000);
    try {
      const cloud = await ensureCloudUpload(i);
      if (isAndroid()) {
        // Zalo Android DownloadManager chỉ tải được link HTTPS thật (không tải được blob:)
        triggerHttpsDownload(cloud.downloadUrl, entry.name);
        toast('Đang tải ảnh về máy qua Zalo: ' + entry.name, 4000);
      } else {
        // Zalo iOS: mở Lightbox dùng link ảnh HTTPS thật để nhấn giữ -> "Lưu ảnh" hoặc bấm "Tải qua Safari"
        openLightbox(
          cloud.isPublic ? cloud.viewUrl : entry.dataUrl,
          'Nhấn giữ trực tiếp vào ảnh → chọn "Lưu ảnh" (hoặc bấm Tải qua Safari bên dưới)',
          { cloudUrl: cloud.viewUrl, downloadUrl: cloud.downloadUrl, caption: buildQuickCaptionForItem(entry) }
        );
      }
      return;
    } catch (e) {
      openReadyLightbox(i);
      toast('Không tạo được link tải tự động — hãy nhấn giữ vào ảnh để Lưu về máy!', 4500);
      return;
    }
  }

  // 2. Safari iOS: mở Share Sheet để lưu thẳng vào Thư viện Ảnh (Photos)
  if (isIOS()) {
    const ok = await shareFilesSafely([entry.file], 'Chọn "Lưu hình ảnh" (Save Image) trong bảng vừa mở để lưu vào Thư viện Ảnh!');
    if (!ok) {
      openReadyLightbox(i);
      toast('Nhấn giữ trực tiếp vào ảnh → chọn "Lưu vào Ảnh"!', 4200);
    }
    return;
  }

  // 3. Chrome Android / Máy tính: tải trực tiếp đồng bộ ngay trong click
  triggerDirectBlobDownload(entry.blob, entry.name);
  toast('Đã lưu ảnh: ' + entry.name);
}

// LƯU TẤT CẢ ẢNH CHUẨN MỌI THIẾT BỊ (HỖ TRỢ TRỰC TIẾP TRONG ZALO)
async function downloadAllReady() {
  const list = DT_EXPORT.getReadyList();
  if (!list.length) return;
  if (list.length === 1) {
    await downloadReadyImg(0);
    return;
  }

  // 1. Khi mở trong Zalo WebView: đóng gói 1 file .ZIP tải qua HTTPS (1 bấm tải đủ toàn bộ ảnh!)
  if (isZaloWebView()) {
    if (isIOS()) {
      const files = DT_EXPORT.getReadyFiles();
      const ok = await shareFilesSafely(files, `Chọn "Lưu ${files.length} hình ảnh" trong bảng vừa mở!`);
      if (ok) return;
    }
    await downloadZipReady();
    return;
  }

  // 2. Safari iOS: lưu đồng loạt vào Thư viện Ảnh
  if (isIOS()) {
    const files = DT_EXPORT.getReadyFiles();
    const ok = await shareFilesSafely(files, `Chọn "Lưu ${files.length} hình ảnh" trong bảng vừa mở để lưu thẳng vào Thư viện Ảnh!`);
    if (!ok) {
      toast('Hãy nhấn giữ từng ảnh hoặc bấm nút "Lưu" ở từng mẫu!', 4500);
    }
    return;
  }

  // 3. Chrome Android / Máy tính: tải đồng bộ ảnh đầu tiên, các ảnh sau cách 450ms
  triggerDirectBlobDownload(list[0].blob, list[0].name);
  for (let i = 1; i < list.length; i++) {
    setTimeout(() => triggerDirectBlobDownload(list[i].blob, list[i].name), i * 450);
  }
  toast(`Đang lưu ${list.length} ảnh về máy... (Nếu trình duyệt chặn, hãy bấm nút "Tải .ZIP")`, 4200);
}

async function downloadZipReady() {
  const list = DT_EXPORT.getReadyList();
  if (!list.length) return;
  toast(`Đang đóng gói ${list.length} ảnh thành file .ZIP...`, 7000);
  try {
    if (isZaloWebView()) {
      // Trong Zalo WebView: đẩy file ZIP lên Drive tạm lấy link HTTPS thật để tải trực tiếp
      const cloudZip = await uploadZipToCloud();
      if (isIOS()) {
        openUrlInExternalBrowser(cloudZip.downloadUrl);
        toast('Đang mở Safari tải gói .ZIP chứa toàn bộ ảnh!', 4500);
      } else {
        triggerHttpsDownload(cloudZip.downloadUrl, cloudZip.fileName);
        toast(`Đang tải gói ${list.length} ảnh (.ZIP) về máy qua Zalo!`, 4500);
      }
      return;
    }

    const zipBlob = await DT_EXPORT.buildZipBlob();
    if (!zipBlob) return;
    const fname = `DongTam_BaoGia_${new Date().toISOString().slice(0, 10)}_${list.length}anh.zip`;
    triggerDirectBlobDownload(zipBlob, fname);
    toast(`Đã tải xong gói ${list.length} ảnh (.ZIP)!`);
  } catch (e) {
    toast('Không tạo được gói tải: ' + e.message, 4500);
  }
}

// ============================================================================
// ĐƠN HÀNG, GỢI Ý XE TẢI & LƯU 2 CHIỀU VỀ SHEETS (CẢ 8 NGÀNH HÀNG)
// ============================================================================
function addCurrentToOrder() {
  if (!curItem) return;
  const { type, raw } = curItem;
  const q = Math.max(1, parseFloat(el('dp-q').value) || 1);
  const dg = curSelectedPrice || 0;

  let itemObj;
  if (type === 'gach') {
    const th = Math.max(1, dpUnit === 'm2' ? Math.ceil(q / raw.m2) : Math.ceil(q));
    itemObj = { type: 'gach', ma: raw.ma, ten: raw.ma, sub: raw.kt, unit: 'thùng', m2: raw.m2, kg: raw.kg, qty: th, gia: dg || bestUnitPrice(raw) };
  } else if (type === 'ngoi') {
    itemObj = { type: 'ngoi', ma: raw.id, ten: raw.ten, sub: raw.qc, unit: 'viên', m2: 1, kg: 0, qty: Math.round(q), gia: dg || raw.gv };
  } else if (type === 'kinh') {
    itemObj = { type: 'kinh', ma: raw.id, ten: raw.ten, sub: raw.qc, unit: 'thùng', m2: 1, kg: 0, qty: Math.round(q), gia: dg || raw.gt };
  } else if (type === 'gachbong') {
    itemObj = { type: 'gachbong', ma: raw.id, ten: raw.ten, sub: raw.qc, unit: 'm²', m2: 1, kg: 0, qty: +q.toFixed(2), gia: dg || raw.giaM2 };
  } else if (type === 'tbvs') {
    itemObj = { type: 'tbvs', ma: raw.id, ten: raw.ten, sub: raw.ma || raw.pl, unit: raw.dvt, m2: 1, kg: 0, qty: Math.round(q), gia: dg || raw.giaNY };
  } else if (type === 'keo' || type === 'ron') {
    const kgBao = num(raw.qc);
    itemObj = { type, ma: raw.id, ten: raw.ten, sub: raw.ma || raw.maMau, unit: 'bao', m2: 1, kg: kgBao, qty: Math.round(q), gia: dg || raw.giaNY };
  } else {
    const titleShow = raw.base ? `${raw.ten} (${raw.base})` : raw.ten;
    itemObj = { type: 'son', ma: raw.id, ten: titleShow, sub: [raw.ma, raw.qc].filter(Boolean).join(' · '), unit: raw.dvt, m2: 1, kg: 0, qty: Math.round(q), gia: dg || raw.giaNY || raw.giaC1 };
  }

  const idx = cart.findIndex(c => c.type === itemObj.type && c.ma === itemObj.ma);
  if (idx >= 0) {
    cart[idx].qty = +(cart[idx].qty + itemObj.qty).toFixed(2);
    cart[idx].gia = itemObj.gia;
  } else {
    cart.push(itemObj);
  }
  saveCart();
  closeModals();
  toast('Đã thêm vào Đơn báo giá');
}

function saveCart() {
  localStorage.setItem('dt_v8_cart', JSON.stringify(cart));
  updCounts();
}

function truckRecommendation(kg) {
  if (kg <= 0) return '';
  if (kg <= 550) return 'Gợi ý: Xe ba gác / bán tải';
  if (kg <= 1450) return 'Gợi ý: Xe tải 1.5 tấn';
  if (kg <= 2450) return 'Gợi ý: Xe tải 2.5 tấn';
  if (kg <= 4900) return 'Gợi ý: Xe tải 5 tấn';
  return 'Gợi ý: Xe tải 8–15 tấn / Nhiều chuyến';
}

function renderOrder() {
  if (!cart.length) {
    el('ord-empty').style.display = 'block';
    el('ord-content').style.display = 'none';
    return;
  }
  el('ord-empty').style.display = 'none';
  el('ord-content').style.display = 'block';

  let tot = 0, kg = 0;
  el('ord-list').innerHTML = cart.map((c, i) => {
    const slCalc = c.type === 'gach' ? +(c.qty * c.m2).toFixed(2) : c.qty;
    const tt = slCalc * c.gia;
    tot += tt;
    if (c.kg > 0) kg += c.qty * c.kg;
    const lblQ = c.type === 'gach' ? `Số thùng (~ ${slCalc} m²)` : `Số lượng (${c.unit})`;
    const lblP = c.type === 'gach' ? 'Đơn giá (đ/m²)' : `Đơn giá (đ/${c.unit})`;
    return `
      <div class="order-item">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px">
          <div><b>${esc(c.ten)}</b> <span style="font-size:12.5px;color:var(--ink-3)">${esc(c.sub)}</span></div>
          <button class="btn-ghost" style="color:var(--rose);padding:4px 8px" onclick="cart.splice(${i},1);saveCart();renderOrder()">Xóa</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1.3fr;gap:8px;margin-bottom:6px">
          <div><label style="font-size:12px;color:var(--ink-3)">${lblQ}</label><input type="number" min="1" step="any" class="inp" value="${c.qty}" onchange="cart[${i}].qty=Math.max(1,+this.value||1);saveCart();renderOrder()"/></div>
          <div><label style="font-size:12px;color:var(--ink-3)">${lblP}</label><input type="number" step="500" class="inp" value="${c.gia}" onchange="cart[${i}].gia=Math.max(0,+this.value||0);saveCart();renderOrder()"/></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:13.5px">
          <span style="color:var(--ink-3)">${c.kg > 0 ? Math.round(c.qty * c.kg).toLocaleString('vi-VN') + ' kg' : ''}</span>
          <span>Thành tiền: <b style="color:var(--brand)">${fmt(tt)}</b></span>
        </div>
      </div>`;
  }).join('');

  el('d-qty').textContent = cart.length + ' mặt hàng';
  if (kg > 0) {
    el('truck-box').style.display = 'flex';
    el('d-kg').textContent = `${Math.round(kg).toLocaleString('vi-VN')} kg (${(kg / 1000).toFixed(2)} tấn)`;
    el('d-truck-hint').textContent = truckRecommendation(kg);
  } else {
    el('truck-box').style.display = 'none';
  }
  el('d-tot').textContent = fmt(tot);
}

async function saveOrderToServer() {
  if (!cart.length) return;
  const btn = el('btn-save-order');
  btn.disabled = true;
  btn.textContent = 'Đang lưu về Sheets...';
  let tot = 0, kg = 0;
  const items = cart.map(c => {
    const m2Total = c.type === 'gach' ? +(c.qty * c.m2).toFixed(2) : 0;
    const sl = c.type === 'gach' ? m2Total : c.qty;
    tot += sl * c.gia;
    kg += (c.kg || 0) * c.qty;
    return { ...c, m2Total };
  });

  try {
    const res = await apiPost({
      action: 'saveOrder',
      token: authToken,
      customer: {
        name: el('d-ten').value.trim(),
        phone: el('d-sdt').value.trim(),
        address: el('d-dc').value.trim(),
        note: el('d-note').value.trim()
      },
      items, totalAmount: tot, totalKg: kg
    });
    if (res.status === 'OK') toast(`Đã lưu đơn ${res.orderId} vào Google Sheets & gửi email!`);
    else toast(res.message || 'Không lưu được đơn.');
  } catch (e) {
    toast('Lỗi kết nối khi lưu đơn.');
  } finally {
    btn.disabled = false;
    btn.innerHTML = ic('cloud') + ' Lưu đơn về Sheets';
  }
}

function copyOrderZalo() {
  const ten = el('d-ten').value.trim(), sdt = el('d-sdt').value.trim(), dc = el('d-dc').value.trim(), nt = el('d-note').value.trim();
  const lines = ['ĐỒNG TÂM BÁO GIÁ (Đã gồm VAT)'];
  if (ten) lines.push(`Khách hàng: ${ten}${sdt ? ' · ' + sdt : ''}`);
  if (dc) lines.push(`Địa chỉ: ${dc}`);
  lines.push('------------------------------');
  let tot = 0, kg = 0;
  cart.forEach((c, i) => {
    const sl = c.type === 'gach' ? +(c.qty * c.m2).toFixed(2) : c.qty;
    const tt = sl * c.gia; tot += tt; kg += c.qty * (c.kg || 0);
    const u = c.type === 'gach' ? `${c.qty} thùng (${sl} m²) × ${fmt(c.gia)}/m²` : `${c.qty} ${c.unit} × ${fmt(c.gia)}/${c.unit}`;
    lines.push(`${i + 1}. ${c.ten} (${c.sub})\n   ${u} = ${fmt(tt)}`);
  });
  lines.push('------------------------------');
  if (kg > 0) lines.push(`Khối lượng ước tính: ${Math.round(kg).toLocaleString('vi-VN')} kg (${truckRecommendation(kg)})`);
  lines.push(`TỔNG CỘNG: ${fmt(tot)}`);
  if (nt) lines.push(`Ghi chú: ${nt}`);
  copyText(lines.join('\n'), 'Đã copy bảng báo giá gửi Zalo!');
}

function printOrderPDF() {
  const ten = el('d-ten').value.trim() || 'Quý khách hàng', sdt = el('d-sdt').value.trim(), dc = el('d-dc').value.trim(), nt = el('d-note').value.trim();
  let tot = 0, rowsHtml = '';
  cart.forEach((c, i) => {
    const sl = c.type === 'gach' ? +(c.qty * c.m2).toFixed(2) : c.qty;
    const tt = sl * c.gia; tot += tt;
    const u = c.type === 'gach' ? `${c.qty} thùng (${sl} m²)` : `${c.qty} ${c.unit}`;
    rowsHtml += `<tr><td>${i + 1}</td><td><b>${esc(c.ten)}</b><br><small>${esc(c.sub)}</small></td><td>${u}</td><td>${fmt(c.gia)}</td><td><b>${fmt(tt)}</b></td></tr>`;
  });
  el('print-area').innerHTML = `
    <div style="border-bottom:3px solid #9E1B22;padding-bottom:10px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:flex-end">
      <div><div style="font-size:12px;letter-spacing:1.8px;color:#9E1B22;font-weight:800">DONGTAM · VÌ CUỘC SỐNG TƯƠI ĐẸP · HOTLINE 0798912909</div><h2 style="color:#1A1918;margin-top:3px">BẢNG BÁO GIÁ SẢN PHẨM</h2></div>
      <div style="text-align:right;font-size:12.5px;color:#56524C">Ngày lập: ${new Date().toLocaleDateString('vi-VN')}<br>Người lập: ${esc(curUser ? curUser.fullName : '')}</div>
    </div>
    <p><b>Khách hàng:</b> ${esc(ten)}${sdt ? ' · <b>SĐT:</b> ' + esc(sdt) : ''}</p>
    ${dc ? `<p><b>Địa chỉ giao hàng:</b> ${esc(dc)}</p>` : ''}
    <table><thead><tr><th>#</th><th>Sản phẩm</th><th>Số lượng</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
    <tfoot><tr><td colspan="4" style="text-align:right"><b>TỔNG CỘNG (ĐÃ GỒM VAT)</b></td><td><b style="color:#9E1B22">${fmt(tot)}</b></td></tr></tfoot></table>
    ${nt ? `<p style="margin-top:12px"><b>Ghi chú:</b> ${esc(nt)}</p>` : ''}`;
  window.print();
}

function exportOrderCSV() {
  const rows = [['STT', 'San_Pham', 'Quy_Cach', 'So_Luong', 'Don_Vi', 'Don_Gia', 'Thanh_Tien']];
  cart.forEach((c, i) => {
    const sl = c.type === 'gach' ? +(c.qty * c.m2).toFixed(2) : c.qty;
    rows.push([i + 1, c.ten, c.sub, sl, c.type === 'gach' ? 'm2' : c.unit, c.gia, Math.round(sl * c.gia)]);
  });
  const blob = new Blob(['\uFEFF' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
  triggerDirectBlobDownload(blob, `DongTam_BaoGia_${new Date().toISOString().slice(0, 10)}.csv`);
}

function clearOrder() {
  if (confirm('Xóa toàn bộ sản phẩm trong đơn báo giá?')) {
    cart = []; saveCart(); renderOrder();
  }
}

// ============================================================================
// TÌM NHANH ZALO (CTRL+K) TRÊN CẢ 8 NGÀNH HÀNG
// ============================================================================
function openQuickSearch() {
  el('zn-in').value = '';
  el('zn-ls').innerHTML = '';
  el('zn-pv').style.display = 'none';
  el('bd').classList.add('open');
  el('zn-modal').classList.add('open');
  setTimeout(() => el('zn-in').focus(), 80);
}

function renderQuickSearch() {
  const q = normVN(el('zn-in').value.trim());
  if (!q) { el('zn-ls').innerHTML = ''; return; }
  const hits = [];
  products.forEach(p => {
    if (normVN(`${p.ma} ${p.sap} ${p.bm} ${p.kt} ${p.faceLabel}`).includes(q)) {
      hits.push({ type: 'gach', lb: p.ma, sub: `${p.kt}${p.faceLabel ? ' · ' + p.faceLabel : ''} · ${p.bm}`, pr: bestUnitPrice(p), promo: p.hasPromo, raw: p });
    }
  });
  ngoiList.forEach(n => {
    if (normVN(`${n.ma} ${n.ten} ${n.pl}`).includes(q)) hits.push({ type: 'ngoi', lb: n.ten, sub: n.pl, pr: n.gv, raw: n });
  });
  kinhList.forEach(k => {
    if (normVN(`${k.ma} ${k.ten}`).includes(q)) hits.push({ type: 'kinh', lb: k.ten, sub: k.qc, pr: k.gt, raw: k });
  });
  gachBongList.forEach(g => {
    if (normVN(`${g.pl} ${g.shortTen} ${g.qc}`).includes(q)) hits.push({ type: 'gachbong', lb: g.ten, sub: g.qc, pr: curPerms.canSeeDealerPrice && g.giaTaiKho ? g.giaTaiKho : g.giaM2, raw: g });
  });
  tbvsList.forEach(t => {
    if (normVN(`${t.pl} ${t.ten} ${t.ma}`).includes(q)) hits.push({ type: 'tbvs', lb: t.ten, sub: [t.pl, t.ma].filter(Boolean).join(' · '), pr: curPerms.canSeeDealerPrice && t.giaTaiKho ? t.giaTaiKho : t.giaNY, raw: t });
  });
  keoList.forEach(k => {
    if (normVN(`keo ${k.ten} ${k.ma}`).includes(q)) hits.push({ type: 'keo', lb: k.ten, sub: `${k.ma} · ${k.qc}`, pr: curPerms.canSeeDealerPrice && k.khoTu50 ? k.khoTu50 : k.giaNY, raw: k });
  });
  ronList.forEach(r => {
    if (normVN(`ron ${r.sp} ${r.maMau} ${r.qc}`).includes(q)) hits.push({ type: 'ron', lb: r.ten, sub: r.maMau, pr: curPerms.canSeeDealerPrice && r.khoTu50 ? r.khoTu50 : r.giaNY, raw: r });
  });
  sonList.forEach(s => {
    if (normVN(`son ${s.pl} ${s.dong} ${s.ten} ${s.base} ${s.ma} ${s.qc}`).includes(q)) {
      const lb = s.base ? `${s.ten} (${s.base})` : s.ten;
      hits.push({ type: 'son', lb, sub: [s.pl, s.ma, s.qc].filter(Boolean).join(' · '), pr: (curPerms.canSeeDealerPrice && s.giaC1) ? s.giaC1 : (s.giaNY || s.giaC1), raw: s });
    }
  });

  window._znHits = hits.slice(0, 18);
  el('zn-ls').innerHTML = window._znHits.length ? window._znHits.map((h, i) => `
    <div style="padding:10px;border-bottom:1px solid var(--line);cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:8px" onclick="pickQuick(${i})">
      <div><b>${esc(h.lb)}</b> ${h.promo ? '<span style="font-size:11px;background:var(--brand);color:#fff;padding:1px 6px;border-radius:4px;font-weight:700">GIÁ TỐT</span>' : ''}<div style="font-size:12.5px;color:var(--ink-3)">${esc(h.sub)}</div></div>
      <b style="color:var(--brand);white-space:nowrap">${fmt(h.pr)}</b>
    </div>`).join('') : '<div style="padding:12px;color:var(--ink-3);font-size:13.5px">Không tìm thấy sản phẩm phù hợp.</div>';
}

function pickQuick(i) {
  const h = window._znHits[i];
  if (!h) return;
  curSelectedPrice = 0;
  el('zn-tx').value = buildZaloText(h.type, h.raw, 0);
  el('zn-pv').style.display = 'block';
}

// ============================================================================
// ĐẾM BADGE & ĐÓNG MODAL & KHỞI CHẠY TỨC THÌ
// ============================================================================
function updCounts() {
  const gaN = gioAnh.length;
  const ordN = cart.length;
  const saleN = products.filter(p => p.hasPromo).length;
  el('cnt-gach').textContent = products.length;
  el('cnt-ngoi').textContent = ngoiList.length;
  el('cnt-kinh').textContent = kinhList.length;
  el('cnt-gachbong').textContent = gachBongList.length;
  el('cnt-tbvs').textContent = tbvsList.length;
  el('cnt-keo').textContent = keoList.length;
  el('cnt-ron').textContent = ronList.length;
  el('cnt-son').textContent = sonList.length;
  el('cnt-sale').textContent = saleN;
  el('cnt-fav').textContent = favSet.size;
  el('cnt-ord').textContent = ordN;
  el('hero-ga-cnt').textContent = gaN;

  const setBadge = (id, n) => { const e = el(id); if (e) { e.textContent = n; e.classList.toggle('show', n > 0); } };
  setBadge('top-ga-bg', gaN);
  setBadge('top-ord-bg', ordN);
  setBadge('bn-ord-bg', ordN);

  el('ga-fab-cnt').textContent = gaN;
  el('ga-fab').classList.toggle('show', gaN > 0);
}

function closeModals() {
  ['bd', 'dp', 'ga-sheet', 'pv-modal', 'zn-modal'].forEach(id => el(id)?.classList.remove('open'));
}

document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    if (authToken) { e.preventDefault(); openQuickSearch(); }
  }
  if (e.key === 'Escape') { closeModals(); closeLightbox(); }
});

// Khởi động ĐỒNG TÂM BÁO GIÁ V2.1 (mở tức thì từ cache, đồng bộ ngầm sau khi vẽ xong khung)
hydrateIcons();
updCounts();
if (authToken) {
  enterApp();
  const hasCache = hydrateFromCache();
  if (hasCache) {
    // Đã hiện đủ 8 ngành hàng tức thì -> đồng bộ ngầm sau khi trang tải xong
    window.addEventListener('load', () => setTimeout(() => loadData(false), 600), { once: true });
  } else {
    loadData(false);
  }
} else {
  showLogin('');
}
