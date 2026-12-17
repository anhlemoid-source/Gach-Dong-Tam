window.DT_EXPORT=(function(){
  function loadImageForCanvas(rawUrl,targetW){
    if(!rawUrl)return Promise.resolve(null);
    const tryLoad=src=>new Promise((res,rej)=>{const im=new Image();im.crossOrigin='anonymous';im.onload=()=>res(im);im.onerror=rej;im.src=src;});
    const direct=lhUrl(rawUrl,targetW), proxied='https://wsrv.nl/?url='+encodeURIComponent(direct)+'&w='+targetW+'&output=jpg&q=92';
    return tryLoad(direct).catch(()=>tryLoad(proxied)).catch(()=>null);
  }
  function drawRoundedRect(ctx,x,y,w,h,r){
    ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
  }
  async function generateCardFile(item,opts){
    const qMap={fast:{w:1080,q:.86},std:{w:1800,q:.92},orig:{w:2400,q:.95}}, cfg=qMap[opts.quality]||qMap.std;
    const W=cfg.w, s=W/1200, img=await loadImageForCanvas(item.img,W);
    if(opts.noPrice){
      if(!img)return null;
      const cw=Math.min(W,img.naturalWidth||W), ch=Math.round(cw*(img.naturalHeight/img.naturalWidth));
      const c=document.createElement('canvas');c.width=cw;c.height=ch;
      const ctx=c.getContext('2d');ctx.fillStyle='#FFF';ctx.fillRect(0,0,cw,ch);ctx.drawImage(img,0,0,cw,ch);
      const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',cfg.q));
      return new File([blob],item.code.replace(/[^\w-]/g,'_')+'_goc.jpg',{type:'image/jpeg'});
    }
    let imgH=Math.round(W*0.85);
    if(img&&img.naturalWidth>0)imgH=Math.round(W*Math.max(0.58,Math.min(1.32,img.naturalHeight/img.naturalWidth)));
    const primaryPriceVal=item.type==='gach'?fmt(item.giaM2):item.type==='ngoi'?fmt(item.gv):fmt(item.gt);
    const primaryUnit=item.type==='gach'?'/m²':item.type==='ngoi'?'/viên':'/thùng';
    const pills=getExportPills(item,opts.mode), px=Math.round(46*s), maxRowW=W-px*2, gapX=Math.round(14*s);
    const mCtx=document.createElement('canvas').getContext('2d'), pillRows=[];let curRow=[],curW=0;
    pills.forEach(p=>{
      mCtx.font='600 '+Math.round(22*s)+'px -apple-system,"Segoe UI",Roboto,sans-serif';const tw1=mCtx.measureText(p.lb+'  ').width;
      mCtx.font='800 '+Math.round(26*s)+'px -apple-system,"Segoe UI",Roboto,sans-serif';const tw2=mCtx.measureText(p.val).width;
      const bw=tw1+tw2+Math.round(34*s);
      if(curRow.length&&curW+gapX+bw>maxRowW){pillRows.push(curRow);curRow=[];curW=0;}
      curRow.push({...p,tw1,bw});curW+=(curRow.length>1?gapX:0)+bw;
    });
    if(curRow.length)pillRows.push(curRow);
    const footH=Math.round((234+pillRows.length*58)*s), c=document.createElement('canvas');c.width=W;c.height=imgH+footH;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#F8FAFC';ctx.fillRect(0,0,W,imgH);
    if(img){
      const ir=img.naturalWidth/img.naturalHeight, tr=W/imgH;let dw=W,dh=imgH,dx=0,dy=0;
      if(ir>tr){dh=Math.round(W/ir);dy=Math.round((imgH-dh)/2);}else{dw=Math.round(imgH*ir);dx=Math.round((W-dw)/2);}
      ctx.drawImage(img,dx,dy,dw,dh);
    }else{
      ctx.fillStyle='#F1F5F9';ctx.fillRect(0,0,W,imgH);ctx.fillStyle='#94A3B8';ctx.font='600 '+Math.round(30*s)+'px -apple-system,sans-serif';
      ctx.textAlign='center';ctx.fillText('ĐỒNG TÂM · CHƯA CẬP NHẬT HÌNH ẢNH',W/2,imgH/2);ctx.textAlign='left';
    }
    const grad=ctx.createLinearGradient(0,imgH,0,imgH+footH);grad.addColorStop(0,'#FFF');grad.addColorStop(1,'#F6F5F2');
    ctx.fillStyle=grad;ctx.fillRect(0,imgH,W,footH);
    ctx.fillStyle='#9E1B22';ctx.fillRect(0,imgH,W,Math.round(5*s));
    ctx.fillStyle='#D6B98C';ctx.fillRect(0,imgH+Math.round(5*s),W,Math.round(2*s));
    let y=imgH+Math.round(62*s);
    ctx.fillStyle='#0F172A';ctx.font='800 '+Math.round(42*s)+'px -apple-system,"Segoe UI",Roboto,sans-serif';ctx.fillText(item.code,px,y);
    const codeW=ctx.measureText(item.code).width;
    if(item.size){
      ctx.font='700 '+Math.round(22*s)+'px -apple-system,"Segoe UI",Roboto,sans-serif';
      const szW=ctx.measureText(item.size).width+Math.round(28*s), pillX=px+codeW+Math.round(16*s);
      if(pillX+szW<W-Math.round(230*s)){drawRoundedRect(ctx,pillX,y-Math.round(28*s),szW,Math.round(38*s),Math.round(10*s));ctx.fillStyle='#EEF2F6';ctx.fill();ctx.fillStyle='#334155';ctx.fillText(item.size,pillX+Math.round(14*s),y-Math.round(2*s));}
    }
    ctx.textAlign='right';ctx.fillStyle='#9E1B22';ctx.font='italic 900 '+Math.round(28*s)+'px -apple-system,"Segoe UI",Roboto,sans-serif';ctx.fillText('DONGTAM',W-px,y-Math.round(6*s));
    ctx.fillStyle='#94A3B8';ctx.font='italic 500 '+Math.round(15*s)+'px -apple-system,"Segoe UI",Roboto,sans-serif';ctx.fillText('Vì cuộc sống tươi đẹp',W-px,y+Math.round(16*s));ctx.textAlign='left';
    y+=Math.round(58*s);
    ctx.fillStyle='#64748B';ctx.font='500 '+Math.round(26*s)+'px -apple-system,"Segoe UI",Roboto,sans-serif';ctx.fillText('Giá niêm yết',px,y);
    const lblW=ctx.measureText('Giá niêm yết').width, hasDlOrKm=opts.mode==='dl'&&pills.some(p=>p.lb!=='Giá thùng');
    ctx.fillStyle=hasDlOrKm?'#334155':'#9E1B22';ctx.font='800 '+Math.round(38*s)+'px -apple-system,"Segoe UI",Roboto,sans-serif';ctx.fillText(primaryPriceVal,px+lblW+Math.round(16*s),y);
    const valW=ctx.measureText(primaryPriceVal).width;
    ctx.fillStyle='#64748B';ctx.font='600 '+Math.round(23*s)+'px -apple-system,"Segoe UI",Roboto,sans-serif';ctx.fillText(primaryUnit+' (đã gồm VAT)',px+lblW+valW+Math.round(18*s),y);
    pillRows.forEach(row=>{
      y+=Math.round(58*s);let cx=px;const bh=Math.round(44*s);
      row.forEach(p=>{
        drawRoundedRect(ctx,cx,y-Math.round(32*s),p.bw,bh,Math.round(10*s));ctx.fillStyle=p.bg;ctx.fill();ctx.strokeStyle=p.bd;ctx.lineWidth=Math.max(1,1.5*s);ctx.stroke();
        ctx.fillStyle='#475569';ctx.font='600 '+Math.round(22*s)+'px -apple-system,"Segoe UI",Roboto,sans-serif';ctx.fillText(p.lb,cx+Math.round(16*s),y-Math.round(2*s));
        ctx.fillStyle=p.fg;ctx.font='800 '+Math.round(26*s)+'px -apple-system,"Segoe UI",Roboto,sans-serif';ctx.fillText(p.val,cx+Math.round(16*s)+p.tw1,y-Math.round(1*s));
        cx+=p.bw+gapX;
      });
    });
    const sepY=imgH+footH-Math.round(62*s);ctx.strokeStyle='#E5E7EB';ctx.lineWidth=Math.max(1,1.5*s);ctx.beginPath();ctx.moveTo(px,sepY);ctx.lineTo(W-px,sepY);ctx.stroke();
    const botY=imgH+footH-Math.round(24*s);ctx.fillStyle='#64748B';ctx.font='500 '+Math.round(21*s)+'px -apple-system,"Segoe UI",Roboto,sans-serif';
    let specTxt=item.spec||'';const maxSpecW=W*0.56;while(specTxt.length>10&&ctx.measureText(specTxt).width>maxSpecW)specTxt=specTxt.slice(0,-4)+'...';ctx.fillText(specTxt,px,botY);
    const sig=(opts.sig||'').trim();
    if(sig){ctx.textAlign='right';ctx.fillStyle='#334155';ctx.font='600 '+Math.round(21*s)+'px -apple-system,"Segoe UI",Roboto,sans-serif';ctx.fillText(sig,W-px,botY);const sigW=ctx.measureText(sig).width;ctx.fillStyle='#C59B5F';ctx.fillText('✦ ',W-px-sigW-Math.round(4*s),botY);ctx.textAlign='left';}
    const blob=await new Promise(r=>c.toBlob(r,'image/jpeg',cfg.q));
    return new File([blob],item.code.replace(/[^\w-]/g,'_')+'_DongTam.jpg',{type:'image/jpeg'});
  }
  async function runExport(items,noPrice,previewOnly){
    closeModals();readyUrls.forEach(u=>URL.revokeObjectURL(u));readyFiles=[];readyUrls=[];
    el('pv-grid').innerHTML='';el('pv-foot').style.display='none';el('pv-loading').style.display='block';
    el('pv-title').textContent='🎨 Đang tạo ảnh báo giá...';el('pv-sub').textContent='Đang xử lý '+items.length+' mẫu ('+(gaMode==='le'?'Khách lẻ':'Đại lý / KM')+')';
    el('bd').classList.add('open');el('pv-modal').classList.add('open');
    const opts={mode:gaMode,quality:gaQual,noPrice,sig:consultantSig};
    for(let i=0;i<items.length;i++){
      el('pv-prog').textContent='Đang tạo ảnh '+(i+1)+' / '+items.length+': '+items[i].code;
      const file=await generateCardFile(items[i],opts);
      if(file){readyFiles.push(file);readyUrls.push(URL.createObjectURL(file));}
    }
    el('pv-loading').style.display='none';
    if(!readyFiles.length){el('pv-title').textContent='Không có ảnh để xuất';el('pv-sub').textContent='Các mẫu đã chọn hiện chưa có hình ảnh công khai.';return;}
    const totalMB=(readyFiles.reduce((a,f)=>a+f.size,0)/1048576).toFixed(2);
    el('pv-title').textContent='✨ Đã tạo '+readyFiles.length+' hình ảnh ('+totalMB+' MB)';
    el('pv-sub').textContent='Bấm "Mở chia sẻ Zalo / AirDrop" hoặc lưu từng ảnh bên dưới';
    el('pv-grid').innerHTML=readyUrls.map((u,i)=>`<div class="pv-card"><img src="${u}" onclick="zoomSrc('${u}')" alt=""><div class="pv-act"><button onclick="copyOneImg(${i})">📋 Copy ảnh</button><button onclick="downloadOne(${i})">⬇️ Lưu ảnh</button></div></div>`).join('');
    el('pv-foot').style.display='flex';
    const canShareFiles=!!(navigator.canShare&&navigator.canShare({files:readyFiles}));
    el('pv-btn-native').style.display=canShareFiles?'inline-flex':'none';
    if(!previewOnly&&canShareFiles){try{await navigator.share({files:readyFiles,title:'Báo giá Đồng Tâm'});}catch(e){}}
  }
  async function triggerNativeShare(){if(!readyFiles.length)return;try{await navigator.share({files:readyFiles,title:'Báo giá Đồng Tâm'});}catch(e){if(e.name!=='AbortError')toast('Thiết bị không hỗ trợ chia sẻ trực tiếp, hãy bấm Lưu ảnh.');}}
  async function copyOneImg(i){try{const img=new Image();img.src=readyUrls[i];await new Promise(r=>img.onload=r);const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;c.getContext('2d').drawImage(img,0,0);const b=await new Promise(r=>c.toBlob(r,'image/png'));await navigator.clipboard.write([new ClipboardItem({'image/png':b})]);toast('Đã copy ảnh! Vào Zalo bấm Dán.');}catch(e){toast('Trình duyệt chặn copy ảnh, hãy bấm Lưu ảnh.');}}
  function downloadOne(i){const a=document.createElement('a');a.href=readyUrls[i];a.download=readyFiles[i].name;a.click();}
  function downloadAllReady(){readyFiles.forEach((_,i)=>setTimeout(()=>downloadOne(i),i*220));toast('Đang tải '+readyFiles.length+' hình ảnh...');}
  return {runExport,triggerNativeShare,copyOneImg,downloadOne,downloadAllReady};
})();
