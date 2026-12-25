// ============================================================================
// ĐỒNG TÂM ATELIER v8.1 — MODULE XUẤT HÌNH ẢNH BÁO GIÁ SANG TRỌNG (export.js)
// Phong cách: Tối giản sang trọng (Alabaster #FAF8F4 · Burgundy #8E1B22 · Gold #C5A265)
// Cập nhật v8.1:
//  - Hiển thị huy hiệu Số Face (So_Face) màu vàng Champagne trên ảnh & dòng quy cách
//  - Bổ sung cơ chế dự phòng tải ảnh chống lỗi CORS khi xuất Canvas
// ============================================================================

const DT_EXPORT = (() => {
  let readyFiles = [];
  let readyUrls = [];

  function lhUrl(u, sz) {
    if (!u) return '';
    if (u.includes('lh3.googleusercontent.com/d/')) {
      return u.split('=')[0] + '=w' + sz;
    }
    return u;
  }

  function tryLoadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Load failed'));
      img.src = src;
    });
  }

  function loadImg(rawUrl, targetW) {
    if (!rawUrl) return Promise.reject(new Error('Không có link ảnh'));
    const direct = lhUrl(rawUrl, targetW);
    const sep = direct.includes('?') ? '&' : '?';
    const proxied = `https://wsrv.nl/?url=${encodeURIComponent(direct)}&w=${targetW}&output=jpg&q=92`;
    return tryLoadImage(direct + sep + 'dtv=81')
      .catch(() => tryLoadImage(proxied));
  }

  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function fmtMoney(n) {
    return n > 0 ? Math.round(n).toLocaleString('vi-VN') + ' ₫' : 'Liên hệ';
  }

  function buildPricePills(item, mode) {
    const pills = [];
    if (item.type === 'gach') {
      const p = item.raw;
      if (mode === 'le') {
        pills.push({ label: 'GIÁ NIÊM YẾT / M²', val: fmtMoney(p.giaM2), tone: 'brand' });
        if (p.giaTh > 0) pills.push({ label: 'GIÁ NIÊM YẾT / THÙNG', val: fmtMoney(p.giaTh), tone: 'neutral' });
      } else {
        if (p.giaTaiKho > 0) pills.push({ label: 'NHẬN TẠI KHO / M²', val: fmtMoney(p.giaTaiKho), tone: 'brand' });
        if (p.giaDiGiao > 0) pills.push({ label: 'ĐI GIAO / M²', val: fmtMoney(p.giaDiGiao), tone: 'green' });
        if (!pills.length && p.giaKM > 0) pills.push({ label: 'GIÁ KHUYẾN MÃI / M²', val: fmtMoney(p.giaKM), tone: 'brand' });
        if (p.giaM2 > 0) pills.push({ label: 'NIÊM YẾT / M²', val: fmtMoney(p.giaM2), tone: 'neutral' });
      }
    } else if (item.type === 'ngoi') {
      const n = item.raw;
      if (mode === 'le') {
        pills.push({ label: 'GIÁ NIÊM YẾT / VIÊN', val: fmtMoney(n.gv), tone: 'brand' });
        if (n.gt > 0) pills.push({ label: 'GIÁ NIÊM YẾT / THÙNG', val: fmtMoney(n.gt), tone: 'neutral' });
      } else {
        if (n.giaTaiKho > 0) pills.push({ label: 'ĐẠI LÝ NHẬN KHO', val: fmtMoney(n.giaTaiKho), tone: 'brand' });
        if (n.giaDiGiao > 0) pills.push({ label: 'ĐẠI LÝ ĐI GIAO', val: fmtMoney(n.giaDiGiao), tone: 'green' });
        if (!pills.length) pills.push({ label: 'GIÁ NIÊM YẾT / VIÊN', val: fmtMoney(n.gv), tone: 'brand' });
      }
    } else {
      const k = item.raw;
      if (mode === 'le') {
        pills.push({ label: 'GIÁ NIÊM YẾT / THÙNG', val: fmtMoney(k.gt), tone: 'brand' });
        if (k.gv > 0) pills.push({ label: 'GIÁ NIÊM YẾT / VIÊN', val: fmtMoney(k.gv), tone: 'neutral' });
      } else {
        if (k.giaTaiKho > 0) pills.push({ label: 'ĐẠI LÝ NHẬN KHO', val: fmtMoney(k.giaTaiKho), tone: 'brand' });
        if (k.giaDiGiao > 0) pills.push({ label: 'ĐẠI LÝ ĐI GIAO', val: fmtMoney(k.giaDiGiao), tone: 'green' });
        if (!pills.length) pills.push({ label: 'GIÁ NIÊM YẾT / THÙNG', val: fmtMoney(k.gt), tone: 'brand' });
      }
    }
    return pills.slice(0, 3);
  }

  async function renderCardBlob(item, opts) {
    const targetW = opts.quality === 'raw' ? 2200 : (opts.quality === 'fast' ? 1080 : 1680);
    const img = await loadImg(item.img, targetW);

    // Chế độ ảnh gốc sạch (không in giá)
    if (opts.noPrice) {
      const c = document.createElement('canvas');
      const scale = Math.min(1, targetW / img.naturalWidth);
      c.width = Math.round(img.naturalWidth * scale);
      c.height = Math.round(img.naturalHeight * scale);
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.92));
      return { blob, name: item.code + '_goc.jpg' };
    }

    // Chế độ thẻ báo giá Atelier sang trọng
    const W = targetW;
    const imgRatio = img.naturalHeight / Math.max(1, img.naturalWidth);
    const imgH = Math.round(Math.min(W * 1.08, Math.max(W * 0.72, W * imgRatio)));
    const s = W / 1080;
    const footH = Math.round(355 * s);
    const H = imgH + footH;

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Nền tổng thể trắng kem Alabaster
    ctx.fillStyle = '#FAF8F4';
    ctx.fillRect(0, 0, W, H);

    // Vẽ ảnh sản phẩm phủ kín phần trên (object-fit cover)
    const srcRatio = img.naturalWidth / img.naturalHeight;
    const dstRatio = W / imgH;
    let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
    if (srcRatio > dstRatio) {
      sw = img.naturalHeight * dstRatio;
      sx = (img.naturalWidth - sw) / 2;
    } else {
      sh = img.naturalWidth / dstRatio;
      sy = (img.naturalHeight - sh) / 2;
    }
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, W, imgH);

    // Huy hiệu Kích thước & Số Face ở góc trên trái ảnh
    let badgeX = Math.round(28 * s);
    const badgeY = Math.round(28 * s);
    const badgeH = Math.round(46 * s);
    const badgeR = Math.round(10 * s);

    if (item.size) {
      const tagTxt = item.size.toUpperCase();
      ctx.font = `600 ${Math.round(22 * s)}px "Be Vietnam Pro", Arial, sans-serif`;
      const tw = ctx.measureText(tagTxt).width + Math.round(36 * s);
      ctx.fillStyle = 'rgba(23, 22, 21, 0.78)';
      roundRect(ctx, badgeX, badgeY, tw, badgeH, badgeR);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textBaseline = 'middle';
      ctx.fillText(tagTxt, badgeX + Math.round(18 * s), badgeY + badgeH / 2);
      badgeX += tw + Math.round(12 * s);
    }

    if (item.faceLabel) {
      const faceTxt = item.faceLabel.toUpperCase();
      ctx.font = `700 ${Math.round(21 * s)}px "Be Vietnam Pro", Arial, sans-serif`;
      const fw = ctx.measureText(faceTxt).width + Math.round(36 * s);
      ctx.fillStyle = 'rgba(197, 162, 101, 0.94)';
      roundRect(ctx, badgeX, badgeY, fw, badgeH, badgeR);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.lineWidth = Math.max(1, Math.round(1.2 * s));
      ctx.stroke();
      ctx.fillStyle = '#171615';
      ctx.textBaseline = 'middle';
      ctx.fillText(faceTxt, badgeX + Math.round(18 * s), badgeY + badgeH / 2);
    }

    // Đường chỉ đỏ rượu vang & vàng Champagne phân tách chân ảnh
    ctx.fillStyle = '#8E1B22';
    ctx.fillRect(0, imgH, W, Math.round(5 * s));
    ctx.fillStyle = '#C5A265';
    ctx.fillRect(0, imgH + Math.round(5 * s), W, Math.round(2 * s));

    const padX = Math.round(42 * s);
    let y = imgH + Math.round(36 * s);

    // Nhãn thương hiệu nhỏ + Tên mã gạch (+ thẻ Face tinh gọn bên phải nếu có)
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#C5A265';
    ctx.font = `700 ${Math.round(17 * s)}px "Be Vietnam Pro", Arial, sans-serif`;
    ctx.fillText('ĐỒNG TÂM · BÁO GIÁ SẢN PHẨM (ĐÃ GỒM VAT)', padX, y);

    y += Math.round(30 * s);
    ctx.fillStyle = '#171615';
    ctx.font = `700 ${Math.round(40 * s)}px "Be Vietnam Pro", Arial, sans-serif`;
    const codeMaxW = item.faceLabel ? (W - padX * 2 - Math.round(175 * s)) : (W - padX * 2);
    ctx.fillText(item.code, padX, y, codeMaxW);

    if (item.faceLabel) {
      const fTag = item.faceLabel;
      ctx.font = `700 ${Math.round(20 * s)}px "Be Vietnam Pro", Arial, sans-serif`;
      const ftw = ctx.measureText(fTag).width + Math.round(30 * s);
      const fth = Math.round(38 * s);
      const fx = W - padX - ftw;
      const fy = y + Math.round(4 * s);
      ctx.fillStyle = '#FBF7EE';
      ctx.strokeStyle = '#C5A265';
      ctx.lineWidth = Math.max(1, Math.round(1.5 * s));
      roundRect(ctx, fx, fy, ftw, fth, Math.round(999 * s));
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#7A5B22';
      ctx.textBaseline = 'middle';
      ctx.fillText(fTag, fx + Math.round(15 * s), fy + fth / 2);
      ctx.textBaseline = 'top';
    }

    y += Math.round(52 * s);
    ctx.fillStyle = '#6B675F';
    ctx.font = `400 ${Math.round(22 * s)}px "Be Vietnam Pro", Arial, sans-serif`;
    ctx.fillText(item.specLine || '', padX, y, W - padX * 2);

    // Các thẻ giá sang trọng
    y += Math.round(44 * s);
    const pills = buildPricePills(item, opts.mode);
    const gap = Math.round(16 * s);
    const pillW = Math.floor((W - padX * 2 - gap * (pills.length - 1)) / Math.max(1, pills.length));
    const pillH = Math.round(92 * s);

    pills.forEach((pl, idx) => {
      const px = padX + idx * (pillW + gap);
      if (pl.tone === 'brand') {
        ctx.fillStyle = '#FAF1F1';
        ctx.strokeStyle = '#DFB6B9';
      } else if (pl.tone === 'green') {
        ctx.fillStyle = '#EEF7F2';
        ctx.strokeStyle = '#B8DEC9';
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = '#E5E0D6';
      }
      ctx.lineWidth = Math.max(1, Math.round(1.5 * s));
      roundRect(ctx, px, y, pillW, pillH, Math.round(12 * s));
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#6B675F';
      ctx.font = `600 ${Math.round(16 * s)}px "Be Vietnam Pro", Arial, sans-serif`;
      ctx.fillText(pl.label, px + Math.round(18 * s), y + Math.round(16 * s), pillW - Math.round(36 * s));

      ctx.fillStyle = pl.tone === 'brand' ? '#8E1B22' : (pl.tone === 'green' ? '#1B6B46' : '#171615');
      ctx.font = `700 ${Math.round(30 * s)}px "Be Vietnam Pro", Arial, sans-serif`;
      ctx.fillText(pl.val, px + Math.round(18 * s), y + Math.round(44 * s), pillW - Math.round(36 * s));
    });

    // Dải chữ ký tư vấn viên chân cùng
    const footLineY = H - Math.round(58 * s);
    ctx.strokeStyle = '#E5E0D6';
    ctx.lineWidth = Math.max(1, Math.round(1 * s));
    ctx.beginPath();
    ctx.moveTo(padX, footLineY);
    ctx.lineTo(W - padX, footLineY);
    ctx.stroke();

    ctx.fillStyle = '#5C5850';
    ctx.font = `500 ${Math.round(20 * s)}px "Be Vietnam Pro", Arial, sans-serif`;
    ctx.textBaseline = 'middle';
    const sigText = opts.signature ? opts.signature : 'Đồng Tâm Atelier Sales Suite';
    ctx.fillText(sigText, padX, footLineY + Math.round(29 * s), W - padX * 2 - Math.round(180 * s));

    const dateStr = new Date().toLocaleDateString('vi-VN');
    ctx.textAlign = 'right';
    ctx.fillStyle = '#8E897F';
    ctx.font = `500 ${Math.round(18 * s)}px "Be Vietnam Pro", Arial, sans-serif`;
    ctx.fillText(dateStr, W - padX, footLineY + Math.round(29 * s));
    ctx.textAlign = 'left';

    const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.92));
    return { blob, name: item.code + (opts.mode === 'dl' ? '_DL' : '_NY') + '.jpg' };
  }

  function clearReady() {
    readyUrls.forEach(u => URL.revokeObjectURL(u));
    readyUrls = [];
    readyFiles = [];
  }

  async function run(items, opts, onAuditLog) {
    clearReady();
    const valid = items.filter(it => it && it.img);
    if (!valid.length) {
      throw new Error('Các mẫu đã chọn chưa có hình ảnh để xuất.');
    }

    const out = [];
    for (let i = 0; i < valid.length; i++) {
      try {
        const res = await renderCardBlob(valid[i], opts);
        const file = new File([res.blob], res.name, { type: 'image/jpeg' });
        const url = URL.createObjectURL(res.blob);
        readyFiles.push(file);
        readyUrls.push(url);
        out.push({ item: valid[i], file, url, name: res.name });
      } catch (e) {
        console.warn('Bỏ qua ảnh lỗi:', valid[i].code, e);
      }
    }

    if (!out.length) {
      throw new Error('Không tải được ảnh từ máy chủ Google Drive. Hãy thử lại sau giây lát.');
    }

    // Ghi nhận nhật ký & gửi Email cảnh báo về quản trị ngay khi xuất thành công
    if (typeof onAuditLog === 'function') {
      const logItems = out.map(x => {
        const pills = opts.noPrice ? [] : buildPricePills(x.item, opts.mode);
        return {
          code: x.item.code,
          size: [x.item.size, x.item.faceLabel].filter(Boolean).join(' · '),
          priceText: opts.noPrice ? 'Ảnh gốc không giá' : pills.map(p => p.label + ': ' + p.val).join(' · ')
        };
      });
      onAuditLog({
        actionType: opts.noPrice ? 'Xuất ảnh gốc (không giá)' : 'Xuất ảnh báo giá',
        priceMode: opts.noPrice ? 'Không in giá' : (opts.mode === 'dl' ? 'Đại lý / KM' : 'Khách lẻ (Niêm yết)'),
        quality: opts.quality === 'raw' ? 'Siêu nét 2400px' : (opts.quality === 'fast' ? 'Nhanh 1080px' : 'Chuẩn 1800px'),
        signature: opts.signature || '',
        items: logItems
      });
    }

    return out;
  }

  function getReadyFiles() { return readyFiles; }
  function getReadyUrls() { return readyUrls; }

  return { run, getReadyFiles, getReadyUrls, clearReady, lhUrl };
})();
