// ============================================================================
// ĐỒNG TÂM BÁO GIÁ V2.1 — MODULE XUẤT ẢNH CỠ CHỮ LỚN (+2 SIZE) & TẢI ZIP (export.js)
// ============================================================================

const DT_EXPORT = (() => {
  let readyList = []; // [{ item, file, blob, dataUrl, blobUrl, name, allPills }]

  function lhUrl(u, sz) {
    if (!u) return '';
    if (u.includes('lh3.googleusercontent.com/d/')) {
      return u.split('=')[0] + '=w' + sz;
    }
    return u;
  }

  function sanitizeFilename(s) {
    return String(s || 'DongTam')
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'D')
      .replace(/\+/g, 'Plus')
      .replace(/[^a-zA-Z0-9_-]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .slice(0, 64) || 'DongTam';
  }

  function tryLoadImage(src, useCors) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      if (useCors) img.crossOrigin = 'anonymous';
      const timer = setTimeout(() => reject(new Error('Timeout')), 15000);
      img.onload = () => { clearTimeout(timer); resolve(img); };
      img.onerror = () => { clearTimeout(timer); reject(new Error('Load failed')); };
      img.src = src;
    });
  }

  // Tải ảnh 3 tầng: Direct CORS -> Cầu nối Base64 WebAPI -> wsrv.nl
  async function loadImgBulletproof(rawUrl, targetW, opts) {
    if (!rawUrl) throw new Error('Sản phẩm chưa có link ảnh');
    const direct = lhUrl(rawUrl, targetW);
    const sep = direct.includes('?') ? '&' : '?';

    try {
      return await tryLoadImage(direct + sep + 'dtv=21', true);
    } catch (e1) {}

    if (opts && opts.apiUrl && opts.token) {
      try {
        const res = await fetch(opts.apiUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          redirect: 'follow',
          body: JSON.stringify({
            action: 'getImageBase64',
            token: opts.token,
            url: rawUrl,
            width: targetW
          })
        });
        const j = await res.json();
        if (j && j.status === 'OK' && j.dataUrl) {
          return await tryLoadImage(j.dataUrl, false);
        }
      } catch (e2) {}
    }

    const proxied = `https://wsrv.nl/?url=${encodeURIComponent(direct)}&w=${targetW}&output=jpg&q=90`;
    return await tryLoadImage(proxied, true);
  }

  function roundRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function fmtMoney(n) {
    return n > 0 ? Math.round(n).toLocaleString('vi-VN') + ' ₫' : 'Liên hệ';
  }

  function calcSavePct(base, promo) {
    if (!(base > 0 && promo > 0 && promo < base)) return 0;
    return Math.round(((base - promo) / base) * 100);
  }

  // Logo chữ DONGTAM + Vì cuộc sống tươi đẹp (tăng +2 size sắc nét)
  function drawDongTamWordmark(ctx, rightEdgeX, topY, s, withPillBg) {
    ctx.save();
    if (withPillBg) {
      const boxW = Math.round(252 * s);
      const boxH = Math.round(76 * s);
      const x = rightEdgeX - boxW;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.2)';
      ctx.shadowBlur = Math.round(12 * s);
      ctx.shadowOffsetY = Math.round(3 * s);
      roundRect(ctx, x, topY, boxW, boxH, Math.round(11 * s));
      ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.strokeStyle = 'rgba(158, 27, 34, 0.24)';
      ctx.lineWidth = Math.max(1, Math.round(1.2 * s));
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#9E1B22';
      ctx.font = `italic 900 ${Math.round(34 * s)}px "Montserrat", Arial, sans-serif`;
      ctx.fillText('DONGTAM', x + boxW / 2, topY + Math.round(9 * s));

      ctx.fillStyle = '#8A94A6';
      ctx.font = `italic 500 ${Math.round(18 * s)}px "Montserrat", Arial, sans-serif`;
      ctx.fillText('Vì cuộc sống tươi đẹp', x + boxW / 2, topY + Math.round(47 * s));
    } else {
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillStyle = '#9E1B22';
      ctx.font = `italic 900 ${Math.round(38 * s)}px "Montserrat", Arial, sans-serif`;
      ctx.fillText('DONGTAM', rightEdgeX, topY);

      ctx.fillStyle = '#8A94A6';
      ctx.font = `italic 500 ${Math.round(19.5 * s)}px "Montserrat", Arial, sans-serif`;
      ctx.fillText('Vì cuộc sống tươi đẹp', rightEdgeX, topY + Math.round(42 * s));
    }
    ctx.textAlign = 'left';
    ctx.restore();
  }

  // Xây dựng thẻ giá cho đầy đủ 8 ngành hàng (KHÔNG gạch ngang giá niêm yết)
  function buildPriceLayout(item, mode) {
    const promoPills = [];
    const basePills = [];
    const r = item.raw;

    if (item.type === 'gach') {
      const pctKC = calcSavePct(r.giaM2, r.giaKC);
      const pctND = calcSavePct(r.giaM2, r.giaND);

      if (mode === 'le') {
        if (r.giaND > 0) {
          promoPills.push({
            label: pctND > 0 ? `CT NHÀ ĐẸP / M² (-${pctND}%)` : 'CT NHÀ ĐẸP / M²',
            val: fmtMoney(r.giaND),
            sub: r.m2 > 0 ? `${fmtMoney(r.giaND * r.m2)} / thùng` : '',
            tone: 'nd'
          });
        }
        basePills.push({ label: 'GIÁ NIÊM YẾT / M²', val: fmtMoney(r.giaM2), tone: promoPills.length ? 'neutral' : 'brand' });
        if (r.giaTh > 0) basePills.push({ label: 'GIÁ NIÊM YẾT / THÙNG', val: fmtMoney(r.giaTh), tone: 'neutral' });
      } else if (mode === 'km') {
        if (r.giaKC > 0) {
          promoPills.push({
            label: pctKC > 0 ? `GIÁ KÍCH CẦU / M² (-${pctKC}%)` : 'GIÁ KÍCH CẦU / M²',
            val: fmtMoney(r.giaKC),
            sub: r.m2 > 0 ? `${fmtMoney(r.giaKC * r.m2)} / thùng` : '',
            tone: 'kc'
          });
        }
        if (r.giaND > 0) {
          promoPills.push({
            label: pctND > 0 ? `CT NHÀ ĐẸP / M² (-${pctND}%)` : 'CT NHÀ ĐẸP / M²',
            val: fmtMoney(r.giaND),
            sub: r.m2 > 0 ? `${fmtMoney(r.giaND * r.m2)} / thùng` : '',
            tone: 'nd'
          });
        }
        if (r.giaM2 > 0) basePills.push({ label: 'GIÁ NIÊM YẾT / M²', val: fmtMoney(r.giaM2), tone: 'neutral' });
        if (r.giaTaiKho > 0) basePills.push({ label: 'ĐẠI LÝ TẠI KHO / M²', val: fmtMoney(r.giaTaiKho), tone: 'brandSoft' });
        if (!promoPills.length && r.giaDiGiao > 0) basePills.push({ label: 'ĐẠI LÝ ĐI GIAO / M²', val: fmtMoney(r.giaDiGiao), tone: 'green' });
      } else {
        if (r.giaKC > 0) {
          promoPills.push({
            label: pctKC > 0 ? `★ GIÁ KÍCH CẦU / M² (-${pctKC}%)` : '★ GIÁ KÍCH CẦU / M²',
            val: fmtMoney(r.giaKC),
            sub: r.m2 > 0 ? `${fmtMoney(r.giaKC * r.m2)} / thùng` : '',
            tone: 'kc'
          });
        }
        if (r.giaND > 0) {
          promoPills.push({
            label: pctND > 0 ? `★ CT NHÀ ĐẸP / M² (-${pctND}%)` : '★ CT NHÀ ĐẸP / M²',
            val: fmtMoney(r.giaND),
            sub: r.m2 > 0 ? `${fmtMoney(r.giaND * r.m2)} / thùng` : '',
            tone: 'nd'
          });
        }
        if (r.giaTaiKho > 0) basePills.push({ label: 'NHẬN TẠI KHO / M²', val: fmtMoney(r.giaTaiKho), tone: promoPills.length ? 'brandSoft' : 'brand' });
        if (r.giaDiGiao > 0) basePills.push({ label: 'ĐI GIAO / M²', val: fmtMoney(r.giaDiGiao), tone: 'green' });
        if (r.giaM2 > 0) basePills.push({ label: 'NIÊM YẾT / M²', val: fmtMoney(r.giaM2), tone: 'neutral' });
      }
    } else if (item.type === 'ngoi') {
      if (mode === 'le') {
        basePills.push({ label: 'GIÁ NIÊM YẾT / VIÊN', val: fmtMoney(r.gv), tone: 'brand' });
        if (r.gt > 0) basePills.push({ label: 'GIÁ NIÊM YẾT / THÙNG', val: fmtMoney(r.gt), tone: 'neutral' });
      } else {
        if (r.giaTaiKho > 0) basePills.push({ label: 'ĐL NHẬN KHO / VIÊN', val: fmtMoney(r.giaTaiKho), tone: 'brand' });
        if (r.giaDiGiao > 0) basePills.push({ label: 'ĐL ĐI GIAO / VIÊN', val: fmtMoney(r.giaDiGiao), tone: 'green' });
        basePills.push({ label: 'NIÊM YẾT / VIÊN', val: fmtMoney(r.gv), tone: 'neutral' });
      }
    } else if (item.type === 'kinh') {
      if (mode === 'le') {
        basePills.push({ label: 'GIÁ NIÊM YẾT / THÙNG', val: fmtMoney(r.gt), tone: 'brand' });
        if (r.gv > 0) basePills.push({ label: 'GIÁ NIÊM YẾT / VIÊN', val: fmtMoney(r.gv), tone: 'neutral' });
      } else {
        if (r.giaTaiKho > 0) basePills.push({ label: 'ĐL NHẬN KHO / THÙNG', val: fmtMoney(r.giaTaiKho), tone: 'brand' });
        if (r.giaDiGiao > 0) basePills.push({ label: 'ĐL ĐI GIAO / THÙNG', val: fmtMoney(r.giaDiGiao), tone: 'green' });
        basePills.push({ label: 'NIÊM YẾT / THÙNG', val: fmtMoney(r.gt), tone: 'neutral' });
      }
    } else if (item.type === 'gachbong') {
      if (mode === 'le') {
        basePills.push({ label: 'GIÁ NIÊM YẾT / M²', val: fmtMoney(r.giaM2), tone: 'brand' });
      } else {
        if (r.giaTaiKho > 0) basePills.push({ label: 'NHẬN TẠI KHO / M²', val: fmtMoney(r.giaTaiKho), tone: 'brand' });
        if (r.giaDiGiao > 0) basePills.push({ label: 'ĐI GIAO / M²', val: fmtMoney(r.giaDiGiao), tone: 'green' });
        basePills.push({ label: 'NIÊM YẾT / M²', val: fmtMoney(r.giaM2), tone: 'neutral' });
      }
    } else if (item.type === 'tbvs') {
      const uLbl = (r.dvt || 'BỘ').toUpperCase();
      if (mode === 'le') {
        basePills.push({ label: `GIÁ NIÊM YẾT / ${uLbl}`, val: fmtMoney(r.giaNY), tone: 'brand' });
      } else {
        if (r.giaTaiKho > 0) basePills.push({ label: `NHẬN KHO / ${uLbl}`, val: fmtMoney(r.giaTaiKho), tone: 'brand' });
        if (r.giaDiGiao > 0) basePills.push({ label: `ĐI GIAO / ${uLbl}`, val: fmtMoney(r.giaDiGiao), tone: 'green' });
        basePills.push({ label: `NIÊM YẾT / ${uLbl}`, val: fmtMoney(r.giaNY), tone: 'neutral' });
      }
    } else if (item.type === 'keo' || item.type === 'ron') {
      if (mode === 'le') {
        basePills.push({ label: 'GIÁ NIÊM YẾT / BAO', val: fmtMoney(r.giaNY), tone: 'brand' });
      } else {
        const khoBest = r.khoTu50 || r.khoDuoi50;
        const giaoBest = r.giaoTu50 || r.giaoDuoi50;
        if (khoBest > 0) basePills.push({ label: 'ĐL KHO (≥50 BAO)', val: fmtMoney(khoBest), tone: 'brand' });
        if (giaoBest > 0) basePills.push({ label: 'ĐL GIAO (≥50 BAO)', val: fmtMoney(giaoBest), tone: 'green' });
        basePills.push({ label: 'NIÊM YẾT / BAO', val: fmtMoney(r.giaNY), tone: 'neutral' });
      }
    } else if (item.type === 'son') {
      if (mode === 'le') {
        if (r.giaNY > 0) basePills.push({ label: 'GIÁ LẺ NIÊM YẾT (VAT 8%)', val: fmtMoney(r.giaNY), tone: 'brand' });
        else if (r.giaC1 > 0) basePills.push({ label: 'GIÁ NPP C1 KHO (VAT 10%)', val: fmtMoney(r.giaC1), tone: 'brand' });
      } else {
        if (r.giaC1 > 0) basePills.push({ label: 'GIÁ NPP C1 KHO (VAT 10%)', val: fmtMoney(r.giaC1), tone: 'brand' });
        if (r.giaNY > 0) basePills.push({ label: 'GIÁ LẺ NIÊM YẾT (VAT 8%)', val: fmtMoney(r.giaNY), tone: 'neutral' });
      }
    }

    return { promoPills, basePills };
  }

  function canvasToJpegOutputs(canvas) {
    return new Promise((resolve, reject) => {
      const makeFromDataUrl = () => {
        try {
          const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
          const parts = dataUrl.split(',');
          const bin = atob(parts[1]);
          const arr = new Uint8Array(bin.length);
          for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          resolve({ blob: new Blob([arr], { type: 'image/jpeg' }), dataUrl });
        } catch (err) {
          reject(err);
        }
      };

      if (typeof canvas.toBlob === 'function') {
        canvas.toBlob(blob => {
          if (!blob) return makeFromDataUrl();
          const reader = new FileReader();
          reader.onloadend = () => resolve({ blob, dataUrl: reader.result });
          reader.onerror = () => makeFromDataUrl();
          reader.readAsDataURL(blob);
        }, 'image/jpeg', 0.88);
      } else {
        makeFromDataUrl();
      }
    });
  }

  async function renderCardOutput(item, opts) {
    if (document.fonts && document.fonts.ready) {
      try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]); } catch (e) {}
    }

    const targetW = opts.quality === 'raw' ? 1680 : (opts.quality === 'fast' ? 960 : 1280);
    const img = await loadImgBulletproof(item.img, targetW, opts);
    const safeBaseName = sanitizeFilename(item.code);

    // Chế độ ảnh gốc không in giá (gắn logo gọn góc trên phải)
    if (opts.noPrice) {
      const c = document.createElement('canvas');
      const scale = Math.min(1, targetW / Math.max(1, img.naturalWidth));
      c.width = Math.round(img.naturalWidth * scale);
      c.height = Math.round(img.naturalHeight * scale);
      const s = c.width / 1080;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, c.width, c.height);
      drawDongTamWordmark(ctx, c.width - Math.round(22 * s), Math.round(22 * s), s, true);
      const out = await canvasToJpegOutputs(c);
      c.width = 0; c.height = 0;
      return { ...out, name: safeBaseName + '_DongTam.jpg', allPills: [] };
    }

    // ===== CHẾ ĐỘ THẺ BÁO GIÁ V2.1 (CỠ CHỮ TĂNG +2 SIZE, GỌN SẮC NÉT) =====
    const W = targetW;
    const imgRatio = img.naturalHeight / Math.max(1, img.naturalWidth);
    const imgH = Math.round(Math.min(W * 1.0, Math.max(W * 0.72, W * imgRatio)));
    const s = W / 1080;

    const { promoPills, basePills } = buildPriceLayout(item, opts.mode);
    const hasPromoRow = promoPills.length > 0;
    const hasBaseRow = basePills.length > 0;

    // Tính chính xác từng khoảng cách theo cỡ chữ +2 size -> không cắt chữ, không dư khoảng trắng
    const topPad = Math.round(24 * s);
    const eyebrowGap = Math.round(28 * s);
    const codeGap = Math.round(52 * s);
    const specGap = Math.round(38 * s);
    const promoH = hasPromoRow ? Math.round(96 * s) : 0;
    const betweenRowsGap = (hasPromoRow && hasBaseRow) ? Math.round(12 * s) : 0;
    const baseH = hasBaseRow ? Math.round(84 * s) : 0;
    const preFootGap = Math.round(16 * s);
    const sigBarH = Math.round(54 * s);

    const footH = Math.round(7 * s) + topPad + eyebrowGap + codeGap + specGap + promoH + betweenRowsGap + baseH + preFootGap + sigBarH;
    const H = imgH + footH;

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#FAF8F4';
    ctx.fillRect(0, 0, W, H);

    // Vẽ ảnh sản phẩm (object-fit cover)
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

    // Góc trên trái ảnh: Kích thước + Số Face (+2 size) — KHÔNG gắn logo góc trên phải ảnh
    let badgeX = Math.round(24 * s);
    const badgeY = Math.round(24 * s);
    const badgeH = Math.round(48 * s);
    const badgeR = Math.round(10 * s);

    if (item.size) {
      const tagTxt = item.size.toUpperCase();
      ctx.font = `700 ${Math.round(23 * s)}px "Montserrat", Arial, sans-serif`;
      const tw = ctx.measureText(tagTxt).width + Math.round(32 * s);
      ctx.fillStyle = 'rgba(26, 25, 24, 0.82)';
      roundRect(ctx, badgeX, badgeY, tw, badgeH, badgeR);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.textBaseline = 'middle';
      ctx.fillText(tagTxt, badgeX + Math.round(16 * s), badgeY + badgeH / 2);
      badgeX += tw + Math.round(10 * s);
    }

    if (item.faceLabel) {
      const faceTxt = item.faceLabel.toUpperCase();
      ctx.font = `800 ${Math.round(22 * s)}px "Montserrat", Arial, sans-serif`;
      const fw = ctx.measureText(faceTxt).width + Math.round(30 * s);
      ctx.fillStyle = 'rgba(200, 162, 88, 0.96)';
      roundRect(ctx, badgeX, badgeY, fw, badgeH, badgeR);
      ctx.fill();
      ctx.fillStyle = '#1A1918';
      ctx.textBaseline = 'middle';
      ctx.fillText(faceTxt, badgeX + Math.round(15 * s), badgeY + badgeH / 2);
    }

    // Dải nổi bật GIÁ TỐT góc dưới trái ảnh (+2 size)
    if (hasPromoRow) {
      const p = item.raw;
      const bestP = Math.min(...[p.giaKC, p.giaND].filter(x => x > 0));
      const pct = calcSavePct(p.giaM2, bestP);
      const promoBadgeTxt = pct > 0 ? `★ GIÁ TỐT · GIẢM ${pct}%` : '★ SẢN PHẨM GIÁ TỐT';
      ctx.font = `800 ${Math.round(24 * s)}px "Montserrat", Arial, sans-serif`;
      const pw = ctx.measureText(promoBadgeTxt).width + Math.round(38 * s);
      const ph = Math.round(50 * s);
      const px = Math.round(24 * s);
      const py = imgH - ph - Math.round(20 * s);
      ctx.fillStyle = '#C4161C';
      roundRect(ctx, px, py, pw, ph, Math.round(10 * s));
      ctx.fill();
      ctx.strokeStyle = '#F8DFA8';
      ctx.lineWidth = Math.max(1.4, Math.round(1.8 * s));
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.textBaseline = 'middle';
      ctx.fillText(promoBadgeTxt, px + Math.round(19 * s), py + ph / 2);
    }

    // Đường chỉ Đỏ - Vàng ngăn cách ảnh & chân báo giá
    ctx.fillStyle = '#9E1B22';
    ctx.fillRect(0, imgH, W, Math.round(5 * s));
    ctx.fillStyle = '#C8A258';
    ctx.fillRect(0, imgH + Math.round(5 * s), W, Math.round(2 * s));

    const padX = Math.round(34 * s);
    let y = imgH + Math.round(7 * s) + topPad;

    // Góc trên bên phải phần chân ảnh: Logo DONGTAM + Vì cuộc sống tươi đẹp (+2 size)
    drawDongTamWordmark(ctx, W - padX, y - Math.round(2 * s), s, false);

    // Góc trên bên trái phần chân ảnh: Tiêu đề + Mã sản phẩm + Thông số (+2 size)
    const leftMaxW = W - padX * 2 - Math.round(256 * s);
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#9E1B22';
    ctx.font = `800 ${Math.round(19 * s)}px "Montserrat", Arial, sans-serif`;
    ctx.fillText('ĐỒNG TÂM BÁO GIÁ · ĐÃ GỒM VAT', padX, y, leftMaxW);

    y += eyebrowGap;
    ctx.fillStyle = '#1A1918';
    ctx.font = `800 ${Math.round(42 * s)}px "Montserrat", Arial, sans-serif`;
    ctx.fillText(item.code, padX, y, leftMaxW);

    y += codeGap;
    ctx.fillStyle = '#56524C';
    ctx.font = `500 ${Math.round(23 * s)}px "Montserrat", Arial, sans-serif`;
    ctx.fillText(item.specLine || '', padX, y, W - padX * 2);

    y += specGap;
    const gap = Math.round(12 * s);

    // HÀNG 1: GIÁ KÍCH CẦU & CT NHÀ ĐẸP (+2 size)
    if (hasPromoRow) {
      const pW = Math.floor((W - padX * 2 - gap * (promoPills.length - 1)) / promoPills.length);
      promoPills.forEach((pl, idx) => {
        const px = padX + idx * (pW + gap);
        if (pl.tone === 'kc') {
          ctx.fillStyle = '#C4161C';
          ctx.strokeStyle = '#8F0E13';
        } else {
          ctx.fillStyle = '#FCF5E3';
          ctx.strokeStyle = '#C8A258';
        }
        ctx.lineWidth = Math.max(1.2, Math.round(1.6 * s));
        roundRect(ctx, px, y, pW, promoH, Math.round(10 * s));
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pl.tone === 'kc' ? '#FDE9B8' : '#8B6922';
        ctx.font = `800 ${Math.round(18 * s)}px "Montserrat", Arial, sans-serif`;
        ctx.fillText(pl.label, px + Math.round(16 * s), y + Math.round(12 * s), pW - Math.round(32 * s));

        ctx.fillStyle = pl.tone === 'kc' ? '#FFFFFF' : '#1A1918';
        ctx.font = `800 ${Math.round(35 * s)}px "Montserrat", Arial, sans-serif`;
        const valX = px + Math.round(16 * s);
        const valY = y + Math.round(40 * s);
        const valMaxW = pl.sub ? Math.round(pW * 0.56) : (pW - Math.round(32 * s));
        ctx.fillText(pl.val, valX, valY, valMaxW);

        if (pl.sub) {
          const valW = Math.min(ctx.measureText(pl.val).width, valMaxW);
          ctx.fillStyle = pl.tone === 'kc' ? 'rgba(255,255,255,0.92)' : '#56524C';
          ctx.font = `600 ${Math.round(18.5 * s)}px "Montserrat", Arial, sans-serif`;
          if (promoPills.length === 1 && valX + valW + Math.round(18 * s) < px + pW - Math.round(210 * s)) {
            ctx.fillText('·  ' + pl.sub, valX + valW + Math.round(16 * s), valY + Math.round(13 * s), px + pW - Math.round(16 * s) - (valX + valW + Math.round(16 * s)));
          } else {
            ctx.textAlign = 'right';
            ctx.fillText(pl.sub, px + pW - Math.round(16 * s), valY + Math.round(13 * s), Math.round(pW * 0.40));
            ctx.textAlign = 'left';
          }
        }
      });
      y += promoH + betweenRowsGap;
    }

    // HÀNG 2: NHẬN TẠI KHO / ĐI GIAO / NIÊM YẾT (+2 size, KHÔNG gạch ngang)
    if (hasBaseRow) {
      const bW = Math.floor((W - padX * 2 - gap * (basePills.length - 1)) / basePills.length);
      basePills.forEach((pl, idx) => {
        const px = padX + idx * (bW + gap);
        if (pl.tone === 'brand') {
          ctx.fillStyle = '#FDF2F2';
          ctx.strokeStyle = '#E5B2B4';
        } else if (pl.tone === 'brandSoft') {
          ctx.fillStyle = '#FFF9F9';
          ctx.strokeStyle = '#EBD2D3';
        } else if (pl.tone === 'green') {
          ctx.fillStyle = '#ECF7F1';
          ctx.strokeStyle = '#B7DFC9';
        } else {
          ctx.fillStyle = '#FFFFFF';
          ctx.strokeStyle = '#E4DFD5';
        }
        ctx.lineWidth = Math.max(1, Math.round(1.3 * s));
        roundRect(ctx, px, y, bW, baseH, Math.round(10 * s));
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#6B675F';
        ctx.font = `700 ${Math.round(16.5 * s)}px "Montserrat", Arial, sans-serif`;
        ctx.fillText(pl.label, px + Math.round(14 * s), y + Math.round(12 * s), bW - Math.round(28 * s));

        const valColor = (pl.tone === 'brand' || pl.tone === 'brandSoft') ? '#C4161C'
                       : (pl.tone === 'green' ? '#176B45' : '#1A1918');
        ctx.fillStyle = valColor;
        ctx.font = `800 ${Math.round(30 * s)}px "Montserrat", Arial, sans-serif`;
        ctx.fillText(pl.val, px + Math.round(14 * s), y + Math.round(38 * s), bW - Math.round(28 * s));
      });
      y += baseH;
    }

    // Thanh chữ ký sát gọn phía dưới (+2 size)
    const footLineY = y + preFootGap;
    ctx.strokeStyle = '#E4DFD5';
    ctx.lineWidth = Math.max(1, Math.round(1 * s));
    ctx.beginPath();
    ctx.moveTo(padX, footLineY);
    ctx.lineTo(W - padX, footLineY);
    ctx.stroke();

    ctx.fillStyle = '#4A4640';
    ctx.font = `600 ${Math.round(21 * s)}px "Montserrat", Arial, sans-serif`;
    ctx.textBaseline = 'middle';
    const sigText = opts.signature ? opts.signature : 'ĐỒNG TÂM BÁO GIÁ · Hotline 0798912909';
    ctx.fillText(sigText, padX, footLineY + sigBarH / 2, W - padX * 2 - Math.round(230 * s));

    const dateStr = new Date().toLocaleDateString('vi-VN') + ' · V2.1';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#8A857C';
    ctx.font = `600 ${Math.round(19.5 * s)}px "Montserrat", Arial, sans-serif`;
    ctx.fillText(dateStr, W - padX, footLineY + sigBarH / 2);
    ctx.textAlign = 'left';

    const out = await canvasToJpegOutputs(canvas);
    canvas.width = 0; canvas.height = 0;
    const suffix = opts.mode === 'dl' ? '_DL' : (opts.mode === 'km' ? '_GiaTot' : '_NY');
    return { ...out, name: safeBaseName + suffix + '.jpg', allPills: [...promoPills, ...basePills] };
  }

  // ===== ĐÓNG GÓI ZIP THUẦN JS (KHÔNG NÉN — TẢI 1 FILE DUY NHẤT KHÔNG BỊ TRÌNH DUYỆT CHẶN) =====
  const CRC_TABLE = (() => {
    const t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    let c = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }

  async function buildZipBlob() {
    if (!readyList.length) return null;
    const enc = new TextEncoder();
    const parts = [];
    const central = [];
    let offset = 0;

    for (let i = 0; i < readyList.length; i++) {
      const entry = readyList[i];
      const nameBytes = enc.encode(entry.name);
      const dataBuf = await entry.blob.arrayBuffer();
      const data = new Uint8Array(dataBuf);
      const crc = crc32(data);
      const size = data.length;

      // Local File Header (30 bytes + name)
      const lh = new ArrayBuffer(30 + nameBytes.length);
      const lv = new DataView(lh);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0, true);
      lv.setUint16(8, 0, true); // Store
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      new Uint8Array(lh, 30).set(nameBytes);

      parts.push(new Uint8Array(lh), data);

      // Central Directory Header (46 bytes + name)
      const ch = new ArrayBuffer(46 + nameBytes.length);
      const cv = new DataView(ch);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      new Uint8Array(ch, 46).set(nameBytes);

      central.push(new Uint8Array(ch));
      offset += lh.byteLength + size;
    }

    const cdStart = offset;
    let cdSize = 0;
    central.forEach(c => { parts.push(c); cdSize += c.length; });

    // End of Central Directory (22 bytes)
    const eocd = new ArrayBuffer(22);
    const ev = new DataView(eocd);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, readyList.length, true);
    ev.setUint16(10, readyList.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, cdStart, true);
    ev.setUint16(20, 0, true);
    parts.push(new Uint8Array(eocd));

    return new Blob(parts, { type: 'application/zip' });
  }

  function clearReady() {
    readyList.forEach(x => { if (x.blobUrl) URL.revokeObjectURL(x.blobUrl); });
    readyList = [];
  }

  async function run(items, opts, onAuditLog, onProgress) {
    clearReady();
    const valid = items.filter(it => it && it.img);
    if (!valid.length) {
      throw new Error('Các mẫu đã chọn chưa có hình ảnh để xuất.');
    }

    const failedCodes = [];
    for (let i = 0; i < valid.length; i++) {
      if (typeof onProgress === 'function') onProgress(i + 1, valid.length, valid[i].code);
      try {
        const res = await renderCardOutput(valid[i], opts);
        const file = new File([res.blob], res.name, { type: 'image/jpeg', lastModified: Date.now() });
        const blobUrl = URL.createObjectURL(res.blob);
        readyList.push({
          item: valid[i],
          file,
          blob: res.blob,
          dataUrl: res.dataUrl,
          blobUrl,
          name: res.name,
          allPills: res.allPills,
          cloud: null
        });
      } catch (e) {
        console.warn('[DT-Export] Lỗi ảnh:', valid[i].code, e);
        failedCodes.push(valid[i].code);
      }
    }

    if (!readyList.length) {
      throw new Error('Không tải được ảnh từ Google Drive. Hãy kiểm tra lại kết nối hoặc quyền ảnh Drive.');
    }

    if (typeof onAuditLog === 'function') {
      const logItems = readyList.map(x => ({
        code: x.item.code,
        size: [x.item.size, x.item.faceLabel].filter(Boolean).join(' · '),
        priceText: opts.noPrice ? 'Ảnh gốc (có Logo)' : x.allPills.map(p => p.label + ': ' + p.val).join(' · ')
      }));
      onAuditLog({
        actionType: opts.noPrice ? 'Xuất ảnh gốc (có Logo)' : 'Xuất ảnh báo giá',
        priceMode: opts.noPrice ? 'Không in giá' : (opts.mode === 'dl' ? 'Đại lý + KC + Nhà Đẹp' : opts.mode === 'km' ? 'Nổi bật Giá Tốt' : 'Khách lẻ (Niêm yết)'),
        quality: opts.quality === 'raw' ? 'Nét cao 1680px' : (opts.quality === 'fast' ? 'Nhanh 960px' : 'Chuẩn 1280px'),
        signature: opts.signature || '',
        items: logItems
      });
    }

    return { list: readyList, failedCodes };
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const res = String(reader.result || '');
        const idx = res.indexOf(',');
        resolve(idx >= 0 ? res.slice(idx + 1) : res);
      };
      reader.onerror = () => reject(new Error('Không đọc được dữ liệu file'));
      reader.readAsDataURL(blob);
    });
  }

  function getReadyList() { return readyList; }
  function getReadyFiles() { return readyList.map(x => x.file); }

  return { run, getReadyList, getReadyFiles, clearReady, lhUrl, buildZipBlob, blobToBase64 };
})();
