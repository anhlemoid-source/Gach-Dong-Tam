// ============================================================================
// ĐỒNG TÂM ATELIER SALES SUITE v8.1 — APPLICATION LOGIC (app.js)
// ============================================================================

const API_URL = 'https://script.google.com/macros/s/AKfycbwpwJGYPM6i4UimJ_Ne8GBHl9nCL3bmHohJDlVc2q9a3z5ugecAQaiUBXrOHXoJdQdW/exec';

// ============================================================================
// BỘ ICON ĐƠN GIẢN SANG TRỌNG (THIN-STROKE 1.4px — ĐỒNG NHẤT TOÀN APP)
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
  bag:        '<path d="M6 8h12l1 12H5L6 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  logout:     '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5M21 12H9"/>',
  menu:       '<path d="M4 7h16M4 12h16M4 17h16"/>',
  user:       '<circle cx="12" cy="8" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  lock:       '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  key:        '<circle cx="8" cy="14" r="3.5"/><path d="M11 11.5 19.5 3M16.5 6l2.5 2.5M14 8.5l2 2"/>',
  shield:     '<path d="M12 3 4.5 6v6c0 5 3.4 8.2 7.5 9.5 4.1-1.3 7.5-4.5 7.5-9.5V6L12 3Z"/><path d="m9.2 12 2 2 4-4"/>',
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
  document.querySelectorAll('[data-ic]').forEach(el => {
    const name = el.getAttribute('data-ic');
    el.innerHTML = ic(name, el.getAttribute('data-ic-cls') || '');
  });
}

// ============================================================================
// TRẠNG THÁI ỨNG DỤNG
// ============================================================================
const el = id => document.getElementById(id);
let authToken = localStorage.getItem('dt_v8_token') || '';
let curUser = null;
let curPerms = { canSeeStock: false, canSeeDealerPrice: false, canSeeLogs: false, roleLabel: '' };
let lastStockUpdate = '';

let products = [];
let ngoiList = [];
let kinhList = [];

let cart = JSON.parse(localStorage.getItem('dt_v8_cart') || '[]');
let gioAnh = JSON.parse(localStorage.getItem('dt_v8_ga') || '[]');
let favSet = new Set(JSON.parse(localStorage.getItem('dt_v8_fav') || '[]'));

let gaMode = localStorage.getItem('dt_v8_gamode') || 'le';
let gaQual = localStorage.getItem('dt_v8_gaqual') || 'std';
let consultantSig = localStorage.getItem('dt_v8_sig') || '';

let curNganh = 'all';
let curSize = 'all';
let onlyImg = false;
let onlyFav = false;
let stockFilter = 'all'; // 'all' | 'in' | 'bulk50'
let curPage = 0;
const PAGE_SIZE = 36;

let curItem = null; // { type: 'gach'|'ngoi'|'kinh', raw }
let dpUnit = 'm2';
let adminLogsCache = null;
let adminSubTab = 'exp';

// ============================================================================
// TIỆN ÍCH CHUNG
// ============================================================================
function toast(msg) {
  const t = el('toast');
  t.textContent = msg;
  t.style.display = 'block';
  clearTimeout(t._tm);
  t._tm = setTimeout(() => { t.style.display = 'none'; }, 2500);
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

function getDeviceInfo() {
  const ua = navigator.userAgent || '';
  const isMob = /Mobi|Android|iPhone|iPad/i.test(ua);
  const os = /iPhone|iPad/i.test(ua) ? 'iOS' : /Android/i.test(ua) ? 'Android' : /Windows/i.test(ua) ? 'Windows' : /Mac/i.test(ua) ? 'macOS' : 'Khác';
  return (isMob ? 'Mobile' : 'Desktop') + ' · ' + os;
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

function copyText(txt, msg) {
  navigator.clipboard.writeText(txt).then(() => toast(msg || 'Đã sao chép!')).catch(() => toast('Không thể sao chép tự động.'));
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
      // Tự điền chữ ký tư vấn theo tài khoản đang đăng nhập nếu chưa có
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
    errBox.textContent = 'Không kết nối được máy chủ Google Apps Script. Hãy kiểm tra triển khai WebAPI_v8.gs.';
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
  curUser = null;
  products = []; ngoiList = []; kinhList = [];
  showLogin('');
  try { await apiPost({ action: 'logout', token: tk }); } catch (e) {}
}

function applyRoleUI() {
  if (!curUser) return;
  const chip = el('role-chip');
  chip.className = 'role-chip ' + (curPerms.role === 'ADMIN' ? 'is-admin' : curPerms.role === 'KINH_DOANH' ? 'is-sales' : 'is-dealer');
  el('role-chip-text').textContent = `${curUser.fullName} · ${curPerms.roleLabel}`;

  el('hero-role-eyebrow').textContent = `QUYỀN TRUY CẬP: ${curPerms.roleLabel.toUpperCase()}`;
  el('hero-greeting').textContent = `Xin chào, ${curUser.fullName}`;
  el('hero-sub').textContent = curPerms.canSeeStock
    ? 'Toàn quyền tra cứu giá bán, giá đại lý, tồn kho 3 kho SAP & xuất báo giá hình ảnh.'
    : 'Tra cứu bảng giá áp dụng, quy đổi số thùng & xuất hình ảnh báo giá khách hàng.';

  el('f-stock').style.display = curPerms.canSeeStock ? 'inline-flex' : 'none';
  el('sb-admin').style.display = curPerms.canSeeLogs ? 'flex' : 'none';
  el('gm-dl').style.display = curPerms.canSeeDealerPrice ? 'block' : 'none';
  if (!curPerms.canSeeDealerPrice) gaMode = 'le';
  el('ga-sig').value = consultantSig || (curUser.fullName + (curUser.phone ? ' · ' + curUser.phone : ''));
  syncGaOpts();
}

// ============================================================================
// TẢI DỮ LIỆU TỪ WEBAPI_V8
// ============================================================================
async function loadData(showMsg) {
  if (!authToken) { showLogin(''); return; }
  el('sync-status').textContent = 'Đang đồng bộ dữ liệu...';
  try {
    const res = await apiPost({ action: 'getData', token: authToken });
    if (res.status === 'UNAUTHORIZED') {
      authToken = '';
      localStorage.removeItem('dt_v8_token');
      showLogin('Phiên đăng nhập đã hết hạn hoặc tài khoản bị tạm khóa.');
      return;
    }
    if (res.status !== 'OK') throw new Error(res.message || 'Lỗi tải dữ liệu');

    curUser = res.user;
    curPerms = res.permissions;
    lastStockUpdate = res.lastStockUpdate || '';
    applyRoleUI();

    products = (res.San_Pham || []).map(r => {
      const ma = String(pickField(r, ['Ma_Gach', 'Ma_SP'])).trim();
      if (!ma) return null;
      const m2 = num(pickField(r, ['M2_Moi_Thung'])) || 1;
      const giaM2 = num(pickField(r, ['Gia_Niem_Yet_M2']));
      const giaTh = num(pickField(r, ['Gia_Niem_Yet_Thung'])) || (giaM2 > 0 ? Math.round(giaM2 * m2) : 0);
      const giaKC = num(pickField(r, ['Gia_Khuyen_Mai_KC', 'Gia_Khuyen_Mai_M2']));
      const giaND = num(pickField(r, ['Gia_Khuyen_Mai_Nha_Dep']));
      const giaKM = [giaKC, giaND].filter(x => x > 0).reduce((a, b) => Math.min(a, b), 0) || (giaKC || giaND || 0);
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
        img: String(pickField(r, ['Link_Anh'])).trim(),
        face: String(pickField(r, ['So_Face', 'So_face', 'SO_FACE'])).trim(),
        faceLabel: fmtFace(pickField(r, ['So_Face', 'So_face', 'SO_FACE'])),
        tonKho: hasStockCol ? num(r.Ton_Kho) : null,
        capNhatTon: curPerms.canSeeStock ? String(r.Cap_Nhat_Ton || '').trim() : '',
        tinhTrangSX: curPerms.canSeeStock ? String(pickField(r, ['San_Xuat', 'Tinh_Trang_San_Xuat'])).trim() : '',
        tag: String(pickField(r, ['Nhan', 'Tag', 'Ghi_Chu'])).trim()
      };
    }).filter(Boolean);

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
        img: String(pickField(r, ['Link_Anh'])).trim(),
        tonKho: (curPerms.canSeeStock && r.Ton_Kho !== undefined && r.Ton_Kho !== '') ? num(r.Ton_Kho) : null
      };
    }).filter(Boolean);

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
        img: String(pickField(r, ['Link_Anh'])).trim(),
        tonKho: (curPerms.canSeeStock && r.Ton_Kho !== undefined && r.Ton_Kho !== '') ? num(r.Ton_Kho) : null
      };
    }).filter(Boolean);

    const stockNote = curPerms.canSeeStock && lastStockUpdate ? ` · Kho SAP: ${lastStockUpdate}` : '';
    el('sync-status').textContent = `${products.length} gạch · ${ngoiList.length} ngói · ${kinhList.length} kính${stockNote}`;
    if (curPerms.canSeeStock && lastStockUpdate) {
      el('stock-ts-meta').style.display = 'inline';
      el('stock-ts-meta').textContent = `Cập nhật kho SAP: ${lastStockUpdate}`;
    } else {
      el('stock-ts-meta').style.display = 'none';
    }

    buildHome();
    buildSizeOptions();
    renderGach();
    renderNgoi();
    renderKinh();
    renderSale();
    updCounts();
    if (showMsg) toast('Đã đồng bộ dữ liệu mới nhất!');
  } catch (e) {
    el('sync-status').textContent = 'Lỗi đồng bộ dữ liệu';
    toast('Không tải được dữ liệu: ' + e.message);
  }
}

// ============================================================================
// HIỂN THỊ TRANG CHỦ & ĐIỀU HƯỚNG
// ============================================================================
function buildHome() {
  const saleCnt = products.filter(p => p.giaKM > 0 && p.giaKM < p.giaM2).length;
  const inStockCnt = curPerms.canSeeStock ? products.filter(p => p.tonKho !== null && p.tonKho > 0).length : 0;

  const cards = [
    { label: 'Gạch Ceramic & Porcelain', val: products.length, sub: 'Đầy đủ quy cách', icon: 'tile', fn: "goGach('all','all')" },
    { label: 'Ngói màu Đồng Tâm', val: ngoiList.length, sub: 'Titan · Alpha · Phụ kiện', icon: 'roof', fn: "swTab('ngoi')" },
    { label: 'Gạch kính lấy sáng', val: kinhList.length, sub: '19×19×9.5 cm', icon: 'glassblock', fn: "swTab('kinh')" },
    { label: 'Sản phẩm Giá tốt', val: saleCnt, sub: 'Chương trình đang hiệu lực', icon: 'tag', fn: "swTab('sale')" }
  ];
  if (curPerms.canSeeStock) {
    cards.push({ label: 'Sẵn hàng tại 3 kho', val: inStockCnt, sub: lastStockUpdate ? `SAP ${lastStockUpdate}` : 'Long An · Tân Kiên · BD', icon: 'box', fn: "openInStockOnly()" });
  }

  el('home-kpis').innerHTML = cards.map(c => `
    <div class="kpi-card" onclick="${c.fn}">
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
  el('sz-select').innerHTML = '<option value="all">Mọi kích thước</option>' +
    sizes.map(s => `<option value="${esc(s)}">${esc(s)}</option>`).join('');
}

function swTab(t) {
  document.querySelectorAll('.tc').forEach(x => x.classList.remove('on'));
  const target = el('tab-' + t);
  if (target) target.classList.add('on');

  document.querySelectorAll('.sb-item').forEach(x => x.classList.remove('on'));
  el('sb-' + t)?.classList.add('on');
  ['home', 'gach', 'ngoi', 'sale', 'order'].forEach(k => el('bn-' + k)?.classList.toggle('on', k === t));

  el('sidebar').classList.remove('open');
  if (t === 'order') renderOrder();
  if (t === 'admin') loadAdminLogs();
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function toggleSidebar() { el('sidebar').classList.toggle('open'); }

function goGach(nganh, size) {
  curNganh = nganh;
  curSize = size;
  onlyFav = false;
  curPage = 0;
  el('sz-select').value = size;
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
    toast('Đang lọc các dòng sản phẩm thế hệ mới');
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
  toast(`Ngành "${name}" sẵn sàng mở rộng khi bạn thêm tab tương ứng trong Google Sheets.`);
}

// ============================================================================
// RENDER SẢN PHẨM (GẠCH, NGÓI, KÍNH, SALE)
// ============================================================================
function setNganh(n) { curNganh = n; curPage = 0; syncFilters(); renderGach(); }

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
  el('f-img').classList.toggle('on', onlyImg);
  el('f-fav').classList.toggle('on', onlyFav);

  const fs = el('f-stock');
  fs.classList.toggle('on-green', stockFilter !== 'all');
  el('f-stock-lbl').textContent = stockFilter === 'all' ? 'Tồn kho: Tất cả' :
                                  stockFilter === 'in' ? 'Chỉ hàng còn kho' : 'Sẵn ≥ 50 thùng';
}

function stockBadgeHTML(tonKho) {
  if (!curPerms.canSeeStock || tonKho === null || tonKho === undefined) return '';
  if (tonKho <= 0) return '<div class="stock-pill stock-out"><span class="dot"></span>Hết kho</div>';
  if (tonKho <= 20) return `<div class="stock-pill stock-low"><span class="dot"></span>Còn ít · ${Math.round(tonKho)} TH</div>`;
  return `<div class="stock-pill stock-ok"><span class="dot"></span>Còn ${Math.round(tonKho).toLocaleString('vi-VN')} TH</div>`;
}

function bestUnitPrice(p) {
  if (curPerms.canSeeDealerPrice && p.giaTaiKho > 0) return p.giaTaiKho;
  if (p.giaKM > 0 && p.giaKM < p.giaM2) return p.giaKM;
  return p.giaM2;
}

function gachCardHTML(p) {
  const hasKM = p.giaKM > 0 && p.giaKM < p.giaM2;
  const picked = gioAnh.some(x => x.id === 'gach:' + p.ma);
  const faved = favSet.has(p.ma);

  let priceBlock = '';
  if (curPerms.canSeeDealerPrice && (p.giaTaiKho > 0 || p.giaDiGiao > 0)) {
    priceBlock = `
      <div class="p-price-brand">${fmt(p.giaTaiKho || p.giaDiGiao)} <span style="font-size:11px;font-weight:500;color:var(--ink-3)">/m² kho</span></div>
      <div class="p-price-sub">
        <span>Giao: <b>${fmt(p.giaDiGiao)}</b></span>
        <span>NY: ${fmt(p.giaM2)}</span>
      </div>`;
  } else if (hasKM) {
    priceBlock = `
      <div class="p-price-brand"><span class="strike">${fmt(p.giaM2)}</span>${fmt(p.giaKM)} /m²</div>`;
  } else {
    priceBlock = `<div class="p-price-main">${fmt(p.giaM2)} <span style="font-size:11px;font-weight:400;color:var(--ink-3)">/m²</span></div>`;
  }

  return `
    <div class="p-card" onclick="openDetail('gach','${esc(p.ma)}')">
      <div class="p-img">
        ${(p.kt || p.faceLabel) ? `<span class="tag-sz">${esc([p.kt ? p.kt.replace(' cm', '') : '', p.faceLabel].filter(Boolean).join(' · '))}</span>` : ''}
        ${hasKM ? '<span class="tag-sale">Giá tốt</span>' : ''}
        <div class="card-act-row">
          <button class="mini-fab ${faved ? 'faved' : ''}" title="Ghim mẫu" onclick="toggleFav(event,'${esc(p.ma)}')">${ic('star', 'ic-sm')}</button>
          <button class="mini-fab ${picked ? 'picked' : ''}" title="Thêm vào Giỏ ảnh" onclick="togglePick(event,'gach','${esc(p.ma)}')">${ic(picked ? 'check' : 'gallery', 'ic-sm')}</button>
        </div>
        ${p.img
          ? `<img src="${esc(DT_EXPORT.lhUrl(p.img, 540))}" loading="lazy" alt="${esc(p.ma)}" onerror="this.outerHTML='<div class=no-img>Chưa có ảnh</div>'">`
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
            <button class="mini-fab ${picked ? 'picked' : ''}" onclick="togglePick(event,'ngoi','${esc(n.id)}')">${ic(picked ? 'check' : 'gallery', 'ic-sm')}</button>
          </div>
          ${n.img ? `<img src="${esc(DT_EXPORT.lhUrl(n.img, 540))}" loading="lazy" alt="${esc(n.ten)}">` : `<div class="no-img">${ic('roof')}<span>${esc(n.ma)}</span></div>`}
        </div>
        <div class="p-body">
          <div class="p-code">${esc(n.ten)}</div>
          <div class="p-desc">${esc(n.qc)} · ${n.vt} viên/thùng</div>
          ${stockBadgeHTML(n.tonKho)}
          <div class="p-price-box">
            <div class="p-price-brand">${fmt(n.gv)} <span style="font-size:11px;font-weight:400;color:var(--ink-3)">/viên</span></div>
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
            <button class="mini-fab ${picked ? 'picked' : ''}" onclick="togglePick(event,'kinh','${esc(k.id)}')">${ic(picked ? 'check' : 'gallery', 'ic-sm')}</button>
          </div>
          ${k.img ? `<img src="${esc(DT_EXPORT.lhUrl(k.img, 540))}" loading="lazy" alt="${esc(k.ten)}">` : `<div class="no-img">${ic('glassblock')}<span>${esc(k.ma)}</span></div>`}
        </div>
        <div class="p-body">
          <div class="p-code">${esc(k.ten)}</div>
          <div class="p-desc">${k.vt} viên/thùng</div>
          ${stockBadgeHTML(k.tonKho)}
          <div class="p-price-box">
            <div class="p-price-brand">${fmt(k.gt)} <span style="font-size:11px;font-weight:400;color:var(--ink-3)">/thùng</span></div>
            <div class="p-price-sub"><span>Viên: ${fmt(k.gv)}</span>${curPerms.canSeeDealerPrice && k.giaTaiKho > 0 ? `<span>ĐL: <b>${fmt(k.giaTaiKho)}</b></span>` : ''}</div>
          </div>
        </div>
      </div>`;
  }).join('') : '<div class="panel" style="grid-column:1/-1;text-align:center;color:var(--ink-3)">Chưa có dữ liệu gạch kính.</div>';
}

function renderSale() {
  const q = normVN(el('ssq').value.trim());
  const list = products.filter(p => (p.giaKM > 0 && p.giaKM < p.giaM2) && (!q || normVN(`${p.ma} ${p.bm} ${p.kt}`).includes(q)));
  el('scount').textContent = `Có ${list.length} mã đang áp dụng giá tốt / khuyến mãi`;
  el('slist').innerHTML = list.length ? list.map(gachCardHTML).join('') : '<div class="panel" style="grid-column:1/-1;text-align:center;color:var(--ink-3)">Hiện chưa có mã khuyến mãi khớp tìm kiếm.</div>';
}

// ============================================================================
// CHI TIẾT SẢN PHẨM & MÁY TÍNH QUY ĐỔI
// ============================================================================
function findRaw(type, key) {
  if (type === 'gach') return products.find(p => p.ma === key);
  if (type === 'ngoi') return ngoiList.find(n => n.id === key || n.ma === key);
  return kinhList.find(k => k.id === key || k.ma === key);
}

function openDetail(type, key) {
  const raw = findRaw(type, key);
  if (!raw) return;
  curItem = { type, raw };

  if (type === 'gach') {
    el('dp-ma').textContent = raw.ma;
    el('dp-sub').textContent = [raw.kt, raw.nh, raw.faceLabel, raw.bm, raw.qc, raw.cn, raw.sap ? 'SAP: ' + raw.sap : ''].filter(Boolean).join(' · ');
    el('dp-unit-seg').style.display = 'grid';
    el('dp-room-box').style.display = 'block';
    setUnit('m2');
  } else if (type === 'ngoi') {
    el('dp-ma').textContent = raw.ten;
    el('dp-sub').textContent = `${raw.pl} · ${raw.qc} · ${raw.vt} viên/thùng`;
    el('dp-unit-seg').style.display = 'none';
    el('dp-room-box').style.display = 'none';
    el('dp-ul').textContent = 'viên';
    el('dp-q').value = 100;
  } else {
    el('dp-ma').textContent = raw.ten;
    el('dp-sub').textContent = `${raw.qc} · ${raw.vt} viên/thùng`;
    el('dp-unit-seg').style.display = 'none';
    el('dp-room-box').style.display = 'none';
    el('dp-ul').textContent = 'thùng';
    el('dp-q').value = 10;
  }

  if (raw.img) {
    el('dp-iw').style.display = 'flex';
    el('dp-img').src = DT_EXPORT.lhUrl(raw.img, 960);
  } else {
    el('dp-iw').style.display = 'none';
  }

  // Hiển thị tồn kho SAP (CHỈ khi canSeeStock === true)
  if (curPerms.canSeeStock && raw.tonKho !== null && raw.tonKho !== undefined) {
    el('dp-stock-bar').style.display = 'block';
    const extra = [raw.tinhTrangSX, raw.capNhatTon ? 'Cập nhật: ' + raw.capNhatTon : ''].filter(Boolean).join(' · ');
    el('dp-stock-bar').innerHTML = `${stockBadgeHTML(raw.tonKho)} <span style="font-size:11.5px;color:var(--ink-3);margin-left:6px">${esc(extra)}</span>`;
  } else {
    el('dp-stock-bar').style.display = 'none';
  }

  // Lưới giá thích ứng vai trò
  const tiles = [];
  if (type === 'gach') {
    tiles.push({ l: 'Giá niêm yết / m²', v: fmt(raw.giaM2), c: '' });
    tiles.push({ l: 'Giá niêm yết / thùng', v: fmt(raw.giaTh), c: '' });
    if (raw.giaKM > 0 && raw.giaKM < raw.giaM2) tiles.push({ l: 'Giá khuyến mãi / m²', v: fmt(raw.giaKM), c: 'hl' });
    if (curPerms.canSeeDealerPrice) {
      if (raw.giaTaiKho > 0) tiles.push({ l: 'Đại lý Nhận tại kho / m²', v: fmt(raw.giaTaiKho), c: 'hl' });
      if (raw.giaDiGiao > 0) tiles.push({ l: 'Đại lý Đi giao / m²', v: fmt(raw.giaDiGiao), c: 'dl' });
    }
  } else if (type === 'ngoi') {
    tiles.push({ l: 'Niêm yết / viên', v: fmt(raw.gv), c: 'hl' });
    tiles.push({ l: 'Niêm yết / thùng', v: fmt(raw.gt), c: '' });
    if (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) tiles.push({ l: 'Đại lý Nhận kho', v: fmt(raw.giaTaiKho), c: 'dl' });
    if (curPerms.canSeeDealerPrice && raw.giaDiGiao > 0) tiles.push({ l: 'Đại lý Đi giao', v: fmt(raw.giaDiGiao), c: 'dl' });
  } else {
    tiles.push({ l: 'Niêm yết / thùng', v: fmt(raw.gt), c: 'hl' });
    tiles.push({ l: 'Niêm yết / viên', v: fmt(raw.gv), c: '' });
    if (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) tiles.push({ l: 'Đại lý Nhận kho', v: fmt(raw.giaTaiKho), c: 'dl' });
    if (curPerms.canSeeDealerPrice && raw.giaDiGiao > 0) tiles.push({ l: 'Đại lý Đi giao', v: fmt(raw.giaDiGiao), c: 'dl' });
  }
  el('dp-prices').innerHTML = tiles.map(t => `<div class="p-tile ${t.c}"><span>${esc(t.l)}</span><b>${t.v}</b></div>`).join('');

  el('rm-d').value = ''; el('rm-r').value = '';
  calcDetail();
  el('bd').classList.add('open');
  el('dp').classList.add('open');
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
  const step = curItem.type === 'gach' ? (dpUnit === 'm2' ? 5 : 1) : (curItem.type === 'ngoi' ? 10 : 5);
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

  if (type === 'gach') {
    const th = dpUnit === 'm2' ? Math.ceil(q / raw.m2) : Math.ceil(q);
    const m2 = +(th * raw.m2).toFixed(2);
    const dg = bestUnitPrice(raw);
    const kgTxt = raw.kg > 0 ? ` · <b>${Math.round(th * raw.kg).toLocaleString('vi-VN')} kg</b>` : '';
    el('dp-cv').innerHTML = `Quy đổi: <b>${th} thùng</b> (~ <b>${m2} m²</b>)${kgTxt}<br>Tạm tính (${fmt(dg)}/m²): <b style="color:var(--brand)">${fmt(m2 * dg)}</b>`;
    if (curPerms.canSeeStock && raw.tonKho !== null && th > raw.tonKho) {
      warn.style.display = 'block';
      warn.textContent = `Cảnh báo tồn kho: Khách cần ${th} thùng nhưng tổng 3 kho hiện còn ${Math.round(raw.tonKho)} thùng.`;
    }
  } else if (type === 'ngoi') {
    const th = Math.ceil(q / raw.vt);
    const dg = (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) ? raw.giaTaiKho : raw.gv;
    el('dp-cv').innerHTML = `Số lượng: <b>${Math.round(q)} viên</b> (~ ${th} thùng)<br>Tạm tính: <b style="color:var(--brand)">${fmt(q * dg)}</b>`;
  } else {
    const dg = (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) ? raw.giaTaiKho : raw.gt;
    el('dp-cv').innerHTML = `Số lượng: <b>${Math.round(q)} thùng</b> (${Math.round(q) * raw.vt} viên)<br>Tạm tính: <b style="color:var(--brand)">${fmt(q * dg)}</b>`;
  }
}

function zoomCurrentImg() {
  if (!curItem || !curItem.raw.img) return;
  el('lb-img').src = DT_EXPORT.lhUrl(curItem.raw.img, 1800);
  el('lb').classList.add('open');
}

function buildZaloText(type, raw, qtyVal) {
  if (type === 'gach') {
    const lines = [
      'BÁO GIÁ GẠCH ĐỒNG TÂM (Đã gồm VAT)',
      `• Mã sản phẩm: ${raw.ma} (${raw.kt}${raw.nh ? ' · ' + raw.nh : ''})`,
      raw.faceLabel ? `• Số mặt vân: ${raw.faceLabel}` : '',
      raw.bm ? `• Bề mặt: ${raw.bm}` : '',
      raw.qc ? `• Quy cách: ${raw.qc}${raw.cn ? ' (' + raw.cn + ')' : ''}` : '',
      `• Giá niêm yết: ${fmt(raw.giaM2)}/m² (${fmt(raw.giaTh)}/thùng)`
    ].filter(Boolean);
    if (raw.giaKM > 0 && raw.giaKM < raw.giaM2) lines.push(`• Giá khuyến mãi: ${fmt(raw.giaKM)}/m²`);
    if (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) lines.push(`• Giá nhận tại kho: ${fmt(raw.giaTaiKho)}/m²`);
    if (curPerms.canSeeDealerPrice && raw.giaDiGiao > 0) lines.push(`• Giá đi giao: ${fmt(raw.giaDiGiao)}/m²`);
    if (qtyVal > 0) {
      const m2 = +(qtyVal * raw.m2).toFixed(2);
      const dg = bestUnitPrice(raw);
      lines.push(`• Dự kiến: ${qtyVal} thùng (${m2} m²) → ${fmt(m2 * dg)}`);
    }
    return lines.join('\n');
  }
  if (type === 'ngoi') {
    return `BÁO GIÁ NGÓI MÀU ĐỒNG TÂM\n• Sản phẩm: ${raw.ten}\n• Quy cách: ${raw.qc} (${raw.vt} viên/thùng)\n• Giá niêm yết: ${fmt(raw.gv)}/viên (${fmt(raw.gt)}/thùng)`;
  }
  return `BÁO GIÁ GẠCH KÍNH ĐỒNG TÂM\n• Mã: ${raw.ten}\n• Quy cách: ${raw.qc} (${raw.vt} viên/thùng)\n• Giá niêm yết: ${fmt(raw.gt)}/thùng (${fmt(raw.gv)}/viên)`;
}

function copyCurrentZalo() {
  if (!curItem) return;
  const q = parseFloat(el('dp-q').value) || 0;
  const th = curItem.type === 'gach' ? (dpUnit === 'm2' ? Math.ceil(q / curItem.raw.m2) : Math.ceil(q)) : Math.round(q);
  copyText(buildZaloText(curItem.type, curItem.raw, th), 'Đã copy nội dung báo giá Zalo!');
}

// ============================================================================
// GIỎ ẢNH & XUẤT ẢNH KÈM GHI NHẬT KÝ + BÁO EMAIL TỰ ĐỘNG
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
      size: raw.pl, img: raw.img,
      specLine: `${raw.qc} · ${raw.vt} viên/thùng`,
      raw
    };
  }
  return {
    id: 'kinh:' + raw.id, type, key: raw.id, code: raw.ten,
    size: raw.qc, img: raw.img,
    specLine: `${raw.qc} · ${raw.vt} viên/thùng`,
    raw
  };
}

function togglePick(ev, type, key) {
  ev.stopPropagation();
  const id = type + ':' + key;
  const idx = gioAnh.findIndex(x => x.id === id);
  if (idx >= 0) {
    gioAnh.splice(idx, 1);
    toast('Đã bỏ khỏi Giỏ ảnh');
  } else {
    if (gioAnh.length >= 10) return toast('Giỏ ảnh tối đa 10 mẫu mỗi đợt.');
    const raw = findRaw(type, key);
    if (!raw || !raw.img) return toast('Sản phẩm này chưa có ảnh để xuất.');
    gioAnh.push({ id, type, key });
    toast('Đã thêm vào Giỏ ảnh');
  }
  localStorage.setItem('dt_v8_ga', JSON.stringify(gioAnh));
  updCounts();
  renderGach(); renderNgoi(); renderKinh();
}

function toggleFav(ev, ma) {
  ev.stopPropagation();
  if (favSet.has(ma)) favSet.delete(ma);
  else favSet.add(ma);
  localStorage.setItem('dt_v8_fav', JSON.stringify([...favSet]));
  updCounts();
  renderGach();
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
    listEl.innerHTML = '<div style="text-align:center;padding:30px 10px;color:var(--ink-3)">Chưa chọn mẫu ảnh nào.<br>Bấm biểu tượng khung ảnh ở góc trên phải mỗi thẻ gạch để thêm vào đây.</div>';
    el('ga-opts').style.display = 'none';
    el('ga-foot').style.display = 'none';
    return;
  }
  el('ga-opts').style.display = 'block';
  el('ga-foot').style.display = 'flex';
  listEl.innerHTML = items.map((it, i) => {
    const pText = gaMode === 'dl' && curPerms.canSeeDealerPrice
      ? (it.raw.giaTaiKho > 0 ? `Kho: ${fmt(it.raw.giaTaiKho)} · Giao: ${fmt(it.raw.giaDiGiao)}` : `NY: ${fmt(it.raw.giaM2 || it.raw.gv || it.raw.gt)}`)
      : `Niêm yết: ${fmt(it.raw.giaM2 || it.raw.gv || it.raw.gt)}`;
    return `
      <div class="ga-item">
        <img class="ga-thumb" src="${esc(DT_EXPORT.lhUrl(it.img, 180))}" alt=""/>
        <div class="ga-info">
          <b>${esc(it.code)}</b>
          <span>${esc(pText)}</span>
        </div>
        <button class="btn-ghost" onclick="removeGa(${i})">${ic('close', 'ic-sm')}</button>
      </div>`;
  }).join('');
}

function removeGa(i) {
  gioAnh.splice(i, 1);
  localStorage.setItem('dt_v8_ga', JSON.stringify(gioAnh));
  updCounts(); renderGaList(); renderGach();
}

function clearGioAnh() {
  gioAnh = [];
  localStorage.setItem('dt_v8_ga', '[]');
  updCounts(); renderGaList(); renderGach();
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
  el('gm-le').classList.toggle('on', gaMode === 'le');
  el('gm-dl').classList.toggle('on-brand', gaMode === 'dl');
  el('gq-fast').classList.toggle('on', gaQual === 'fast');
  el('gq-std').classList.toggle('on', gaQual === 'std');
  el('gq-raw').classList.toggle('on', gaQual === 'raw');
}

function sendExportAudit(auditPayload) {
  // Gửi ngầm về WebAPI_v8.gs -> Ghi Nhat_Ky_Xuat_Anh + Gửi Email báo quản trị
  apiPost({
    action: 'logExport',
    token: authToken,
    ...auditPayload,
    device: getDeviceInfo()
  }).then(r => {
    if (r && r.status === 'OK') {
      el('pv-sub').textContent = r.emailSent
        ? 'Đã ghi nhật ký vào Google Sheets & gửi email báo quản trị.'
        : 'Đã ghi nhật ký xuất ảnh vào Google Sheets.';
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
  if (!items.length) return toast('Giỏ ảnh đang trống.');
  await executeExport(items, noPrice);
}

async function executeExport(items, noPrice) {
  toast(`Đang tạo ${items.length} ảnh báo giá chuẩn Atelier...`);
  try {
    const out = await DT_EXPORT.run(items, {
      mode: curPerms.canSeeDealerPrice ? gaMode : 'le',
      quality: gaQual,
      signature: consultantSig,
      noPrice: Boolean(noPrice)
    }, sendExportAudit);

    closeModals();
    el('pv-title').textContent = `Đã tạo ${out.length} ảnh báo giá`;
    el('pv-sub').textContent = 'Đang đồng bộ nhật ký & thông báo email...';
    el('pv-grid').innerHTML = out.map((o, i) => `
      <div class="pv-card">
        <img src="${o.url}" alt="${esc(o.name)}"/>
        <div class="pv-act">
          <button class="btn-outline" onclick="copyReadyImg(${i})">Copy ảnh</button>
          <button class="btn-primary" onclick="downloadReadyImg(${i})">Tải về</button>
        </div>
      </div>`).join('');

    const files = DT_EXPORT.getReadyFiles();
    const canShare = Boolean(navigator.canShare && navigator.canShare({ files }));
    el('btn-native-share').style.display = canShare ? 'inline-flex' : 'none';

    el('bd').classList.add('open');
    el('pv-modal').classList.add('open');
  } catch (e) {
    toast(e.message || 'Lỗi tạo ảnh.');
  }
}

async function triggerNativeShare() {
  const files = DT_EXPORT.getReadyFiles();
  if (!files.length) return;
  try {
    await navigator.share({ files, title: 'Báo giá Đồng Tâm' });
  } catch (e) {}
}

async function copyReadyImg(i) {
  const files = DT_EXPORT.getReadyFiles();
  if (!files[i]) return;
  try {
    const img = new Image();
    img.src = DT_EXPORT.getReadyUrls()[i];
    await img.decode();
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext('2d').drawImage(img, 0, 0);
    const pngBlob = await new Promise(r => c.toBlob(r, 'image/png'));
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
    toast('Đã copy ảnh! Dán (Ctrl+V) thẳng vào Zalo PC.');
  } catch (e) {
    toast('Trình duyệt không hỗ trợ copy ảnh, hãy bấm "Tải về".');
  }
}

function downloadReadyImg(i) {
  const urls = DT_EXPORT.getReadyUrls();
  const files = DT_EXPORT.getReadyFiles();
  if (!urls[i]) return;
  const a = document.createElement('a');
  a.href = urls[i];
  a.download = files[i].name;
  a.click();
}

function downloadAllReady() {
  DT_EXPORT.getReadyUrls().forEach((_, i) => setTimeout(() => downloadReadyImg(i), i * 250));
}

// ============================================================================
// ĐƠN HÀNG, GỢI Ý XE TẢI & LƯU 2 CHIỀU VỀ SHEETS
// ============================================================================
function addCurrentToOrder() {
  if (!curItem) return;
  const { type, raw } = curItem;
  const q = Math.max(1, parseFloat(el('dp-q').value) || 1);
  if (type === 'gach') {
    const th = Math.max(1, dpUnit === 'm2' ? Math.ceil(q / raw.m2) : Math.ceil(q));
    const idx = cart.findIndex(c => c.type === 'gach' && c.ma === raw.ma);
    if (idx >= 0) cart[idx].qty += th;
    else cart.push({ type: 'gach', ma: raw.ma, ten: raw.ma, sub: raw.kt, unit: 'thùng', m2: raw.m2, kg: raw.kg, qty: th, gia: bestUnitPrice(raw) });
  } else if (type === 'ngoi') {
    const sl = Math.round(q);
    const dg = (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) ? raw.giaTaiKho : raw.gv;
    const idx = cart.findIndex(c => c.type === 'ngoi' && c.ma === raw.id);
    if (idx >= 0) cart[idx].qty += sl;
    else cart.push({ type: 'ngoi', ma: raw.id, ten: raw.ten, sub: raw.qc, unit: 'viên', m2: 1, kg: 0, qty: sl, gia: dg });
  } else {
    const sl = Math.round(q);
    const dg = (curPerms.canSeeDealerPrice && raw.giaTaiKho > 0) ? raw.giaTaiKho : raw.gt;
    const idx = cart.findIndex(c => c.type === 'kinh' && c.ma === raw.id);
    if (idx >= 0) cart[idx].qty += sl;
    else cart.push({ type: 'kinh', ma: raw.id, ten: raw.ten, sub: raw.qc, unit: 'thùng', m2: 1, kg: 0, qty: sl, gia: dg });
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
          <div><b>${esc(c.ten)}</b> <span style="font-size:11.5px;color:var(--ink-3)">${esc(c.sub)}</span></div>
          <button class="btn-ghost" style="color:var(--rose);padding:4px 8px" onclick="cart.splice(${i},1);saveCart();renderOrder()">Xóa</button>
        </div>
        <div style="display:grid;grid-template-columns:1fr 1.3fr;gap:8px;margin-bottom:6px">
          <div><label style="font-size:11px;color:var(--ink-3)">${lblQ}</label><input type="number" min="1" class="inp" value="${c.qty}" onchange="cart[${i}].qty=Math.max(1,Math.round(+this.value||1));saveCart();renderOrder()"/></div>
          <div><label style="font-size:11px;color:var(--ink-3)">${lblP}</label><input type="number" step="500" class="inp" value="${c.gia}" onchange="cart[${i}].gia=Math.max(0,+this.value||0);saveCart();renderOrder()"/></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:12.5px">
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
    if (res.status === 'OK') {
      toast(`Đã lưu đơn ${res.orderId} vào Google Sheets & gửi email!`);
    } else {
      toast(res.message || 'Không lưu được đơn.');
    }
  } catch (e) {
    toast('Lỗi kết nối khi lưu đơn.');
  } finally {
    btn.disabled = false;
    btn.innerHTML = ic('cloud') + ' Lưu đơn về Sheets';
  }
}

function copyOrderZalo() {
  const ten = el('d-ten').value.trim(), sdt = el('d-sdt').value.trim(), dc = el('d-dc').value.trim(), nt = el('d-note').value.trim();
  const lines = ['BẢNG BÁO GIÁ ĐỒNG TÂM (Đã gồm VAT)'];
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
    <div style="border-bottom:2px solid #8E1B22;padding-bottom:10px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:flex-end">
      <div><div style="font-size:11px;letter-spacing:2px;color:#C5A265;font-weight:700">ĐỒNG TÂM ATELIER</div><h2 style="color:#171615;margin-top:2px">BẢNG BÁO GIÁ SẢN PHẨM</h2></div>
      <div style="text-align:right;font-size:12px;color:#5C5850">Ngày lập: ${new Date().toLocaleDateString('vi-VN')}<br>Người lập: ${esc(curUser ? curUser.fullName : '')}</div>
    </div>
    <p><b>Khách hàng:</b> ${esc(ten)}${sdt ? ' · <b>SĐT:</b> ' + esc(sdt) : ''}</p>
    ${dc ? `<p><b>Địa chỉ giao hàng:</b> ${esc(dc)}</p>` : ''}
    <table><thead><tr><th>#</th><th>Sản phẩm</th><th>Số lượng</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead>
    <tbody>${rowsHtml}</tbody>
    <tfoot><tr><td colspan="4" style="text-align:right"><b>TỔNG CỘNG (ĐÃ GỒM VAT)</b></td><td><b style="color:#8E1B22">${fmt(tot)}</b></td></tr></tfoot></table>
    ${nt ? `<p style="margin-top:12px"><b>Ghi chú:</b> ${esc(nt)}</p>` : ''}`;
  window.print();
}

function exportOrderCSV() {
  const rows = [['STT', 'San_Pham', 'Quy_Cach', 'So_Luong', 'Don_Vi', 'Don_Gia', 'Thanh_Tien']];
  cart.forEach((c, i) => {
    const sl = c.type === 'gach' ? +(c.qty * c.m2).toFixed(2) : c.qty;
    rows.push([i + 1, c.ten, c.sub, sl, c.type === 'gach' ? 'm2' : c.unit, c.gia, Math.round(sl * c.gia)]);
  });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' }));
  a.download = `Bao_Gia_Dong_Tam_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
}

function clearOrder() {
  if (confirm('Xóa toàn bộ sản phẩm trong đơn báo giá?')) {
    cart = []; saveCart(); renderOrder();
  }
}

// ============================================================================
// TÌM NHANH ZALO (CTRL+K)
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
    if (normVN(`${p.ma} ${p.sap} ${p.bm} ${p.kt}`).includes(q)) hits.push({ type: 'gach', lb: p.ma, sub: `${p.kt} · ${p.bm}`, pr: bestUnitPrice(p), raw: p });
  });
  ngoiList.forEach(n => {
    if (normVN(`${n.ma} ${n.ten} ${n.pl}`).includes(q)) hits.push({ type: 'ngoi', lb: n.ten, sub: n.pl, pr: n.gv, raw: n });
  });
  kinhList.forEach(k => {
    if (normVN(`${k.ma} ${k.ten}`).includes(q)) hits.push({ type: 'kinh', lb: k.ten, sub: k.qc, pr: k.gt, raw: k });
  });
  window._znHits = hits.slice(0, 15);
  el('zn-ls').innerHTML = window._znHits.length ? window._znHits.map((h, i) => `
    <div style="padding:9px 10px;border-bottom:1px solid var(--line);cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:8px" onclick="pickQuick(${i})">
      <div><b>${esc(h.lb)}</b><div style="font-size:11.5px;color:var(--ink-3)">${esc(h.sub)}</div></div>
      <b style="color:var(--brand);white-space:nowrap">${fmt(h.pr)}</b>
    </div>`).join('') : '<div style="padding:12px;color:var(--ink-3);font-size:12.5px">Không tìm thấy sản phẩm phù hợp.</div>';
}

function pickQuick(i) {
  const h = window._znHits[i];
  if (!h) return;
  el('zn-tx').value = buildZaloText(h.type, h.raw, 0);
  el('zn-pv').style.display = 'block';
}

// ============================================================================
// QUẢN TRỊ & NHẬT KÝ (ADMIN ONLY)
// ============================================================================
async function loadAdminLogs() {
  if (!curPerms.canSeeLogs) return;
  el('admin-tbl-wrap').innerHTML = 'Đang tải nhật ký từ Google Sheets...';
  try {
    const res = await apiPost({ action: 'getLogs', token: authToken });
    if (res.status === 'OK') {
      adminLogsCache = res;
      renderAdminTable();
    } else {
      el('admin-tbl-wrap').innerHTML = esc(res.message || 'Không có quyền truy cập.');
    }
  } catch (e) {
    el('admin-tbl-wrap').innerHTML = 'Lỗi tải nhật ký.';
  }
}

function swAdminSub(sub) {
  adminSubTab = sub;
  ['exp', 'log', 'ord'].forEach(k => el('al-' + k).classList.toggle('on', k === sub));
  renderAdminTable();
}

function renderAdminTable() {
  if (!adminLogsCache) return;
  const wrap = el('admin-tbl-wrap');
  if (adminSubTab === 'exp') {
    const rows = adminLogsCache.exports || [];
    if (!rows.length) { wrap.innerHTML = '<p style="color:var(--ink-3)">Chưa có lượt xuất ảnh nào.</p>'; return; }
    wrap.innerHTML = `<table class="audit-tbl"><thead><tr><th>Thời gian</th><th>Người dùng</th><th>Quyền</th><th>Chế độ</th><th>SL</th><th>Mã sản phẩm</th></tr></thead><tbody>` +
      rows.map(r => `<tr><td style="white-space:nowrap">${esc(r.Thoi_Gian)}</td><td><b>${esc(r.Ho_Ten)}</b><br><small style="color:var(--ink-3)">${esc(r.Tai_Khoan)}</small></td><td>${esc(r.Vai_Tro)}</td><td>${esc(r.Che_Do_Gia)}</td><td><b>${esc(r.So_Luong_Anh)}</b></td><td>${esc(r.Danh_Sach_Ma)}</td></tr>`).join('') +
      '</tbody></table>';
  } else if (adminSubTab === 'log') {
    const rows = adminLogsCache.logins || [];
    if (!rows.length) { wrap.innerHTML = '<p style="color:var(--ink-3)">Chưa có lịch sử đăng nhập.</p>'; return; }
    wrap.innerHTML = `<table class="audit-tbl"><thead><tr><th>Thời gian</th><th>Tài khoản</th><th>Họ tên</th><th>Quyền</th><th>Thiết bị</th></tr></thead><tbody>` +
      rows.map(r => `<tr><td>${esc(r.Thoi_Gian)}</td><td><b>${esc(r.Tai_Khoan)}</b></td><td>${esc(r.Ho_Ten)}</td><td>${esc(r.Vai_Tro)}</td><td>${esc(r.Thiet_Bi)}</td></tr>`).join('') +
      '</tbody></table>';
  } else {
    const rows = adminLogsCache.orders || [];
    if (!rows.length) { wrap.innerHTML = '<p style="color:var(--ink-3)">Chưa có đơn hàng lưu từ web.</p>'; return; }
    wrap.innerHTML = `<table class="audit-tbl"><thead><tr><th>Mã đơn</th><th>Thời gian</th><th>Người lập</th><th>Khách hàng</th><th>Tổng tiền</th></tr></thead><tbody>` +
      rows.map(r => `<tr><td><b>${esc(r.Ma_Don)}</b></td><td>${esc(r.Thoi_Gian)}</td><td>${esc(r.Nguoi_Lap)}</td><td>${esc(r.Khach_Hang)}</td><td style="color:var(--brand);font-weight:700">${fmt(num(r.Tong_Tien))}</td></tr>`).join('') +
      '</tbody></table>';
  }
}

// ============================================================================
// ĐẾM BADGE & ĐÓNG MODAL & KHỞI CHẠY
// ============================================================================
function updCounts() {
  const gaN = gioAnh.length;
  const ordN = cart.length;
  el('cnt-gach').textContent = products.length;
  el('cnt-ngoi').textContent = ngoiList.length;
  el('cnt-kinh').textContent = kinhList.length;
  el('cnt-sale').textContent = products.filter(p => p.giaKM > 0 && p.giaKM < p.giaM2).length;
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
  if (e.key === 'Escape') closeModals();
});

// Khởi động App
hydrateIcons();
updCounts();
if (authToken) {
  enterApp();
  loadData(false);
} else {
  showLogin('');
}
