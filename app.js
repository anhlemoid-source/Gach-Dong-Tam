const LH='https://lh3.googleusercontent.com/d/';
const CSV_SP='https://docs.google.com/spreadsheets/d/e/2PACX-1vRcb_JLFW9N1iNa_TNLNL3SF06MgEXwKxgMglYMzlxHzEmChDocR97lA57PupRzUdMvH64nac-pkMjO/pub?gid=0&single=true&output=csv';
const API_URL='https://script.google.com/macros/s/AKfycbwpwJGYPM6i4UimJ_Ne8GBHl9nCL3bmHohJDlVc2q9a3z5ugecAQaiUBXrOHXoJdQdW/exec';

let products=[], ngoiList=[], kinhList=[], cart=[], gioAnh=[];
try{cart=JSON.parse(localStorage.getItem('dt_cart_v3')||'[]');}catch(e){}
try{gioAnh=JSON.parse(localStorage.getItem('dt_gioanh_v1')||'[]');}catch(e){}
let gaMode=localStorage.getItem('dt_ga_mode')||'le', gaQual=localStorage.getItem('dt_ga_qual')||'std';
let consultantSig=localStorage.getItem('dt_sig')||'Chuyên viên tư vấn Tấn Anh';
let curNganh='all', curSize='all', onlyImg=false, curPage=0, salePage=0, sf='all', curTab='danhmuc';
let tabDirty={danhmuc:true,tra:true,ngoi:true,kinh:true,sale:true,don:true};
let curP=null, dpU='m2', curNk=null, curNkT='ngoi', readyFiles=[], readyUrls=[];
const PG=20, el=id=>document.getElementById(id);

function toast(m){const t=el('toast');t.textContent=m;t.style.display='block';clearTimeout(t._t);t._t=setTimeout(()=>t.style.display='none',2400);}
function esc(s){return String(s||'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));}
function fmt(n){return n>0?Math.round(n).toLocaleString('vi-VN')+'đ':'Liên hệ';}
function num(v){if(!v)return 0;let s=String(v).replace(/[^\d.,-]/g,'').trim();if(!s)return 0;if(s.includes('.')&&s.includes(','))s=s.replace(/\./g,'').replace(',','.');else if(s.includes(',')){const p=s.split(',');s=p[p.length-1].length===3?s.replace(/,/g,''):s.replace(',','.');}else if(s.includes('.')){const p=s.split('.');if(p[p.length-1].length===3)s=s.replace(/\./g,'');}return parseFloat(s)||0;}
function bestP(p){const a=[p.giaKC,p.giaND].filter(x=>x>0);return a.length?Math.min(...a):p.giaM2;}
function fullImg(u){if(!u||String(u).includes('['))return '';return String(u).startsWith('http')?u:LH+u;}
function lhUrl(u,sz){const f=fullImg(u);if(!f)return '';if(f.includes('lh3.googleusercontent.com/d/')&&!f.includes('=')&&!f.includes('?'))return f+'=s'+sz;return f;}
function zoomSrc(src){const f=fullImg(src);if(!f)return;el('lb-img').src=f;el('lb').classList.add('open');}
function parseCSV(t){const rows=[];let r=[],c='',q=false;for(let i=0;i<t.length;i++){const ch=t[i],n=t[i+1];if(q){if(ch==='"'&&n==='"'){c+='"';i++;}else if(ch==='"')q=false;else c+=ch;}else{if(ch==='"')q=true;else if(ch===','){r.push(c);c='';}else if(ch==='\n'||ch==='\r'){if(ch==='\r'&&n==='\n')i++;r.push(c);if(r.some(x=>x.trim()!==''))rows.push(r);r=[];c='';}else c+=ch;}}if(c||r.length){r.push(c);rows.push(r);}return rows;}

function loadFromSnap(snap){
  if(!snap)return;
  products=(snap.s||[]).map(r=>({ma:r[0],kt:r[1],cn:r[2],kg:num(r[2]),nh:r[3],qc:r[4],m2:r[5]||1,bm:r[6],giaM2:r[7],giaTh:Math.round((r[7]||0)*(r[5]||1)),giaKho:r[8],giaGiao:r[9],giaKC:r[10],giaND:r[11],img:fullImg(r[12])}));
  ngoiList=(snap.n||[]).map(r=>{const key=r[2]||r[1]+(r[3]?'_'+r[3]:''),disp=r[2]?r[1]+' '+r[2]:r[1];return{key,ma:r[2],mau:r[3],pl:r[0],ten:r[1],disp,qc:r[4],vt:r[5]||1,gv:r[6],gt:r[7],k1:r[8],k2:r[9],g1:r[10],g2:r[11],img:fullImg(r[12])};});
  kinhList=(snap.k||[]).map(r=>({ma:r[0],qc:r[1],vt:r[2]||16,gt:r[3],gv:r[4],k1:r[5],k2:r[6],k3:r[7],g1:r[8],g2:r[9],g3:r[10],img:fullImg(r[11])}));
}
function mapSanPham(list){return (list||[]).filter(r=>r.Ma_Gach).map(r=>{const m2=num(r.M2_Moi_Thung)||1,giaM2=num(r.Gia_Niem_Yet_M2);return{ma:r.Ma_Gach,kt:r.Kich_Thuoc||'',cn:r.Can_Nang||'',kg:num(r.Can_Nang),nh:r.Nganh_Hang||'',qc:r.Quy_Cach||'',m2,bm:r.Be_Mat_Tinh_Nang||'',giaM2,giaTh:num(r.Gia_Niem_Yet_Thung)||Math.round(giaM2*m2),giaKho:num(r.Gia_Tai_Kho),giaGiao:num(r.Gia_Di_Giao),giaKC:num(r.Gia_Khuyen_Mai_KC),giaND:num(r.Gia_Khuyen_Mai_Nha_Dep),img:fullImg(r.Link_Anh||'')};});}
function mapNgoi(list){return (list||[]).filter(r=>r.Ten_SP).map(r=>{const ma=r.Ma_SP||'',mau=r.Mau_Sac||'',ten=r.Ten_SP,key=ma||ten+(mau?'_'+mau:''),disp=ma?ten+' '+ma:ten;return{key,ma,mau,pl:r.Phan_Loai||'',ten,disp,qc:r.Quy_Cach_mm||'',vt:num(r.Vien_Moi_Thung)||1,gv:num(r.Gia_Le_Vien_VAT),gt:num(r.Gia_Le_Thung_VAT),k1:num(r.DL_Kho_Duoi_1500),k2:num(r.DL_Kho_Tu_1500),g1:num(r.DL_Giao_Duoi_1500),g2:num(r.DL_Giao_Tu_1500),img:fullImg(r.Link_Anh||'')};});}
function mapKinh(list){return (list||[]).filter(r=>r.Ma_Hang).map(r=>({ma:r.Ma_Hang,qc:r.Quy_Cach_cm||'',vt:num(r.Vien_Moi_Thung)||16,gt:num(r.Gia_Le_Thung_VAT),gv:num(r.Gia_Le_Vien_VAT),k1:num(r.DL_Kho_Duoi_20),k2:num(r.DL_Kho_21_49),k3:num(r.DL_Kho_Tu_50),g1:num(r.DL_Giao_Duoi_20),g2:num(r.DL_Giao_21_49),g3:num(r.DL_Giao_Tu_50),img:fullImg(r.Link_Anh||'')}));}
function csvToObjs(txt){const rows=parseCSV(txt);if(rows.length<2)return [];const h=rows[0].map(x=>x.trim());return rows.slice(1).map(r=>{const o={};h.forEach((k,i)=>{if(k)o[k]=(r[i]||'').trim();});return o;});}

function syncStatus(tag){el('sync-status').textContent=`v7.1 · ${products.length} gạch · ${ngoiList.length} ngói · ${kinhList.length} kính${tag||''}`;}
function refreshUI(){refreshGioAnhData();tabDirty={danhmuc:true,tra:true,ngoi:true,kinh:true,sale:true,don:true};renderActiveTab();updBadges();updGaFab();}
function renderActiveTab(){
  if(!tabDirty[curTab])return;
  if(curTab==='danhmuc')buildHome();
  else if(curTab==='tra'){if(!el('sz-bar').children.length)buildHome();renderList();}
  else if(curTab==='ngoi')renderNgoi();
  else if(curTab==='kinh')renderKinh();
  else if(curTab==='sale')renderSale();
  else if(curTab==='don')renderDon();
  tabDirty[curTab]=false;
}
function markProductTabsDirty(){tabDirty.tra=tabDirty.ngoi=tabDirty.kinh=tabDirty.sale=true;renderActiveTab();}

/* ===== KHỞI ĐỘNG TỨC THÌ (< 0.05s) ===== */
function bootInstant(){
  let usedCache=false;
  try{
    const raw=localStorage.getItem('dt_cache_v71');
    if(raw){const c=JSON.parse(raw);if(c&&c.p&&c.p.length){products=c.p;ngoiList=c.n||[];kinhList=c.k||[];usedCache=true;}}
  }catch(e){}
  if(!usedCache && window.DT_SNAP) loadFromSnap(window.DT_SNAP);
  refreshUI();
  syncStatus(' · ⚡');
}

/* ===== ĐỒNG BỘ QUA JSONP (TYPE: SCRIPT — KHÔNG LỖI CORS/302 TRÊN ZALO & SAFARI) ===== */
function fetchJSONP(url, timeoutMs){
  return new Promise((resolve, reject)=>{
    const cbName='dtCb_'+Date.now()+'_'+Math.floor(Math.random()*9999);
    let done=false;
    const sc=document.createElement('script');
    const clean=()=>{
      done=true; clearTimeout(tm);
      try{delete window[cbName];}catch(e){window[cbName]=undefined;}
      if(sc.parentNode) sc.parentNode.removeChild(sc);
    };
    const tm=setTimeout(()=>{if(!done){clean();reject(new Error('timeout'));}}, timeoutMs||8000);
    window[cbName]=data=>{if(!done){clean();resolve(data);}};
    sc.onerror=()=>{if(!done){clean();reject(new Error('jsonp_err'));}};
    sc.async=true;
    sc.src=url+(url.includes('?')?'&':'?')+'callback='+cbName;
    document.head.appendChild(sc);
  });
}

function applyApiPayload(data, manual){
  const sp=mapSanPham(data.sanPham), ng=mapNgoi(data.ngoi), kn=mapKinh(data.gachKinh);
  if(sp.length)products=sp;
  if(ng.length)ngoiList=ng;
  if(kn.length)kinhList=kn;
  try{localStorage.setItem('dt_cache_v71',JSON.stringify({p:products,n:ngoiList,k:kinhList}));}catch(e){}
  refreshUI(); syncStatus(' · ✓');
  if(manual) toast('Đã cập nhật giá mới nhất!');
}

async function syncRemote(manual){
  if(manual) toast('Đang đồng bộ giá mới từ Google Sheets...');
  const url=API_URL+(manual?'?t='+Date.now():'');
  // Ưu tiên 1: JSONP (Type: script) — siêu mượt trên Zalo WebView & Safari iOS
  try{
    const data=await fetchJSONP(url, 8500);
    if(data && data.sanPham){ applyApiPayload(data, manual); return; }
  }catch(e){}
  // Dự phòng 2: fetch JSON nếu WebAPI.gs chưa cập nhật bản hỗ trợ JSONP
  const ctrl=new AbortController();
  const tm=setTimeout(()=>ctrl.abort(), 10000);
  try{
    const res=await fetch(url,{signal:ctrl.signal});
    clearTimeout(tm);
    const data=await res.json();
    if(data && data.sanPham){ applyApiPayload(data, manual); return; }
  }catch(e){ clearTimeout(tm); }
  // Dự phòng 3: CSV bảng San_Pham qua Google CDN
  try{
    const r2=await fetch(CSV_SP+(manual?'&t='+Date.now():''));
    if(r2.ok){
      const sp=mapSanPham(csvToObjs(await r2.text()));
      if(sp.length){
        products=sp;
        try{localStorage.setItem('dt_cache_v71',JSON.stringify({p:products,n:ngoiList,k:kinhList}));}catch(e){}
        refreshUI(); syncStatus(' · ✓');
        if(manual) toast('Đã cập nhật bảng gạch từ Google Sheets!');
        return;
      }
    }
  }catch(e){}
  syncStatus(' · ⚡');
  if(manual) toast('Google phản hồi chậm, đang dùng dữ liệu đã lưu.');
}

/* ===== NẠP LƯỜI MODULE XUẤT ẢNH (export.js) CHỈ KHI NGƯỜI DÙNG BẤM ===== */
let _expReady=null;
function ensureExportLib(){
  if(window.DT_EXPORT) return Promise.resolve(window.DT_EXPORT);
  if(!_expReady){
    _expReady=new Promise((resolve,reject)=>{
      const sc=document.createElement('script');
      sc.src='export.js?v=71';
      sc.onload=()=>resolve(window.DT_EXPORT);
      sc.onerror=()=>{_expReady=null;reject(new Error('load_export_err'));};
      document.head.appendChild(sc);
    });
  }
  return _expReady;
}

/* ===== GIỎ ẢNH (NHẸ — CHỈ XỬ LÝ CHỌN MẪU) ===== */
function makeGaItem(type,key){
  if(type==='gach'){const p=products.find(x=>x.ma===key);return p?{id:'g:'+p.ma,type:'gach',key:p.ma,code:p.ma,size:p.kt,spec:[p.qc,p.nh,p.bm].filter(Boolean).join(' · '),img:p.img,giaM2:p.giaM2,giaTh:p.giaTh,giaKho:p.giaKho,giaGiao:p.giaGiao,giaKC:p.giaKC,giaND:p.giaND}:null;}
  if(type==='ngoi'){const n=ngoiList.find(x=>x.key===key||x.ten===key);return n?{id:'n:'+n.key,type:'ngoi',key:n.key,code:n.disp,size:n.mau?n.mau+' · '+n.qc+' mm':n.qc+' mm',spec:n.vt+' viên/thùng · '+n.pl,img:n.img,gv:n.gv,gt:n.gt,k1:n.k1,k2:n.k2,g1:n.g1,g2:n.g2}:null;}
  const k=kinhList.find(x=>x.ma===key);return k?{id:'k:'+k.ma,type:'kinh',key:k.ma,code:'Gạch kính '+k.ma,size:k.qc+' cm',spec:k.vt+' viên/thùng · Gạch kính Đồng Tâm',img:k.img,gt:k.gt,gv:k.gv,k1:k.k1,k3:k.k3,g1:k.g1,g3:k.g3}:null;
}
function refreshGioAnhData(){gioAnh=gioAnh.map(it=>makeGaItem(it.type,it.key||(it.id?it.id.slice(2):''))||it);try{localStorage.setItem('dt_gioanh_v1',JSON.stringify(gioAnh));}catch(e){}}
function isPicked(id){return gioAnh.some(x=>x.id===id);}
function togglePick(ev,type,key){
  ev.stopPropagation();
  const id=(type==='gach'?'g:':type==='ngoi'?'n:':'k:')+key, idx=gioAnh.findIndex(x=>x.id===id);
  if(idx>=0){gioAnh.splice(idx,1);toast('Đã bỏ khỏi Giỏ ảnh');}
  else{if(gioAnh.length>=10)return toast('Tối đa 10 mẫu mỗi đợt gửi!');const it=makeGaItem(type,key);if(!it)return;gioAnh.push(it);toast('Đã thêm vào Giỏ ảnh ('+gioAnh.length+')');}
  try{localStorage.setItem('dt_gioanh_v1',JSON.stringify(gioAnh));}catch(e){}
  updGaFab();markProductTabsDirty();
}
function updGaFab(){const n=gioAnh.length;el('ga-fab-cnt').textContent=n;el('ga-fab').classList.toggle('show',n>0);}

function getExportPills(item,mode){
  const pills=[];
  if(item.type==='gach'){
    if(mode==='dl'){
      if(item.giaKho>0)pills.push({lb:'Nhận kho',val:fmt(item.giaKho)+'/m²',bg:'#F0FDF4',fg:'#15803D',bd:'#BBF7D0'});
      if(item.giaGiao>0)pills.push({lb:'Đi giao',val:fmt(item.giaGiao)+'/m²',bg:'#EFF6FF',fg:'#0B63CE',bd:'#BFDBFE'});
      if(item.giaKC>0)pills.push({lb:'KM Kích cầu',val:fmt(item.giaKC)+'/m²',bg:'#FDF2F2',fg:'#9E1B22',bd:'#F4D0D2'});
      if(item.giaND>0)pills.push({lb:'KM Nhà đẹp',val:fmt(item.giaND)+'/m²',bg:'#FFFBEB',fg:'#B45309',bd:'#FDE68A'});
      if(!pills.length&&item.giaTh>0)pills.push({lb:'Giá thùng',val:fmt(item.giaTh)+'/thùng',bg:'#F8FAFC',fg:'#334155',bd:'#E2E8F0'});
    }else if(item.giaTh>0)pills.push({lb:'Đóng gói',val:fmt(item.giaTh)+'/thùng',bg:'#F8FAFC',fg:'#334155',bd:'#E2E8F0'});
  }else if(item.type==='ngoi'){
    if(mode==='dl'&&(item.k1>0||item.g1>0)){
      if(item.k1>0)pills.push({lb:'Nhận kho',val:fmt(item.k2||item.k1)+'/v',bg:'#F0FDF4',fg:'#15803D',bd:'#BBF7D0'});
      if(item.g1>0)pills.push({lb:'Đi giao',val:fmt(item.g2||item.g1)+'/v',bg:'#EFF6FF',fg:'#0B63CE',bd:'#BFDBFE'});
    }else if(item.gt>0)pills.push({lb:'Giá thùng',val:fmt(item.gt)+'/thùng',bg:'#F8FAFC',fg:'#334155',bd:'#E2E8F0'});
  }else{
    if(mode==='dl'&&(item.k1>0||item.g1>0)){
      if(item.k1>0)pills.push({lb:'Nhận kho',val:fmt(item.k3||item.k1)+'/th',bg:'#F0FDF4',fg:'#15803D',bd:'#BBF7D0'});
      if(item.g1>0)pills.push({lb:'Đi giao',val:fmt(item.g3||item.g1)+'/th',bg:'#EFF6FF',fg:'#0B63CE',bd:'#BFDBFE'});
    }else if(item.gv>0)pills.push({lb:'Đơn giá lẻ',val:fmt(item.gv)+'/viên',bg:'#F8FAFC',fg:'#334155',bd:'#E2E8F0'});
  }
  return pills;
}
function gaPricePreviewText(it){
  const pills=getExportPills(it,gaMode);
  if(gaMode==='le'){const ny=it.type==='gach'?fmt(it.giaM2)+'/m²':it.type==='ngoi'?fmt(it.gv)+'/v':fmt(it.gt)+'/th';return 'Niêm yết: <b>'+ny+'</b>';}
  if(!pills.length)return 'Chưa có giá Đại lý / KM · dùng Niêm yết';
  return pills.map(p=>'<span style="color:'+p.fg+';font-weight:700">'+p.lb+': '+p.val+'</span>').join(' · ');
}
function renderGaList(){
  el('ga-list').innerHTML=gioAnh.length?gioAnh.map((it,i)=>`<div class="ga-item">${it.img?`<img class="ga-thumb" src="${esc(lhUrl(it.img,160))}" alt="">`:`<div class="ga-thumb" style="display:flex;align-items:center;justify-content:center;font-size:16px">🔲</div>`}<div style="flex:1;min-width:0"><div style="font-size:13px;font-weight:800;color:var(--navy);white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(it.code)}</div><div style="font-size:11px;color:var(--muted)">${esc(it.size)}</div><div style="font-size:11.5px;margin-top:2px;line-height:1.35">${gaPricePreviewText(it)}</div></div><button class="ga-pv-btn" onclick="previewOneItem(${i})">Xem mẫu</button><button class="ga-rm" onclick="removeGa(${i})">×</button></div>`).join(''):'<div style="text-align:center;padding:24px;color:var(--muted);font-size:13px">Giỏ ảnh đang trống.</div>';
}
function openGioAnh(){
  refreshGioAnhData();el('ga-title-cnt').textContent=gioAnh.length;el('ga-sub-cnt').textContent=gioAnh.length;el('ga-sig').value=consultantSig;syncGaOpts();
  const hasImgCnt=gioAnh.filter(x=>x.img).length;el('ga-btn-send').textContent='📤 Gửi '+gioAnh.length+' ảnh qua Zalo';el('ga-btn-raw').textContent='🏢 Gửi ảnh công ty, không in giá ('+hasImgCnt+'/'+gioAnh.length+' mẫu)';
  renderGaList();el('bd').classList.add('open');el('ga-sheet').classList.add('open');
  ensureExportLib().catch(()=>{});
}
function setGaMode(m){gaMode=m;localStorage.setItem('dt_ga_mode',m);syncGaOpts();renderGaList();}
function setGaQual(q){gaQual=q;localStorage.setItem('dt_ga_qual',q);syncGaOpts();}
function saveSig(v){consultantSig=v;localStorage.setItem('dt_sig',v);}
function syncGaOpts(){
  el('ga-m-le').classList.toggle('on',gaMode==='le');el('ga-m-dl').classList.toggle('on',gaMode==='dl');
  ['fast','std','orig'].forEach(k=>el('ga-q-'+k).classList.toggle('on',gaQual===k));
  el('ga-q-desc').textContent={fast:'nhẹ, gửi nhanh qua 4G (≈1080 px)',std:'nét, cân bằng (≈1800 px)',orig:'siêu nét, phóng to rõ vân (≈2400 px)'}[gaQual];
}
function removeGa(i){gioAnh.splice(i,1);try{localStorage.setItem('dt_gioanh_v1',JSON.stringify(gioAnh));}catch(e){}updGaFab();markProductTabsDirty();if(gioAnh.length)openGioAnh();else closeModals();}
function clearGioAnh(){gioAnh=[];try{localStorage.setItem('dt_gioanh_v1','[]');}catch(e){}updGaFab();markProductTabsDirty();closeModals();toast('Đã xóa giỏ ảnh');}

async function runExport(items,noPrice,previewOnly){
  try{
    const mod=await ensureExportLib();
    await mod.runExport(items,noPrice,previewOnly);
  }catch(e){
    toast('Không tải được bộ xuất ảnh, hãy tải lại trang.');
  }
}
function shareSingleCurrent(noPrice){if(!curP)return;const it=makeGaItem('gach',curP.ma);if(it)runExport([it],noPrice,false);}
function shareSingleNK(noPrice){if(!curNk)return;const it=makeGaItem(curNkT,curNkT==='ngoi'?curNk.key:curNk.ma);if(it)runExport([it],noPrice,false);}
function previewOneItem(i){refreshGioAnhData();if(gioAnh[i])runExport([gioAnh[i]],false,true);}
function exportAndShareBatch(noPrice){refreshGioAnhData();if(!gioAnh.length)return toast('Chưa chọn mẫu nào');runExport(gioAnh,noPrice,false);}
function triggerNativeShare(){if(window.DT_EXPORT)window.DT_EXPORT.triggerNativeShare();}
function copyOneImg(i){if(window.DT_EXPORT)window.DT_EXPORT.copyOneImg(i);}
function downloadOne(i){if(window.DT_EXPORT)window.DT_EXPORT.downloadOne(i);}
function downloadAllReady(){if(window.DT_EXPORT)window.DT_EXPORT.downloadAllReady();}

/* ===== HIỂN THỊ CÁC TAB ===== */
function buildHome(){
  const por=products.filter(p=>p.nh.toLowerCase().includes('porcelain')).length, cer=products.filter(p=>p.nh.toLowerCase().includes('ceramic')).length, sal=products.filter(p=>p.giaKC>0||p.giaND>0).length;
  el('home-nganh').innerHTML=`<div class="cat-card" onclick="goGach('all','all')"><div class="cat-ic">🔲</div><div class="cat-n">Gạch ốp lát</div><div class="cat-c">${products.length} mã</div></div><div class="cat-card" onclick="swTab('ngoi')"><div class="cat-ic">🏠</div><div class="cat-n">Ngói tráng men</div><div class="cat-c">${ngoiList.length} mẫu</div></div><div class="cat-card" onclick="swTab('kinh')"><div class="cat-ic">💎</div><div class="cat-n">Gạch kính</div><div class="cat-c">${kinhList.length} mã</div></div><div class="cat-card" style="background:var(--brand-soft);border-color:var(--brand-bd)" onclick="swTab('sale')"><div class="cat-ic">🔥</div><div class="cat-n" style="color:var(--brand)">Đang Sale</div><div class="cat-c">${sal} mã</div></div><div class="cat-card" onclick="goGach('Porcelain','all')"><div class="cat-ic">⬜</div><div class="cat-n">Porcelain</div><div class="cat-c">${por} mã</div></div><div class="cat-card" onclick="goGach('Ceramic','all')"><div class="cat-ic">🧱</div><div class="cat-n">Ceramic</div><div class="cat-c">${cer} mã</div></div>`;
  const sm={};products.forEach(p=>{if(p.kt)sm[p.kt]=(sm[p.kt]||0)+1;});
  const szs=Object.keys(sm).sort((a,b)=>sm[b]-sm[a]);
  el('home-size').innerHTML=szs.map(s=>`<div class="cat-card" onclick="goGach('all','${esc(s)}')"><div class="cat-n">${esc(s)}</div><div class="cat-c">${sm[s]} mã</div></div>`).join('');
  el('sz-bar').innerHTML=`<div class="sz-i ${curSize==='all'?'on':''}" onclick="setSize('all')">Tất cả</div>`+szs.map(s=>`<div class="sz-i ${curSize===s?'on':''}" onclick="setSize('${esc(s)}')">${esc(s.replace(' cm',''))}</div>`).join('');
}
function goGach(n,s){curNganh=n;curSize=s;curPage=0;swTab('tra');syncF();renderList();}
function swTab(t){curTab=t;document.querySelectorAll('.tc').forEach(x=>x.classList.remove('on'));el('tab-'+t).classList.add('on');['danhmuc','tra','ngoi','kinh','sale','don'].forEach(k=>{el('bn-'+k)&&el('bn-'+k).classList.toggle('on',k===t);el('sn-'+k)&&el('sn-'+k).classList.toggle('on',k===t);});if(t==='don')tabDirty.don=true;renderActiveTab();window.scrollTo(0,0);}
function setNganh(n){curNganh=n;curPage=0;syncF();renderList();}
function setSize(s){curSize=s;curPage=0;syncF();renderList();}
function syncF(){el('f-all').classList.toggle('on',curNganh==='all');el('f-por').classList.toggle('on',curNganh==='Porcelain');el('f-cer').classList.toggle('on',curNganh==='Ceramic');el('f-img').classList.toggle('on',onlyImg);document.querySelectorAll('#sz-bar .sz-i').forEach(x=>{const t=x.textContent.trim();x.classList.toggle('on',(curSize==='all'&&t==='Tất cả')||curSize.replace(' cm','')===t);});}
function cardHTML(p){
  const b=bestP(p), km=p.giaKC>0||p.giaND>0, pk=isPicked('g:'+p.ma);
  return `<div class="p-card ${pk?'picked':''}" onclick="openDP('${esc(p.ma)}')"><button class="pick-chk ${pk?'on':''}" onclick="togglePick(event,'gach','${esc(p.ma)}')">✓</button><div class="p-img">${p.kt?`<span class="t-sz">${esc(p.kt.replace(' cm',''))}</span>`:''}${km?'<span class="t-km">SALE</span>':''}${p.img?`<img src="${esc(lhUrl(p.img,200))}" loading="lazy" decoding="async" alt="${esc(p.ma)}" onerror="this.outerHTML='<div class=noimg>Chưa có ảnh</div>'">`:'<div class="noimg">Chưa có ảnh</div>'}</div><div class="p-bd"><div class="p-cd">${esc(p.ma)}</div><div class="p-mt">${esc(p.nh)}${p.bm?' · '+esc(p.bm):''}<br>${esc(p.qc)}</div><div class="p-pr"><div class="p-row"><span>Niêm yết</span><b class="p-ny">${fmt(p.giaM2)}</b></div>${p.giaKho>0?`<div class="p-row"><span>Nhận kho</span><b class="p-kho">${fmt(p.giaKho)}</b></div>`:''}${p.giaGiao>0?`<div class="p-row"><span>Đi giao</span><b class="p-giao">${fmt(p.giaGiao)}</b></div>`:''}${km?`<div class="p-row"><span>Giá KM</span><b class="p-km">${fmt(b)}</b></div>`:''}</div></div></div>`;
}
function renderList(){
  const q=(el('sq').value||'').trim().toLowerCase();
  const fl=products.filter(p=>(curNganh==='all'||p.nh.toLowerCase()===curNganh.toLowerCase())&&(curSize==='all'||p.kt===curSize)&&(!onlyImg||p.img)&&(!q||p.ma.toLowerCase().includes(q)||p.bm.toLowerCase().includes(q)||p.kt.toLowerCase().includes(q)));
  const tp=Math.max(1,Math.ceil(fl.length/PG));if(curPage>=tp)curPage=0;
  const sl=fl.slice(curPage*PG,(curPage+1)*PG);
  el('pcount').textContent=`${sl.length} / ${fl.length} sản phẩm`;
  el('plist').innerHTML=sl.length?sl.map(cardHTML).join(''):'<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--muted)">Không tìm thấy mã gạch phù hợp.</div>';
  let pg='';if(tp>1)for(let i=0;i<tp;i++)pg+=`<button class="${i===curPage?'on':''}" onclick="curPage=${i};renderList();window.scrollTo(0,0)">${i+1}</button>`;
  el('pag').innerHTML=pg;
}
function renderNgoi(){
  const mk=(n,i)=>{const pk=isPicked('n:'+n.key);return `<div class="nk-card ${pk?'picked':''}" onclick="openNK('ngoi',${i})"><button class="pick-chk ${pk?'on':''}" onclick="togglePick(event,'ngoi','${esc(n.key)}')">✓</button>${n.img?`<div class="nk-img"><img src="${esc(lhUrl(n.img,200))}" loading="lazy" decoding="async" alt="${esc(n.disp)}"></div>`:''}<div class="nk-bd"><div class="nk-hd"><div class="p-cd">${esc(n.disp)}</div><span class="nk-bg">${n.vt} v/th</span></div><div class="p-mt">${n.mau?`<b>${esc(n.mau)}</b> · `:''}${esc(n.qc)} mm</div><div class="p-pr"><div class="nk-ln"><span>Niêm yết/viên:</span><b style="color:var(--brand)">${fmt(n.gv)}</b></div>${n.k1?`<div class="nk-ln" style="color:var(--green)"><span>ĐL kho:</span><b>${fmt(n.k2||n.k1)}/v</b></div>`:''}${n.g1?`<div class="nk-ln" style="color:var(--blue)"><span>ĐL giao:</span><b>${fmt(n.g2||n.g1)}/v</b></div>`:''}</div></div></div>`;};
  const lop=[],pk=[];ngoiList.forEach((n,i)=>(n.pl.toLowerCase().includes('lợp')?lop:pk).push(mk(n,i)));
  el('ngoi-lop').innerHTML=lop.join('')||'<div style="color:var(--muted);font-size:13px">Chưa có dữ liệu ngói.</div>';
  el('ngoi-pk').innerHTML=pk.join('');
}
function renderKinh(){
  el('kinh-list').innerHTML=kinhList.map((k,i)=>{const pk=isPicked('k:'+k.ma);return `<div class="nk-card ${pk?'picked':''}" onclick="openNK('kinh',${i})"><button class="pick-chk ${pk?'on':''}" onclick="togglePick(event,'kinh','${esc(k.ma)}')">✓</button>${k.img?`<div class="nk-img"><img src="${esc(lhUrl(k.img,200))}" loading="lazy" decoding="async" alt="${esc(k.ma)}"></div>`:''}<div class="nk-bd"><div class="nk-hd"><div class="p-cd">Gạch kính ${esc(k.ma)}</div><span class="nk-bg">${k.vt} v/th</span></div><div class="p-mt">Kích cỡ: ${esc(k.qc)} cm</div><div class="p-pr"><div class="nk-ln"><span>Niêm yết/thùng:</span><b style="color:var(--brand)">${fmt(k.gt)}</b></div>${k.k1?`<div class="nk-ln" style="color:var(--green)"><span>ĐL kho (≥50):</span><b>${fmt(k.k3||k.k1)}/th</b></div>`:''}${k.g1?`<div class="nk-ln" style="color:var(--blue)"><span>ĐL giao (≥50):</span><b>${fmt(k.g3||k.g1)}/th</b></div>`:''}</div></div></div>`;}).join('')||'<div style="color:var(--muted);font-size:13px">Chưa có dữ liệu gạch kính.</div>';
}
function setSF(f){sf=f;salePage=0;['all','kc','nd'].forEach(k=>el('sf-'+k).classList.toggle('on',k===f));renderSale();}
function renderSale(){
  const q=(el('ssq').value||'').trim().toLowerCase();
  const ls=products.filter(p=>(sf==='all'?(p.giaKC>0||p.giaND>0):sf==='kc'?p.giaKC>0:p.giaND>0)&&(!q||p.ma.toLowerCase().includes(q)||p.bm.toLowerCase().includes(q)));
  const tp=Math.max(1,Math.ceil(ls.length/PG));if(salePage>=tp)salePage=0;
  const sl=ls.slice(salePage*PG,(salePage+1)*PG);
  el('scount').textContent=`Hiển thị ${sl.length} / ${ls.length} mã đang khuyến mãi`;
  el('slist').innerHTML=sl.length?sl.map(cardHTML).join(''):'<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--muted)">Không có sản phẩm KM phù hợp.</div>';
  let pg='';if(tp>1)for(let i=0;i<tp;i++)pg+=`<button class="${i===salePage?'on':''}" onclick="salePage=${i};renderSale();window.scrollTo(0,0)">${i+1}</button>`;
  el('spag').innerHTML=pg;
}

/* ===== CHI TIẾT & ĐƠN HÀNG ===== */
function openDP(ma){
  curP=products.find(p=>p.ma===ma);if(!curP)return;const p=curP;
  el('dp-ma').textContent=p.ma;el('dp-sub').textContent=[p.kt,p.nh,p.bm,p.qc,p.cn].filter(Boolean).join(' · ');
  if(p.img){el('dp-iw').style.display='flex';el('dp-img').src=lhUrl(p.img,720);}else{el('dp-iw').style.display='none';el('dp-img').removeAttribute('src');}
  el('dp-ny1').textContent=fmt(p.giaM2);el('dp-ny2').textContent=fmt(p.giaTh);
  const hasDL=p.giaKho>0||p.giaGiao>0;el('dp-dl-w').style.display=hasDL?'block':'none';el('dp-khob').style.display=p.giaKho>0?'block':'none';el('dp-giaob').style.display=p.giaGiao>0?'block':'none';el('dp-kho').textContent=fmt(p.giaKho);el('dp-giao').textContent=fmt(p.giaGiao);
  const km=p.giaKC>0||p.giaND>0;el('dp-km-w').style.display=km?'block':'none';el('dp-kcb').style.display=p.giaKC>0?'block':'none';el('dp-ndb').style.display=p.giaND>0?'block':'none';el('dp-kc').textContent=fmt(p.giaKC);el('dp-nd').textContent=fmt(p.giaND);
  setU('m2');el('rm-d').value='';el('rm-r').value='';el('bd').classList.add('open');el('dp').classList.add('open');
}
function setU(u){dpU=u;el('u-m2').classList.toggle('on',u==='m2');el('u-th').classList.toggle('on',u==='th');el('dp-ul').textContent=u==='m2'?'m²':'thùng';el('dp-q').value=u==='m2'?50:10;calcQ();}
function stepQ(d){const i=el('dp-q');i.value=Math.max(1,(parseFloat(i.value)||0)+d*(dpU==='m2'?5:1));calcQ();}
function tinhPhong(){const d=parseFloat(el('rm-d').value)||0,r=parseFloat(el('rm-r').value)||0;if(d<=0||r<=0)return toast('Nhập dài & rộng hợp lệ');const dt=+(d*r*1.05).toFixed(2);setU('m2');el('dp-q').value=dt;calcQ();toast(`Diện tích ${+(d*r).toFixed(2)}m² (+5% = ${dt}m²)`);}
function calcQ(){if(!curP)return;const p=curP,v=parseFloat(el('dp-q').value)||0,th=dpU==='m2'?Math.ceil(v/p.m2):Math.ceil(v),m2=+(th*p.m2).toFixed(2),dg=bestP(p),kg=p.kg>0?` · <b>${Math.round(th*p.kg).toLocaleString('vi-VN')} kg</b>`:'';const dl=(p.giaKho>0||p.giaGiao>0)?`<br><span style="font-size:12px;color:var(--muted)">ĐL: ${p.giaKho>0?`Kho <b style="color:var(--green)">${fmt(m2*p.giaKho)}</b>`:''}${p.giaKho>0&&p.giaGiao>0?' · ':''}${p.giaGiao>0?`Giao <b style="color:var(--blue)">${fmt(m2*p.giaGiao)}</b>`:''}</span>`:'';el('dp-cv').innerHTML=`Quy đổi: <b>${th} thùng</b> (~ <b>${m2} m²</b>)${kg}<br>Tạm tính (${fmt(dg)}/m²): <b style="color:var(--brand)">${fmt(m2*dg)}</b>${dl}`;}
function txtGach(p,th){const m2=+(th*p.m2).toFixed(2),a=[`🧱 BÁO GIÁ GẠCH ĐỒNG TÂM`,`• Mã: ${p.ma} (${p.kt} | ${p.nh} | ${p.bm})`,`• Quy cách: ${p.qc}${p.cn?' ('+p.cn+')':''}`,`• Giá niêm yết: ${fmt(p.giaM2)}/m² (${fmt(p.giaTh)}/thùng)`];if(p.giaKho>0)a.push(`🏭 Giá ĐL nhận kho: ${fmt(p.giaKho)}/m²`);if(p.giaGiao>0)a.push(`🚚 Giá ĐL đi giao: ${fmt(p.giaGiao)}/m²`);if(p.giaKC>0)a.push(`🔥 KM Kích cầu: ${fmt(p.giaKC)}/m²`);if(p.giaND>0)a.push(`🏡 KM Nhà đẹp: ${fmt(p.giaND)}/m²`);if(th>0){const dg=bestP(p);a.push(`• SL: ${th} thùng (${m2} m²) → Tạm tính: ${fmt(m2*dg)}`);}return a.join('\n');}
function copyGachZalo(){if(!curP)return;const v=parseFloat(el('dp-q').value)||0,th=dpU==='m2'?Math.ceil(v/curP.m2):Math.ceil(v);navigator.clipboard.writeText(txtGach(curP,th)).then(()=>toast('Đã copy báo giá Zalo!'));}
function addGach(){if(!curP)return;const p=curP,v=parseFloat(el('dp-q').value)||1,th=Math.max(1,dpU==='m2'?Math.ceil(v/p.m2):Math.ceil(v));const idx=cart.findIndex(c=>c.type==='gach'&&c.ma===p.ma);if(idx>=0)cart[idx].qty+=th;else cart.push({type:'gach',ma:p.ma,ten:p.ma,sub:p.kt,unit:'thùng',m2:p.m2,kg:p.kg,qty:th,gia:bestP(p)});saveCart();closeModals();toast(`Đã thêm ${th} thùng ${p.ma}`);}
function openNK(type,i){
  curNkT=type;curNk=type==='ngoi'?ngoiList[i]:kinhList[i];if(!curNk)return;
  if(curNk.img){el('nk-iw').style.display='flex';el('nk-img').src=lhUrl(curNk.img,720);}else{el('nk-iw').style.display='none';el('nk-img').removeAttribute('src');}
  if(type==='ngoi'){const n=curNk;el('nk-ma').textContent=n.disp;el('nk-sub').textContent=[n.mau,n.pl,n.qc+' mm',n.vt+' viên/thùng'].filter(Boolean).join(' · ');el('nk-pr').innerHTML=`<div class="s-lbl">Giá lẻ niêm yết (VAT)</div><div class="pg2"><div class="pb sale"><p>Giá / viên</p><p>${fmt(n.gv)}</p></div><div class="pb"><p>Giá / thùng</p><p>${fmt(n.gt)}</p></div></div>`+(n.k1?`<div class="s-lbl">Giá Đại lý C2 (&lt; 1.500 viên)</div><div class="pg2"><div class="pb"><p>Nhận kho</p><p>${fmt(n.k1)}</p></div><div class="pb"><p>Giao hàng</p><p>${fmt(n.g1)}</p></div></div><div class="s-lbl">Giá Đại lý C2 (≥ 1.500 viên)</div><div class="pg2"><div class="pb grn"><p>Nhận kho</p><p>${fmt(n.k2)}</p></div><div class="pb blu"><p>Giao hàng</p><p>${fmt(n.g2)}</p></div></div>`:'');el('nk-un').textContent='viên';el('nk-ul').textContent='viên';el('nk-q').value=100;}
  else{const k=curNk;el('nk-ma').textContent='Gạch kính '+k.ma;el('nk-sub').textContent=`Kích cỡ ${k.qc} cm · ${k.vt} viên/thùng`;el('nk-pr').innerHTML=`<div class="s-lbl">Giá lẻ niêm yết (VAT)</div><div class="pg2"><div class="pb sale"><p>Giá / thùng</p><p>${fmt(k.gt)}</p></div><div class="pb"><p>Giá / viên</p><p>${fmt(k.gv)}</p></div></div>`+(k.k1?`<div class="s-lbl">Đại lý C2 — Nhận tại kho (đ/thùng)</div><div class="pg3"><div class="pb"><p>&lt;20 th</p><p>${fmt(k.k1)}</p></div><div class="pb"><p>21–49 th</p><p>${fmt(k.k2)}</p></div><div class="pb grn"><p>≥50 th</p><p>${fmt(k.k3)}</p></div></div><div class="s-lbl">Đại lý C2 — Giao hàng (đ/thùng)</div><div class="pg3"><div class="pb"><p>&lt;20 th</p><p>${fmt(k.g1)}</p></div><div class="pb"><p>21–49 th</p><p>${fmt(k.g2)}</p></div><div class="pb blu"><p>≥50 th</p><p>${fmt(k.g3)}</p></div></div>`:'');el('nk-un').textContent='thùng';el('nk-ul').textContent='thùng';el('nk-q').value=10;}
  calcNk();el('bd').classList.add('open');el('nk-dp').classList.add('open');
}
function stepNk(d){const i=el('nk-q');i.value=Math.max(1,(parseInt(i.value)||0)+d*(curNkT==='ngoi'?10:5));calcNk();}
function calcNk(){if(!curNk)return;const q=Math.max(1,parseInt(el('nk-q').value)||0);if(curNkT==='ngoi'){const n=curNk,th=Math.ceil(q/n.vt),dl=q>=1500?(n.k2||n.k1):n.k1;el('nk-cv').innerHTML=`Quy đổi: <b>${q} viên</b> (~ ${th} thùng)<br>Thành tiền niêm yết: <b style="color:var(--brand)">${fmt(q*n.gv)}</b>`+(dl?`<br>Giá ĐL nhận kho: <b style="color:var(--green)">${fmt(q*dl)}</b>`:'');}else{const k=curNk,dl=q>=50?k.k3:(q>=21?k.k2:k.k1);el('nk-cv').innerHTML=`Số lượng: <b>${q} thùng</b> (${q*k.vt} viên)<br>Thành tiền niêm yết: <b style="color:var(--brand)">${fmt(q*k.gt)}</b>`+(dl?`<br>Giá ĐL nhận kho: <b style="color:var(--green)">${fmt(q*dl)}</b>`:'');}}
function txtNK(t,it,q){if(t==='ngoi'){const a=[`🏠 BÁO GIÁ NGÓI TRÁNG MEN ĐỒNG TÂM`,`• Sản phẩm: ${it.disp}${it.mau?' - '+it.mau:''} (${it.qc} mm · ${it.vt} viên/thùng)`,`• Giá niêm yết: ${fmt(it.gv)}/viên (${fmt(it.gt)}/thùng)`];if(it.k1)a.push(`🏭 ĐL kho: ${fmt(it.k1)} (<1.500v) · ${fmt(it.k2)} (≥1.500v)`);if(q>0)a.push(`• SL: ${q} viên → Tạm tính: ${fmt(q*it.gv)}`);return a.join('\n');}const a=[`💎 BÁO GIÁ GẠCH KÍNH ĐỒNG TÂM`,`• Mã: Gạch kính ${it.ma} (${it.qc} cm · ${it.vt} viên/thùng)`,`• Giá niêm yết: ${fmt(it.gt)}/thùng (${fmt(it.gv)}/viên)`];if(q>0)a.push(`• SL: ${q} thùng → Tạm tính: ${fmt(q*it.gt)}`);return a.join('\n');}
function copyNkZalo(){if(!curNk)return;navigator.clipboard.writeText(txtNK(curNkT,curNk,parseInt(el('nk-q').value)||0)).then(()=>toast('Đã copy báo giá Zalo!'));}
function addNk(){if(!curNk)return;const q=Math.max(1,parseInt(el('nk-q').value)||1);if(curNkT==='ngoi'){const n=curNk,idx=cart.findIndex(c=>c.type==='ngoi'&&c.ma===n.key);if(idx>=0)cart[idx].qty+=q;else cart.push({type:'ngoi',ma:n.key,ten:n.disp,sub:[n.mau,n.qc+' mm'].filter(Boolean).join(' · '),unit:'viên',m2:1,kg:0,qty:q,gia:n.gv});}else{const k=curNk,idx=cart.findIndex(c=>c.type==='kinh'&&c.ma===k.ma);if(idx>=0)cart[idx].qty+=q;else cart.push({type:'kinh',ma:k.ma,ten:'Gạch kính '+k.ma,sub:k.qc+' cm',unit:'thùng',m2:1,kg:0,qty:q,gia:k.gt});}saveCart();closeModals();toast('Đã thêm vào đơn hàng!');}
function openZN(){el('zn-in').value='';el('zn-ls').innerHTML='';el('zn-pv').style.display='none';el('bd').classList.add('open');el('zn').classList.add('open');setTimeout(()=>el('zn-in').focus(),60);}
function renderZN(){const q=el('zn-in').value.trim().toLowerCase();if(!q){el('zn-ls').innerHTML='';return;}const hits=[];products.forEach(p=>{if(p.ma.toLowerCase().includes(q)||p.bm.toLowerCase().includes(q))hits.push({t:'gach',lb:p.ma,sub:p.kt+' · '+p.bm,pr:bestP(p),obj:p});});ngoiList.forEach(n=>{if((n.disp+' '+n.mau+' '+n.pl).toLowerCase().includes(q))hits.push({t:'ngoi',lb:n.disp,sub:[n.mau,n.pl].filter(Boolean).join(' · '),pr:n.gv,obj:n});});kinhList.forEach(k=>{if(('gạch kính '+k.ma).toLowerCase().includes(q))hits.push({t:'kinh',lb:'Gạch kính '+k.ma,sub:k.qc+' cm',pr:k.gt,obj:k});});window._znHits=hits.slice(0,15);el('zn-ls').innerHTML=window._znHits.map((h,i)=>`<div class="zn-i" onclick="pickZN(${i})"><div><b>${esc(h.lb)}</b><br><span style="font-size:11px;color:var(--muted)">${esc(h.sub)}</span></div><b style="color:var(--brand)">${fmt(h.pr)}</b></div>`).join('')||'<div style="padding:10px;font-size:12px;color:var(--muted)">Không tìm thấy.</div>';}
function pickZN(i){const h=window._znHits[i];if(!h)return;el('zn-tx').value=h.t==='gach'?txtGach(h.obj,0):txtNK(h.t,h.obj,0);el('zn-pv').style.display='block';}
function closeModals(){['bd','dp','nk-dp','ga-sheet','pv-modal','zn'].forEach(id=>el(id).classList.remove('open'));}
function saveCart(){try{localStorage.setItem('dt_cart_v3',JSON.stringify(cart));}catch(e){}updBadges();}
function updBadges(){const n=cart.length;['top-bg','bn-bg','sn-bg'].forEach(id=>{const e=el(id);if(e){e.textContent=n;e.classList.toggle('show',n>0);}});}
function renderDon(){
  if(!cart.length){el('don-empty').style.display='block';el('don-content').style.display='none';return;}
  el('don-empty').style.display='none';el('don-content').style.display='block';let tot=0,kg=0;
  el('don-list').innerHTML=cart.map((c,i)=>{const slCalc=c.type==='gach'?+(c.qty*c.m2).toFixed(2):c.qty,tt=slCalc*c.gia;tot+=tt;if(c.kg>0)kg+=c.qty*c.kg;return `<div class="di"><div class="di-t"><div><b>${esc(c.ten)}</b> <span style="font-size:11.5px;color:var(--muted)">(${esc(c.sub)})</span></div><button class="di-d" onclick="cart.splice(${i},1);saveCart();renderDon()">Xóa</button></div><div class="di-g"><div><label style="font-size:11px;color:var(--muted)">${c.type==='gach'?`Số thùng (${slCalc} m²)`:`Số lượng (${c.unit})`}</label><input type="number" min="1" class="inp" value="${c.qty}" onchange="cart[${i}].qty=Math.max(1,Math.round(+this.value||1));saveCart();renderDon()"/></div><div><label style="font-size:11px;color:var(--muted)">${c.type==='gach'?'Đơn giá (đ/m²)':`Đơn giá (đ/${c.unit})`}</label><input type="number" step="500" class="inp" value="${c.gia}" onchange="cart[${i}].gia=Math.max(0,+this.value||0);saveCart();renderDon()"/></div></div><div style="display:flex;justify-content:space-between;font-size:12.5px"><span>${c.kg>0?'⚖️ '+Math.round(c.qty*c.kg)+' kg':''}</span><span>Thành tiền: <b style="color:var(--brand)">${fmt(tt)}</b></span></div></div>`;}).join('');
  el('d-qty').textContent=cart.length+' mặt hàng';el('d-kg-r').style.display=kg>0?'flex':'none';el('d-kg').textContent=`${Math.round(kg).toLocaleString('vi-VN')} kg (~ ${(kg/1000).toFixed(2)} tấn)`;el('d-tot').textContent=fmt(tot);
}
function clearDon(){if(confirm('Xóa toàn bộ đơn hàng?')){cart=[];saveCart();renderDon();}}
function copyDonZalo(){const ten=el('d-ten').value.trim(),sdt=el('d-sdt').value.trim(),dc=el('d-dc').value.trim(),nt=el('d-note').value.trim(),a=['📋 BẢNG BÁO GIÁ ĐỒNG TÂM (Đã gồm VAT)'];if(ten)a.push(`Khách hàng: ${ten}${sdt?' - '+sdt:''}`);if(dc)a.push(`Địa chỉ: ${dc}`);a.push('--------------------------------');let tot=0,kg=0;cart.forEach((c,i)=>{const sl=c.type==='gach'?+(c.qty*c.m2).toFixed(2):c.qty,tt=sl*c.gia;tot+=tt;kg+=c.qty*(c.kg||0);a.push(`${i+1}. ${c.ten} (${c.sub})\n   • ${c.type==='gach'?`${c.qty} thùng (${sl} m²) × ${fmt(c.gia)}/m²`:`${c.qty} ${c.unit} × ${fmt(c.gia)}/${c.unit}`} = ${fmt(tt)}`);});a.push('--------------------------------');if(kg>0)a.push(`⚖️ Khối lượng gạch ước tính: ${Math.round(kg).toLocaleString('vi-VN')} kg`);a.push(`💰 TỔNG CỘNG: ${fmt(tot)}`);if(nt)a.push(`📝 Ghi chú: ${nt}`);navigator.clipboard.writeText(a.join('\n')).then(()=>toast('Đã copy bảng báo giá gửi Zalo!'));}
function inPDF(){const ten=el('d-ten').value.trim()||'Quý khách hàng',sdt=el('d-sdt').value.trim(),dc=el('d-dc').value.trim(),nt=el('d-note').value.trim();let tot=0,tr='';cart.forEach((c,i)=>{const sl=c.type==='gach'?+(c.qty*c.m2).toFixed(2):c.qty,tt=sl*c.gia;tot+=tt;tr+=`<tr><td>${i+1}</td><td><b>${esc(c.ten)}</b><br><small>${esc(c.sub)}</small></td><td>${c.type==='gach'?`${c.qty} thùng (${sl} m²)`:`${c.qty} ${c.unit}`}</td><td>${fmt(c.gia)}</td><td><b>${fmt(tt)}</b></td></tr>`;});el('print-area').innerHTML=`<h2 style="color:#9E1B22;margin-bottom:4px">BẢNG BÁO GIÁ ĐỒNG TÂM</h2><p>Ngày lập: ${new Date().toLocaleDateString('vi-VN')}</p><p><b>Khách hàng:</b> ${esc(ten)}${sdt?' | <b>SĐT:</b> '+esc(sdt):''}</p>${dc?`<p><b>Địa chỉ:</b> ${esc(dc)}</p>`:''}<table><thead><tr><th>STT</th><th>Sản phẩm</th><th>Số lượng</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead><tbody>${tr}</tbody><tfoot><tr><td colspan="4" style="text-align:right"><b>TỔNG CỘNG (Đã gồm VAT):</b></td><td><b style="color:#9E1B22">${fmt(tot)}</b></td></tr></tfoot></table>${nt?`<p style="margin-top:10px"><b>Ghi chú:</b> ${esc(nt)}</p>`:''}`;window.print();}
function xuatCSV(){const rows=[['STT','San_Pham','Quy_Cach','So_Luong','Don_Vi','Don_Gia','Thanh_Tien']];cart.forEach((c,i)=>{const sl=c.type==='gach'?+(c.qty*c.m2).toFixed(2):c.qty;rows.push([i+1,c.ten,c.sub,sl,c.type==='gach'?'m2':c.unit,c.gia,Math.round(sl*c.gia)]);});const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\uFEFF'+rows.map(r=>r.map(v=>`"${String(v).replace(/"/g,'""')}"`).join(',')).join('\n')],{type:'text/csv;charset=utf-8;'}));a.download=`Bao_Gia_Dong_Tam_${new Date().toISOString().slice(0,10)}.csv`;a.click();}

bootInstant();
window.addEventListener('load', () => setTimeout(() => syncRemote(false), 1200));
