// ============================================================================
// ĐỒNG TÂM BÁO GIÁ V3.1 — MODULE XUẤT ẢNH CHỐNG LỖI & LOGO CHÍNH THỨC (export.js)
// ============================================================================

const DT_EXPORT = (() => {
  let readyList = []; // [{ item, file, dataUrl, blobUrl, name }]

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

  // Tải ảnh 3 tầng: Direct CORS -> Cầu nối Base64 từ WebAPI_v3.1.gs (không bao giờ lỗi CORS) -> wsrv.nl
  async function loadImgBulletproof(rawUrl, targetW, opts) {
    if (!rawUrl) throw new Error('Sản phẩm chưa có link ảnh');
    const direct = lhUrl(rawUrl, targetW);
    const sep = direct.includes('?') ? '&' : '?';

    // Tầng 1: Tải trực tiếp nếu Google CDN cho phép CORS
    try {
      return await tryLoadImage(direct + sep + 'dtv=31', true);
    } catch (e1) {}

    // Tầng 2: Dùng cầu nối getImageBase64 ngay trên WebAPI_v3.1.gs (chắc chắn 100% với ảnh Drive)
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

    // Tầng 3: Dự phòng qua CDN trung gian wsrv.nl
    const proxied = `https://wsrv.nl/?url=${encodeURIComponent(direct)}&w=${targetW}&output=jpg&q=92`;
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

  // Vẽ Logo Đồng Tâm chính thức (5 thanh nghiêng biểu trưng + chữ Dongtam®) bằng Vector sắc nét
  function drawDongTamLogoBadge(ctx, rightEdgeX, topY, s) {
    const padX = Math.round(18 * s);
    const padY = Math.round(11 * s);
    const boxW = Math.round(186 * s);
    const boxH = Math.round(74 * s);
    const x = rightEdgeX - boxW;
    const y = topY;

    // Nền trắng mờ sang trọng viền vàng-đỏ giúp logo nổi bật trên mọi loại gạch sáng/tối
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
    ctx.shadowBlur = Math.round(14 * s);
    ctx.shadowOffsetY = Math.round(3 * s);
    roundRect(ctx, x, y, boxW, boxH, Math.round(12 * s));
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.strokeStyle = 'rgba(196, 22, 28, 0.28)';
    ctx.lineWidth = Math.max(1, Math.round(1.5 * s));
    ctx.stroke();

    // Vẽ biểu tượng 5 thanh nghiêng đặc trưng Đồng Tâm (phía trên chữ Dongtam®)
    const bars = [
      { dx: 0,  h: 15, yOff: 12 },
      { dx: 11, h: 22, yOff: 5  },
      { dx: 22, h: 27, yOff: 0  },
      { dx: 33, h: 23, yOff: 4  },
      { dx: 44, h: 16, yOff: 11 }
    ];
    const iconCenterX = x + boxW / 2;
    const iconStartX = iconCenterX - Math.round(24 * s);
    const iconTopY = y + Math.round(9 * s);
    const barW = Math.max(2, Math.round(6.5 * s));

    ctx.fillStyle = '#C4161C';
    bars.forEach(b => {
      ctx.save();
      const bx = iconStartX + Math.round(b.dx * s);
      const by = iconTopY + Math.round(b.yOff * s);
      const bh = Math.round(b.h * s);
      ctx.translate(bx, by + bh);
      ctx.transform(1, 0, -0.22, 1, 0, 0); // Nghiêng nhẹ sang phải chuẩn logo Dongtam®
      roundRect(ctx, 0, -bh, barW, bh, Math.round(2.5 * s));
      ctx.fill();
      ctx.restore();
    });

    // Chữ Dongtam® in nghiêng đậm bên dưới biểu tượng
    ctx.fillStyle = '#C4161C';
    ctx.font = `italic 800 ${Math.round(24 * s)}px "Montserrat", Arial, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('Dongtam', iconCenterX - Math.round(3 * s), y + boxH - Math.round(12 * s));

    const wTxt = ctx.measureText('Dongtam').width;
    ctx.font = `700 ${Math.round(10 * s)}px "Montserrat", Arial, sans-serif`;
    ctx.fillText('®', iconCenterX - Math.round(3 * s) + wTxt / 2 + Math.round(6 * s), y + boxH - Math.round(24 * s));

    ctx.textAlign = 'left';
    ctx.restore();
  }

  // Xây dựng 2 tầng thẻ giá: Tầng 1 = GIÁ TỐT nổi bật (Kích cầu / CT Nhà Đẹp), Tầng 2 = Bảng giá chuẩn
  function buildPriceLayout(item, mode) {
    const promoPills = [];
    const basePills = [];

    if (item.type === 'gach') {
      const p = item.raw;
      const pctKC = calcSavePct(p.giaM2, p.giaKC);
      const pctND = calcSavePct(p.giaM2, p.giaND);

      if (mode === 'le') {
        if (p.giaND > 0) {
          promoPills.push({
            label: pctND > 0 ? `CT NHÀ ĐẸP / M² (-${pctND}%)` : 'CT NHÀ ĐẸP / M²',
            val: fmtMoney(p.giaND),
            sub: p.m2 > 0 ? `${fmtMoney(p.giaND * p.m2)} / thùng` : '',
            tone: 'nd'
          });
        }
        basePills.push({ label: 'GIÁ NIÊM YẾT / M²', val: fmtMoney(p.giaM2), tone: promoPills.length ? 'neutral' : 'brand' });
        if (p.giaTh > 0) basePills.push({ label: 'GIÁ NIÊM YẾT / THÙNG', val: fmtMoney(p.giaTh), tone: 'neutral' });
      } else if (mode === 'km') {
        if (p.giaKC > 0) {
          promoPills.push({
            label: pctKC > 0 ? `GIÁ KÍCH CẦU / M² (-${pctKC}%)` : 'GIÁ KÍCH CẦU / M²',
            val: fmtMoney(p.giaKC),
            sub: p.m2 > 0 ? `${fmtMoney(p.giaKC * p.m2)} / thùng` : '',
            tone: 'kc'
          });
        }
        if (p.giaND > 0) {
          promoPills.push({
            label: pctND > 0 ? `CT NHÀ ĐẸP / M² (-${pctND}%)` : 'CT NHÀ ĐẸP / M²',
            val: fmtMoney(p.giaND),
            sub: p.m2 > 0 ? `${fmtMoney(p.giaND * p.m2)} / thùng` : '',
            tone: 'nd'
          });
        }
        if (p.giaM2 > 0) basePills.push({ label: 'GIÁ NIÊM YẾT / M²', val: fmtMoney(p.giaM2), tone: 'neutral', strike: promoPills.length > 0 });
        if (p.giaTaiKho > 0) basePills.push({ label: 'ĐẠI LÝ TẠI KHO / M²', val: fmtMoney(p.giaTaiKho), tone: 'neutral' });
        if (!promoPills.length && p.giaDiGiao > 0) basePills.push({ label: 'ĐẠI LÝ ĐI GIAO / M²', val: fmtMoney(p.giaDiGiao), tone: 'green' });
      } else {
        // Chế độ Đại lý + Kích cầu + CT Nhà Đẹp (hiển thị ĐẦY ĐỦ tất cả mức giá!)
        if (p.giaKC > 0) {
          promoPills.push({
            label: pctKC > 0 ? `★ GIÁ KÍCH CẦU / M² (-${pctKC}%)` : '★ GIÁ KÍCH CẦU / M²',
            val: fmtMoney(p.giaKC),
            sub: p.m2 > 0 ? `${fmtMoney(p.giaKC * p.m2)} / thùng` : '',
            tone: 'kc'
          });
        }
        if (p.giaND > 0) {
          promoPills.push({
            label: pctND > 0 ? `★ CT NHÀ ĐẸP / M² (-${pctND}%)` : '★ CT NHÀ ĐẸP / M²',
            val: fmtMoney(p.giaND),
            sub: p.m2 > 0 ? `${fmtMoney(p.giaND * p.m2)} / thùng` : '',
            tone: 'nd'
          });
        }
        if (p.giaTaiKho > 0) basePills.push({ label: 'NHẬN TẠI KHO / M²', val: fmtMoney(p.giaTaiKho), tone: promoPills.length ? 'brandSoft' : 'brand' });
        if (p.giaDiGiao > 0) basePills.push({ label: 'ĐI GIAO / M²', val: fmtMoney(p.giaDiGiao), tone: 'green' });
        if (p.giaM2 > 0) basePills.push({ label: 'NIÊM YẾT / M²', val: fmtMoney(p.giaM2), tone: 'neutral', strike: promoPills.length > 0 });
      }
    } else if (item.type === 'ngoi') {
      const n = item.raw;
      if (mode === 'le') {
        basePills.push({ label: 'GIÁ NIÊM YẾT / VIÊN', val: fmtMoney(n.gv), tone: 'brand' });
        if (n.gt > 0) basePills.push({ label: 'GIÁ NIÊM YẾT / THÙNG', val: fmtMoney(n.gt), tone: 'neutral' });
      } else {
        if (n.giaTaiKho > 0) basePills.push({ label: 'ĐẠI LÝ NHẬN KHO', val: fmtMoney(n.giaTaiKho), tone: 'brand' });
        if (n.giaDiGiao > 0) basePills.push({ label: 'ĐẠI LÝ ĐI GIAO', val: fmtMoney(n.giaDiGiao), tone: 'green' });
        basePills.push({ label: 'NIÊM YẾT / VIÊN', val: fmtMoney(n.gv), tone: 'neutral' });
      }
    } else {
      const k = item.raw;
      if (mode === 'le') {
        basePills.push({ label: 'GIÁ NIÊM YẾT / THÙNG', val: fmtMoney(k.gt), tone: 'brand' });
        if (k.gv > 0) basePills.push({ label: 'GIÁ NIÊM YẾT / VIÊN', val: fmtMoney(k.gv), tone: 'neutral' });
      } else {
        if (k.giaTaiKho > 0) basePills.push({ label: 'ĐẠI LÝ NHẬN KHO', val: fmtMoney(k.giaTaiKho), tone: 'brand' });
        if (k.giaDiGiao > 0) basePills.push({ label: 'ĐẠI LÝ ĐI GIAO', val: fmtMoney(k.giaDiGiao), tone: 'green' });
        basePills.push({ label: 'NIÊM YẾT / THÙNG', val: fmtMoney(k.gt), tone: 'neutral' });
      }
    }

    return { promoPills, basePills };
  }

  function canvasToJpegOutputs(canvas) {
    return new Promise((resolve, reject) => {
      const makeFromDataUrl = () => {
        try {
          const dataUrl = canvas.toDataURL('image/jpeg', 0.90);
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
        }, 'image/jpeg', 0.90);
      } else {
        makeFromDataUrl();
      }
    });
  }

  async function renderCardOutput(item, opts) {
    // Đợi font Montserrat tải xong để vẽ chữ trên ảnh sắc nét đúng kiểu web dongtam.com.vn
    if (document.fonts && document.fonts.ready) {
      try { await Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 1200))]); } catch (e) {}
    }

    // Giới hạn kích thước an toàn cho bộ nhớ iOS Safari & tốc độ gửi Zalo
    const targetW = opts.quality === 'raw' ? 1800 : (opts.quality === 'fast' ? 1080 : 1440);
    const img = await loadImgBulletproof(item.img, targetW, opts);
    const safeBaseName = sanitizeFilename(item.code);

    // Chế độ ảnh gốc (không giá) nhưng VẪN gắn logo Đồng Tâm góc trên bên phải
    if (opts.noPrice) {
      const c = document.createElement('canvas');
      const scale = Math.min(1, targetW / Math.max(1, img.naturalWidth));
      c.width = Math.round(img.naturalWidth * scale);
      c.height = Math.round(img.naturalHeight * scale);
      const s = c.width / 1080;
      const ctx = c.getContext('2d');
      ctx.drawImage(img, 0, 0, c.width, c.height);
      drawDongTamLogoBadge(ctx, c.width - Math.round(24 * s), Math.round(24 * s), s);
      const out = await canvasToJpegOutputs(c);
      return { ...out, name: safeBaseName + '_DongTam.jpg', allPills: [] };
    }

    // Chế độ thẻ báo giá đầy đủ
    const W = targetW;
    const imgRatio = img.naturalHeight / Math.max(1, img.naturalWidth);
    const imgH = Math.round(Math.min(W * 1.02, Math.max(W * 0.72, W * imgRatio)));
    const s = W / 1080;

    const { promoPills, basePills } = buildPriceLayout(item, opts.mode);
    const hasPromoRow = promoPills.length > 0;
    const footH = Math.round((hasPromoRow ? 468 : 352) * s);
    const H = imgH + footH;

    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Nền tổng thể
    ctx.fillStyle = '#FAF8F4';
    ctx.fillRect(0, 0, W, H);

    // Vẽ ảnh gạch (object-fit cover)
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

    // 1. Góc trên BÊN TRÁI ảnh: Kích thước + Số Face + Huy hiệu GIÁ TỐT
    let badgeX = Math.round(26 * s);
    const badgeY = Math.round(26 * s);
    const badgeH = Math.round(44 * s);
    const badgeR = Math.round(10 * s);

    if (item.size) {
      const tagTxt = item.size.toUpperCase();
      ctx.font = `700 ${Math.round(20 * s)}px "Montserrat", Arial, sans-serif`;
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
      ctx.font = `800 ${Math.round(19 * s)}px "Montserrat", Arial, sans-serif`;
      const fw = ctx.measureText(faceTxt).width + Math.round(30 * s);
      ctx.fillStyle = 'rgba(200, 162, 88, 0.96)';
      roundRect(ctx, badgeX, badgeY, fw, badgeH, badgeR);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.lineWidth = Math.max(1, Math.round(1.2 * s));
      ctx.stroke();
      ctx.fillStyle = '#1A1918';
      ctx.textBaseline = 'middle';
      ctx.fillText(faceTxt, badgeX + Math.round(15 * s), badgeY + badgeH / 2);
    }

    // Dải nổi bật GIÁ TỐT góc dưới trái của ảnh nếu có Kích cầu / CT Nhà Đẹp
    if (hasPromoRow) {
      const p = item.raw;
      const bestP = Math.min(...[p.giaKC, p.giaND].filter(x => x > 0));
      const pct = calcSavePct(p.giaM2, bestP);
      const promoBadgeTxt = pct > 0 ? `★ GIÁ TỐT · GIẢM ${pct}%` : '★ SẢN PHẨM GIÁ TỐT';
      ctx.font = `800 ${Math.round(21 * s)}px "Montserrat", Arial, sans-serif`;
      const pw = ctx.measureText(promoBadgeTxt).width + Math.round(38 * s);
      const ph = Math.round(48 * s);
      const px = Math.round(26 * s);
      const py = imgH - ph - Math.round(22 * s);
      ctx.fillStyle = '#C4161C';
      roundRect(ctx, px, py, pw, ph, Math.round(10 * s));
      ctx.fill();
      ctx.strokeStyle = '#F8DFA8';
      ctx.lineWidth = Math.max(1.5, Math.round(2 * s));
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.textBaseline = 'middle';
      ctx.fillText(promoBadgeTxt, px + Math.round(19 * s), py + ph / 2);
    }

    // 2. Góc trên BÊN PHẢI ảnh: LOGO ĐỒNG TÂM CHÍNH THỨC (5 thanh nghiêng + Dongtam®)
    drawDongTamLogoBadge(ctx, W - Math.round(24 * s), Math.round(24 * s), s);

    // Đường chỉ Đỏ Đồng Tâm & Vàng phân tách chân ảnh
    ctx.fillStyle = '#C4161C';
    ctx.fillRect(0, imgH, W, Math.round(6 * s));
    ctx.fillStyle = '#C8A258';
    ctx.fillRect(0, imgH + Math.round(6 * s), W, Math.round(2 * s));

    const padX = Math.round(40 * s);
    let y = imgH + Math.round(30 * s);

    // Tiêu đề thương hiệu + Slogan bên phải
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#C4161C';
    ctx.font = `800 ${Math.round(16 * s)}px "Montserrat", Arial, sans-serif`;
    ctx.fillText('ĐỒNG TÂM BÁO GIÁ · ĐÃ GỒM VAT', padX, y);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#8B6922';
    ctx.font = `italic 600 ${Math.round(16 * s)}px "Montserrat", Arial, sans-serif`;
    ctx.fillText('Vì cuộc sống tươi đẹp', W - padX, y);
    ctx.textAlign = 'left';

    // Tên mã gạch + huy hiệu Face bên phải
    y += Math.round(28 * s);
    ctx.fillStyle = '#1A1918';
    ctx.font = `800 ${Math.round(38 * s)}px "Montserrat", Arial, sans-serif`;
    const codeMaxW = item.faceLabel ? (W - padX * 2 - Math.round(170 * s)) : (W - padX * 2);
    ctx.fillText(item.code, padX, y, codeMaxW);

    if (item.faceLabel) {
      const fTag = item.faceLabel;
      ctx.font = `700 ${Math.round(19 * s)}px "Montserrat", Arial, sans-serif`;
      const ftw = ctx.measureText(fTag).width + Math.round(28 * s);
      const fth = Math.round(36 * s);
      const fx = W - padX - ftw;
      const fy = y + Math.round(4 * s);
      ctx.fillStyle = '#FCF7EC';
      ctx.strokeStyle = '#C8A258';
      ctx.lineWidth = Math.max(1, Math.round(1.5 * s));
      roundRect(ctx, fx, fy, ftw, fth, Math.round(999 * s));
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#8B6922';
      ctx.textBaseline = 'middle';
      ctx.fillText(fTag, fx + Math.round(14 * s), fy + fth / 2);
      ctx.textBaseline = 'top';
    }

    // Dòng quy cách kỹ thuật
    y += Math.round(50 * s);
    ctx.fillStyle = '#56524C';
    ctx.font = `500 ${Math.round(20 * s)}px "Montserrat", Arial, sans-serif`;
    ctx.fillText(item.specLine || '', padX, y, W - padX * 2);

    const gap = Math.round(14 * s);

    // HÀNG 1 (NẾU CÓ): LÀM NỔI BẬT GIÁ KÍCH CẦU & CT NHÀ ĐẸP
    if (hasPromoRow) {
      y += Math.round(38 * s);
      const pW = Math.floor((W - padX * 2 - gap * (promoPills.length - 1)) / promoPills.length);
      const pH = Math.round(104 * s);
      promoPills.forEach((pl, idx) => {
        const px = padX + idx * (pW + gap);
        if (pl.tone === 'kc') {
          ctx.fillStyle = '#C4161C';
          ctx.strokeStyle = '#8F0E13';
        } else {
          ctx.fillStyle = '#FCF5E3';
          ctx.strokeStyle = '#C8A258';
        }
        ctx.lineWidth = Math.max(1.5, Math.round(2 * s));
        roundRect(ctx, px, y, pW, pH, Math.round(12 * s));
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pl.tone === 'kc' ? '#FDE9B8' : '#8B6922';
        ctx.font = `800 ${Math.round(16 * s)}px "Montserrat", Arial, sans-serif`;
        ctx.fillText(pl.label, px + Math.round(18 * s), y + Math.round(14 * s), pW - Math.round(36 * s));

        ctx.fillStyle = pl.tone === 'kc' ? '#FFFFFF' : '#1A1918';
        ctx.font = `800 ${Math.round(34 * s)}px "Montserrat", Arial, sans-serif`;
        ctx.fillText(pl.val, px + Math.round(18 * s), y + Math.round(38 * s), pW - Math.round(36 * s));

        if (pl.sub) {
          ctx.fillStyle = pl.tone === 'kc' ? 'rgba(255,255,255,0.88)' : '#56524C';
          ctx.font = `600 ${Math.round(15 * s)}px "Montserrat", Arial, sans-serif`;
          ctx.fillText(pl.sub, px + Math.round(18 * s), y + Math.round(77 * s), pW - Math.round(36 * s));
        }
      });
      y += pH + Math.round(14 * s);
    } else {
      y += Math.round(42 * s);
    }

    // HÀNG 2: CÁC MỨC GIÁ CHUẨN (NHẬN KHO / ĐI GIAO / NIÊM YẾT)
    if (basePills.length) {
      const bW = Math.floor((W - padX * 2 - gap * (basePills.length - 1)) / basePills.length);
      const bH = Math.round(88 * s);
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
        ctx.lineWidth = Math.max(1, Math.round(1.5 * s));
        roundRect(ctx, px, y, bW, bH, Math.round(11 * s));
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#6B675F';
        ctx.font = `700 ${Math.round(15 * s)}px "Montserrat", Arial, sans-serif`;
        ctx.fillText(pl.label, px + Math.round(16 * s), y + Math.round(15 * s), bW - Math.round(32 * s));

        const valColor = (pl.tone === 'brand' || pl.tone === 'brandSoft') ? '#C4161C'
                       : (pl.tone === 'green' ? '#176B45' : (pl.strike ? '#8A857C' : '#1A1918'));
        ctx.fillStyle = valColor;
        ctx.font = `800 ${Math.round(28 * s)}px "Montserrat", Arial, sans-serif`;
        const vx = px + Math.round(16 * s);
        const vy = y + Math.round(42 * s);
        ctx.fillText(pl.val, vx, vy, bW - Math.round(32 * s));

        // Gạch ngang nhẹ giá Niêm yết nếu có giá Kích cầu / Nhà Đẹp tốt hơn
        if (pl.strike) {
          const vw = Math.min(ctx.measureText(pl.val).width, bW - Math.round(32 * s));
          ctx.strokeStyle = '#8A857C';
          ctx.lineWidth = Math.max(1.5, Math.round(2 * s));
          ctx.beginPath();
          ctx.moveTo(vx, vy + Math.round(15 * s));
          ctx.lineTo(vx + vw, vy + Math.round(15 * s));
          ctx.stroke();
        }
      });
    }

    // Dải chữ ký tư vấn viên chân cùng
    const footLineY = H - Math.round(54 * s);
    ctx.strokeStyle = '#E4DFD5';
    ctx.lineWidth = Math.max(1, Math.round(1 * s));
    ctx.beginPath();
    ctx.moveTo(padX, footLineY);
    ctx.lineTo(W - padX, footLineY);
    ctx.stroke();

    ctx.fillStyle = '#4A4640';
    ctx.font = `600 ${Math.round(18 * s)}px "Montserrat", Arial, sans-serif`;
    ctx.textBaseline = 'middle';
    const sigText = opts.signature ? opts.signature : 'ĐỒNG TÂM BÁO GIÁ · Hotline 1900 63 65 65';
    ctx.fillText(sigText, padX, footLineY + Math.round(27 * s), W - padX * 2 - Math.round(200 * s));

    const dateStr = new Date().toLocaleDateString('vi-VN') + ' · V3.1';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#8A857C';
    ctx.font = `600 ${Math.round(16 * s)}px "Montserrat", Arial, sans-serif`;
    ctx.fillText(dateStr, W - padX, footLineY + Math.round(27 * s));
    ctx.textAlign = 'left';

    const out = await canvasToJpegOutputs(canvas);
    const suffix = opts.mode === 'dl' ? '_DL' : (opts.mode === 'km' ? '_GiaTot' : '_NY');
    return { ...out, name: safeBaseName + suffix + '.jpg', allPills: [...promoPills, ...basePills] };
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
          allPills: res.allPills
        });
      } catch (e) {
        console.warn('[DT-Export] Lỗi ảnh:', valid[i].code, e);
        failedCodes.push(valid[i].code);
      }
    }

    if (!readyList.length) {
      throw new Error('Không tải được ảnh từ Google Drive. Hãy chắc chắn đã cập nhật & Triển khai WebAPI_v3.1.gs mới nhất.');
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
        quality: opts.quality === 'raw' ? 'Nét cao 1800px' : (opts.quality === 'fast' ? 'Nhanh 1080px' : 'Chuẩn 1440px'),
        signature: opts.signature || '',
        items: logItems
      });
    }

    return { list: readyList, failedCodes };
  }

  function getReadyList() { return readyList; }
  function getReadyFiles() { return readyList.map(x => x.file); }

  return { run, getReadyList, getReadyFiles, clearReady, lhUrl };
})();
