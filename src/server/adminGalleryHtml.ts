/**
 * Server-rendered private Gallery Manager HTML for /admin/gallery/.
 * Matches the existing renderOAuthConnectHtml pattern so admin code never
 * bloats public dist/assets bundles or ships to unauthenticated visitors.
 * All dynamic DOM updates use safe textContent/createElement (zero innerHTML sinks).
 */
export function renderAdminGalleryHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="robots" content="noindex, nofollow" />
<title>Gallery Manager | HyperTune Garage</title>
<style>
  :root{color-scheme:dark;--bg:#070b12;--card:#0b121e;--line:#1e293b;--fg:#f1f5f9;--muted:#94a3b8;--cyan:#22d3ee;--cyan2:#06b6d4;--ok:#34d399;--warn:#fbbf24;--err:#fb7185}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--fg);font:14px/1.5 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;padding:24px 16px 64px}
  .wrap{max-width:1040px;margin:0 auto}
  .auth{max-width:420px;margin:72px auto;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:28px}
  h1{margin:0 0 6px;font-size:24px;font-weight:900}
  h2{margin:0;font-size:17px;font-weight:800}
  .sub{color:var(--muted);font-size:12px;margin:0 0 18px}
  .top{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px}
  .stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:18px}
  .stat{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px}
  .stat b{display:block;font-size:24px;color:var(--cyan)}
  .stat span{font-size:12px;color:var(--muted);font-weight:600}
  .card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px;margin-bottom:12px}
  .formcard{border-color:rgba(34,211,238,.45)}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;margin-top:12px}
  .full{grid-column:1/-1}
  label{display:block;font-size:12px;font-weight:700;color:#cbd5e1}
  input,select,textarea{width:100%;margin-top:4px;background:#020617;border:1px solid #334155;color:var(--fg);border-radius:10px;padding:9px 11px;font:inherit}
  input:focus,select:focus,textarea:focus,button:focus-visible,.btn:focus-visible{outline:2px solid var(--cyan);outline-offset:1px}
  input[type=checkbox]{width:auto;margin:0}
  .checks{display:flex;flex-wrap:wrap;gap:18px;align-items:center;margin-top:6px}
  .checks label{display:flex;gap:7px;align-items:center;font-weight:600;cursor:pointer}
  .row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .top-acts{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  button,.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;cursor:pointer;border:1px solid #334155;background:#0f172a;color:var(--fg);border-radius:10px;padding:8px 14px;font:700 12px/1.2 system-ui,sans-serif;text-decoration:none;white-space:nowrap}
  button:hover:not(:disabled),.btn:hover{border-color:#475569;background:#1e293b}
  button:disabled{opacity:.5;cursor:not-allowed}
  .pri{background:var(--cyan2);color:#020617;border-color:var(--cyan2);font-weight:800}
  .pri:hover:not(:disabled){background:var(--cyan);border-color:var(--cyan)}
  .btn-sec{background:#0b1f2c;border-color:rgba(34,211,238,.45);color:var(--cyan)}
  .btn-sec:hover:not(:disabled){background:#113044;border-color:var(--cyan)}
  .url-row{display:flex;gap:10px;align-items:stretch;margin-top:5px}
  .url-row input{margin-top:0;flex:1;min-width:0}
  .verify-pri{background:linear-gradient(135deg,#22d3ee,#06b6d4);color:#020617;border:2px solid #67e8f9;font-size:13px;font-weight:900;padding:10px 22px;letter-spacing:.01em;box-shadow:0 0 18px rgba(34,211,238,.28);white-space:nowrap;flex-shrink:0}
  .verify-pri:hover:not(:disabled){background:linear-gradient(135deg,#67e8f9,#22d3ee);border-color:#a5f3fc;box-shadow:0 0 22px rgba(34,211,238,.42)}
  .save-btn{background:#0f2735;border:1px solid rgba(34,211,238,.55);color:var(--cyan);font-weight:800;padding:9px 18px}
  .save-btn:hover:not(:disabled){background:#133548;border-color:var(--cyan)}
  .dan{background:#be123c;border-color:#e11d48;color:#fff}
  .dan:hover:not(:disabled){background:#e11d48;border-color:#fb7185}
  .notice{padding:10px 14px;border-radius:10px;font-size:12px;font-weight:700;margin-bottom:14px;border:1px solid}
  .ok{background:rgba(16,185,129,.12);border-color:rgba(52,211,153,.4);color:var(--ok)}
  .notice.warn{background:rgba(245,158,11,.12);border-color:rgba(251,191,36,.45);color:var(--warn);margin-top:0}
  .err{background:rgba(244,63,94,.12);border-color:rgba(251,113,133,.4);color:var(--err)}
  .warn{color:var(--warn);font-size:12px;margin-top:6px}
  .vnote{margin-top:8px;padding:10px 12px;border-radius:10px;border:1px solid #334155;background:#020617;font-size:12px;line-height:1.45;color:#e2e8f0}
  .vnote.vok{border-color:rgba(52,211,153,.45);background:rgba(16,185,129,.09);color:#a7f3d0}
  .vnote.vwarn{border-color:rgba(251,191,36,.45);background:rgba(245,158,11,.09);color:#fde68a}
  .vnote.verr{border-color:rgba(251,113,133,.5);background:rgba(244,63,94,.1);color:#fecdd3}
  .item{display:flex;flex-wrap:wrap;gap:14px;align-items:center}
  .seq{min-width:42px;height:42px;display:flex;align-items:center;justify-content:center;border-radius:11px;background:rgba(34,211,238,.12);border:1px solid rgba(34,211,238,.35);color:var(--cyan);font:900 16px/1 ui-monospace,SFMono-Regular,Menlo,monospace;flex-shrink:0}
  .thumb{width:64px;height:80px;object-fit:cover;border-radius:10px;border:1px solid #334155;background:#020617;flex-shrink:0}
  .meta{flex:1;min-width:200px}
  .title{font-weight:800;font-size:14px;color:var(--fg)}
  .badges{display:flex;flex-wrap:wrap;gap:6px;font-size:10px;font-weight:800;text-transform:uppercase;margin-bottom:4px}
  .b{padding:2px 7px;border-radius:6px;background:#1e293b;color:#cbd5e1}
  .b.pub{background:rgba(52,211,153,.18);color:var(--ok)}
  .b.dr{background:rgba(251,191,36,.18);color:var(--warn)}
  .b.ft{background:rgba(34,211,238,.18);color:var(--cyan)}
  .b.bl{background:rgba(244,63,94,.2);color:var(--err)}
  .url{color:#64748b;font-size:11px;word-break:break-all}
  .item-acts{display:flex;gap:6px;align-items:center;flex-wrap:wrap;flex-shrink:0}
  .cat-sec{background:var(--card);border:1px solid var(--line);border-radius:18px;margin-bottom:20px;overflow:hidden;transition:border-color .25s,box-shadow .25s}
  .cat-sec.flash{border-color:rgba(34,211,238,.85);box-shadow:0 0 0 1px rgba(34,211,238,.35),0 0 24px rgba(34,211,238,.16)}
  .cat-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px;background:#0e1726;border-bottom:1px solid var(--line)}
  .cat-sec.collapsed .cat-head{border-bottom:0}
  .cat-toggle{display:flex;align-items:center;gap:10px;background:transparent;border:0;color:var(--fg);padding:2px 4px;font-size:15px;font-weight:900;text-align:left;min-width:0;flex:1}
  .cat-toggle:hover:not(:disabled){background:transparent;color:var(--cyan)}
  .cat-chev{display:inline-flex;width:18px;height:18px;align-items:center;justify-content:center;color:var(--cyan);font-size:12px;flex-shrink:0}
  .cat-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .cat-count{padding:2px 8px;border-radius:999px;background:rgba(34,211,238,.14);border:1px solid rgba(34,211,238,.3);color:var(--cyan);font-size:11px;font-weight:800;white-space:nowrap;flex-shrink:0}
  .cat-draft{padding:2px 8px;border-radius:999px;background:rgba(251,191,36,.15);border:1px solid rgba(251,191,36,.35);color:var(--warn);font-size:10px;font-weight:800;white-space:nowrap;flex-shrink:0}
  .cat-acts{display:flex;align-items:center;gap:6px;flex-shrink:0}
  .ord-btn{padding:6px 10px;min-width:34px;border-radius:8px;background:#070d18;border:1px solid #334155;color:#cbd5e1;font-size:12px;font-weight:800;line-height:1}
  .ord-btn:hover:not(:disabled){border-color:var(--cyan);color:var(--cyan);background:#0d1a2c}
  .mini-btn{padding:6px 10px;border-radius:8px;font-size:11px;font-weight:700}
  .mini-btn.on{border-color:rgba(52,211,153,.5);color:var(--ok);background:rgba(16,185,129,.1)}
  .mini-btn.fton{border-color:rgba(34,211,238,.55);color:var(--cyan);background:rgba(34,211,238,.12)}
  .cat-body{padding:12px;display:flex;flex-direction:column;gap:10px;background:#080e18}
  .cat-sec.collapsed .cat-body{display:none}
  .cat-body .card.item{margin-bottom:0;padding:13px 14px;border-radius:14px;transition:border-color .25s,box-shadow .25s}
  .cat-body .card.item.flash{border-color:rgba(34,211,238,.85);box-shadow:0 0 18px rgba(34,211,238,.18)}
  .cat-body .card.item.is-draft{border-style:dashed;border-color:rgba(251,191,36,.4)}
  .desc-snip{color:#94a3b8;font-size:11px;margin:2px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:520px}
  .empty-cat{padding:14px;border:1px dashed #243247;border-radius:12px;color:var(--muted);font-size:12px;text-align:center}
  .ord-group{display:flex;flex-direction:column;gap:4px;flex-shrink:0}
  .ord-group .ord-btn{padding:4px 8px;min-width:30px;font-size:11px}
  .hide{display:none!important}
  .modal-bg{position:fixed;inset:0;background:rgba(2,6,23,.9);display:flex;align-items:center;justify-content:center;padding:16px;z-index:50}
  .modal{background:var(--card);border:1px solid #334155;border-radius:18px;max-width:520px;width:100%;max-height:90vh;overflow-y:auto;padding:20px;font-size:13px}
  .modal p{margin:6px 0;word-break:break-all}
  .thumb-panel{background:#020617;border:1px solid #1e293b;border-radius:12px;padding:12px}
  .thumb-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:10px;margin-top:8px}
  .thumb-opt{position:relative;padding:6px;background:#0b121e;border:2px solid #334155;border-radius:10px;text-align:left;cursor:pointer}
  .thumb-opt img{width:100%;height:110px;object-fit:cover;border-radius:6px;display:block;background:#020617}
  .thumb-opt span{display:block;font-size:10px;color:#cbd5e1;margin-top:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .thumb-opt.sel{border-color:var(--cyan);background:rgba(34,211,238,.08)}
  .thumb-opt .sel-badge{position:absolute;top:10px;right:10px;background:var(--cyan);color:#020617;font-size:9px;font-weight:900;padding:2px 6px;border-radius:5px}
  @media(max-width:640px){
    .top-acts{width:100%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
    .top-acts button,.top-acts .btn{width:100%;padding:10px 12px}
    .url-row{flex-direction:column}
    .verify-pri{width:100%;padding:12px 18px;font-size:14px}
    .seq{min-width:34px;height:34px;font-size:13px}
    .thumb{width:54px;height:68px}
    .item-acts{width:100%;justify-content:flex-end}
    .cat-acts{width:100%;justify-content:flex-end}
  }
</style>
</head>
<body>
<div class="wrap">
  <form id="loginForm" class="auth">
    <h1 style="margin-bottom:16px">Gallery Manager</h1>
    <label>Admin Token<input id="tokInput" type="password" autocomplete="current-password" required /></label>
    <p id="authErr" class="warn hide" style="color:#fb7185"></p>
    <div style="margin-top:14px"><button id="signInBtn" class="pri" type="submit" style="width:100%;padding:11px">Sign In</button></div>
  </form>

  <main id="app" class="hide">
    <div class="top">
      <div>
        <h1>Gallery Manager</h1>
        <p class="sub" style="margin:0">Persistent social video collection — updates / and /gallery/ immediately without redeployment.</p>
      </div>
      <div class="top-acts">
        <button id="addBtn" class="pri" type="button">+ Add Video</button>
        <button id="refreshAllBtn" class="btn-sec" type="button">Refresh All Videos</button>
        <a id="viewGalleryBtn" href="/gallery/" target="_blank" rel="noopener" class="btn">View Gallery</a>
        <button id="lockBtn" type="button">Lock</button>
      </div>
    </div>

    <div class="stats">
      <div class="stat"><b id="sTotal">0</b><span>Total Videos</span></div>
      <div class="stat"><b id="sPub">0</b><span>Published</span></div>
      <div class="stat"><b id="sDraft">0</b><span>Drafts</span></div>
      <div class="stat"><b id="sFeat">0</b><span>Featured on Homepage</span></div>
    </div>

    <div id="notice" class="notice hide" role="status"></div>

    <form id="videoForm" class="card formcard hide">
      <div class="top" style="margin-bottom:4px">
        <h2 id="formTitle">Add New Video</h2>
        <button id="closeFormBtn" type="button" aria-label="Close form">Close</button>
      </div>
      <div class="grid">
        <div class="full">
          <label for="fUrl">Original Social Video URL *</label>
          <div class="url-row">
            <input id="fUrl" type="url" required placeholder="https://www.instagram.com/reel/..." />
            <button id="verifyBtn" class="verify-pri" type="button">Verify URL</button>
          </div>
          <div id="verifyNote" class="vnote hide" role="status" aria-live="polite"></div>
        </div>
        <label>Title *<input id="fTitle" required maxlength="120" /></label>
        <label>Category *
          <select id="fCat">
            <option data-slug="full-detailing">Full Detailing</option>
            <option>PPF &amp; Wrapping</option>
            <option data-slug="full-tune-up">Full Tune-Up</option>
            <option data-slug="oil-change">Oil Change</option>
            <option>Diagnostics &amp; Repairs</option>
            <option>Workshop Activities</option>
            <option>Customer Deliveries</option>
          </select>
        </label>
        <label>Platform *
          <select id="fPlat">
            <option value="instagram">Instagram</option>
            <option value="tiktok">TikTok</option>
            <option value="facebook">Facebook</option>
          </select>
        </label>
        <label>Display Order<input id="fOrder" type="number" min="0" max="9999" /></label>
        <div class="full thumb-panel">
          <div class="row" style="justify-content:space-between">
            <label style="color:var(--fg)">Thumbnail Preview (Automatic)</label>
            <div class="row">
              <span id="thumbStatus" class="sub" style="margin:0">Uses the original platform thumbnail or the Workshop Cover Placeholder automatically.</span>
              <button id="refreshThumbBtn" type="button" class="hide">Refresh Thumbnail</button>
            </div>
          </div>
          <div id="thumbGrid" class="thumb-grid hide" role="radiogroup" aria-label="Available thumbnails"></div>
          <div id="thumbEmpty" class="sub" style="margin:8px 0 0">Workshop Cover Placeholder will be used automatically if no platform thumbnail is available.</div>
        </div>
        <label class="full">Description (auto-filled from original post when available)<textarea id="fDesc" rows="3" maxlength="2000" placeholder="Original social media caption appears here automatically when available"></textarea></label>
        <div class="full checks">
          <label><input id="fFeat" type="checkbox" /> Feature on Homepage</label>
          <label><input id="fActive" type="checkbox" checked /> Published (visible publicly)</label>
        </div>
      </div>
      <div class="row" style="justify-content:space-between;margin-top:16px">
        <div class="row">
          <button id="formPreviewBtn" type="button" class="hide">Preview Embed</button>
        </div>
        <div class="row">
          <button id="cancelBtn" type="button">Cancel</button>
          <button id="saveBtn" class="save-btn" type="submit">Save Video</button>
        </div>
      </div>
    </form>

    <section id="list"></section>
  </main>
</div>

<div id="previewBg" class="modal-bg hide" role="dialog" aria-modal="true" aria-label="Video preview details">
  <div class="modal" id="previewBox"></div>
</div>
<div id="delBg" class="modal-bg hide" role="alertdialog" aria-modal="true" aria-labelledby="delTitle">
  <div class="modal" id="delBox"></div>
</div>

<script>
(()=>{
const PLACEHOLDER='/images/about_cleanroom_studio_1787241321616.webp';
const DEFAULT_CATEGORIES=['Full Detailing','PPF & Wrapping','Full Tune-Up','Oil Change','Diagnostics & Repairs','Workshop Activities','Customer Deliveries'];
const $=id=>document.getElementById(id);
let token='',items=[],categoryOrder=[...DEFAULT_CATEGORIES],collapsed=new Set(),busyReorder=false,busyIds=new Set(),saving=false,loggingIn=false,refreshingAll=false,flashCat='',flashVid='',flashTimer=0,editingId=null,pendingDel=null,formCandidates=[],selectedThumb=null,verifying=false;

function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n;}
function padSeq(idx){return String(idx+1).padStart(2,'0');}
function isRefreshEligible(it){return!!(it&&/^vid_[a-f0-9]{16}$/.test(String(it.id||''))&&['facebook','instagram','tiktok'].includes(it.platform)&&String(it.resolved_video_url||it.originalUrl||'').trim());}
function sleep(ms){return new Promise(r=>setTimeout(r,ms));}
function thumbExp(u){if(!u||!u.startsWith('https://'))return null;try{const oe=new URL(u).searchParams.get('oe');if(!oe||!/^[0-9a-f]{6,12}$/i.test(oe))return null;const sec=parseInt(oe,16);if(!Number.isFinite(sec)||sec<1500000000||sec>4000000000)return null;const ms=sec*1000;return{ms,iso:new Date(ms).toISOString(),expired:ms<=Date.now()}}catch{return null}}
function safeThumb(u,ph){if(ph||!u)return PLACEHOLDER;const ex=thumbExp(u);if(ex&&ex.expired)return PLACEHOLDER;if((u.startsWith('/images/')&&!u.includes('..')&&/\\.(webp|svg)$/i.test(u))||/^\\/api\\/gallery\\/thumbnails\\/thumb_[a-f0-9]{16}\\.(webp|jpg|png)$/i.test(u))return u;try{return new URL(u).protocol==='https:'?u:PLACEHOLDER}catch{return PLACEHOLDER}}
function detect(u){try{const h=new URL(u).hostname.toLowerCase().replace(/^(www|m|web)\\./,'');if(h==='instagram.com')return'instagram';if(h==='tiktok.com'||h==='vm.tiktok.com'||h==='vt.tiktok.com')return'tiktok';if(h==='facebook.com'||h==='fb.watch'||h==='fb.com')return'facebook'}catch{}return null}
function note(kind,txt){const n=$('notice');if(!txt){n.className='notice hide';return}n.className='notice '+kind;n.textContent=txt}
function setVerifyNote(kind,txt){const vn=$('verifyNote');if(!txt){vn.className='vnote hide';vn.textContent='';return}vn.className='vnote '+kind;vn.textContent=txt}

async function api(path,opts={},tok){
  const r=await fetch(path,{...opts,headers:{Accept:'application/json',...(opts.body?{'Content-Type':'application/json'}:{}),Authorization:'Bearer '+(tok??token)}});
  const d=await r.json().catch(()=>({}));
  if(!r.ok){const e=new Error(d.error||('Request failed ('+r.status+')'));e.status=r.status;e.code=d.code;e.retryAfter=Number(r.headers.get('Retry-After'))||0;throw e}
  return d;
}

function renderThumbPicker(){
  const grid=$('thumbGrid'),empty=$('thumbEmpty'),st=$('thumbStatus');
  grid.replaceChildren();
  const list=formCandidates.slice(0,6);
  if(!list.length&&!selectedThumb){
    st.textContent='Uses the original platform thumbnail or Workshop Cover Placeholder automatically.';
    grid.classList.add('hide');
    empty.textContent='No platform thumbnail retrieved yet — Workshop Cover Placeholder will be used automatically if unavailable.';
    empty.classList.remove('hide');
    return;
  }
  const shown=list.length?list:[{url:selectedThumb,source:'custom_url',label:'Current Thumbnail'}];
  if(!selectedThumb||!shown.some(c=>c.url===selectedThumb))selectedThumb=shown[0].url;
  empty.classList.add('hide');
  grid.classList.remove('hide');
  const selExp=thumbExp(selectedThumb);
  st.textContent=selExp&&selExp.expired?'Saved thumbnail URL expired ('+selExp.iso.slice(0,10)+') — click Refresh Thumbnail to retrieve a fresh original cover.':shown.length===1?'1 thumbnail available (selected).':shown.length+' thumbnails available — click to choose.';
  shown.forEach(c=>{
    const active=c.url===selectedThumb;
    const b=el('button','thumb-opt'+(active?' sel':''));
    b.type='button';b.setAttribute('role','radio');b.setAttribute('aria-checked',String(active));
    const im=el('img','');im.src=safeThumb(c.url,false);im.alt=c.label||'Thumbnail option';im.referrerPolicy='no-referrer';
    im.onerror=()=>{im.src=PLACEHOLDER};
    b.append(im,el('span','',c.label||'Thumbnail'));
    if(active)b.append(el('span','sel-badge','SELECTED'));
    b.onclick=()=>{selectedThumb=c.url;renderThumbPicker()};
    grid.append(b);
  });
}

function syncCategoryOrder(list){
  const seen=new Set(),out=[];
  if(Array.isArray(list))list.forEach(c=>{if(DEFAULT_CATEGORIES.includes(c)&&!seen.has(c)){seen.add(c);out.push(c)}});
  DEFAULT_CATEGORIES.forEach(c=>{if(!seen.has(c)){seen.add(c);out.push(c)}});
  categoryOrder=out;
}
function triggerFlash(cat,vid){
  flashCat=cat||'';flashVid=vid||'';
  if(flashTimer)clearTimeout(flashTimer);
  flashTimer=setTimeout(()=>{flashCat='';flashVid='';document.querySelectorAll('.flash').forEach(n=>n.classList.remove('flash'))},1400);
}
function videosInCategory(cat){
  return items.filter(it=>it.category===cat);
}
async function moveCategory(idx,dir){
  if(busyReorder)return;
  const target=idx+dir;
  if(target<0||target>=categoryOrder.length)return;
  const next=[...categoryOrder];
  const moved=next[idx];
  next[idx]=next[target];
  next[target]=moved;
  busyReorder=true;render();
  try{
    const d=await api('/api/gallery/admin/categories/reorder/',{method:'POST',body:JSON.stringify({categories:next})});
    syncCategoryOrder(d.categoryOrder||next);
    triggerFlash(moved,'');
    note('ok','Moved "'+moved+'" '+(dir<0?'up':'down')+' (position '+(target+1)+' of '+categoryOrder.length+'). Public /gallery/ updated.');
  }catch(e){note('err',e.message)}finally{busyReorder=false;render()}
}
async function moveVideoInCategory(cat,vidId,dir){
  if(busyReorder)return;
  const catList=videosInCategory(cat);
  const idx=catList.findIndex(v=>v.id===vidId);
  const target=idx+dir;
  if(idx<0||target<0||target>=catList.length)return;
  const ids=catList.map(v=>v.id);
  const movedId=ids[idx];
  const movedTitle=catList[idx].title;
  ids[idx]=ids[target];
  ids[target]=movedId;
  busyReorder=true;render();
  try{
    const d=await api('/api/gallery/admin/videos/reorder/',{method:'POST',body:JSON.stringify({category:cat,ids})});
    if(Array.isArray(d.items))items=d.items;
    else await refresh();
    triggerFlash('',movedId);
    note('ok','Moved "'+movedTitle+'" '+(dir<0?'up':'down')+' within '+cat+' (position '+(target+1)+' of '+catList.length+').');
  }catch(e){note('err',e.message)}finally{busyReorder=false;render()}
}
async function quickToggle(it,field,btn){
  const busyKey=it.id+':'+field;
  if(busyIds.has(busyKey))return;
  const nextVal=!it[field];
  busyIds.add(busyKey);
  if(btn)btn.disabled=true;
  try{
    const body={};body[field]=nextVal;
    await api('/api/gallery/admin/videos/'+it.id+'/',{method:'PATCH',body:JSON.stringify(body)});
    await refresh();
    const label=field==='active'?(nextVal?'published':'moved to Draft'):(nextVal?'featured on homepage':'removed from homepage featured');
    note('ok','"'+it.title+'" '+label+'.');
  }catch(e){
    if(btn)btn.disabled=false;
    note('err',e.message);
  }finally{
    busyIds.delete(busyKey);
  }
}
async function quickRefreshThumb(it,btn){
  if(refreshingAll||busyIds.has(it.id+':refresh'))return;
  if(!isRefreshEligible(it)){note('warn','This video is not eligible for automatic refresh.');return}
  busyIds.add(it.id+':refresh');
  if(btn){btn.disabled=true;btn.textContent='Refreshing...'}
  try{
    const d=await api('/api/gallery/admin/videos/'+it.id+'/refresh-thumbnail/',{method:'POST'});
    await refresh();
    const count=Array.isArray(d.item?.thumbnailCandidates)?d.item.thumbnailCandidates.length:0;
    note('ok',count?'Thumbnail refreshed for "'+it.title+'" ('+count+' option'+(count===1?'':'s')+').':'No new provider thumbnail returned; existing cover preserved.');
  }catch(e){note('err',e.message)}finally{busyIds.delete(it.id+':refresh');if(btn){btn.disabled=refreshingAll;btn.textContent='Refresh'}}
}
async function refreshAllVideos(){
  if(refreshingAll||!token)return;
  const snapshot=[...items];
  const eligible=snapshot.filter(isRefreshEligible);
  const skipped=snapshot.length-eligible.length;
  if(!eligible.length){
    note('warn',snapshot.length?'No eligible videos found to refresh ('+skipped+' skipped).':'No videos in the gallery yet.');
    return;
  }
  const btn=$('refreshAllBtn');
  const editRefBtn=$('refreshThumbBtn');
  refreshingAll=true;
  if(btn){btn.disabled=true;btn.textContent='Refreshing 0/'+eligible.length+'...'}
  if(editRefBtn)editRefBtn.disabled=true;
  render();
  let refreshedCount=0;
  const failures=[];
  let aborted=false;
  try{
    for(let i=0;i<eligible.length;i++){
      if(!token){aborted=true;break}
      const it=eligible[i];
      const label=(it.title&&it.title.trim())||it.id;
      if(btn)btn.textContent='Refreshing '+(i+1)+'/'+eligible.length+'...';
      note('ok','Refreshing video '+(i+1)+' of '+eligible.length+': "'+label+'"...');
      let attempt=0;
      while(true){
        try{
          const d=await api('/api/gallery/admin/videos/'+it.id+'/refresh-thumbnail/',{method:'POST'});
          refreshedCount++;
          if(editingId===it.id&&d.item){
            formCandidates=Array.isArray(d.item.thumbnailCandidates)?d.item.thumbnailCandidates.map(c=>({...c})):[];
            selectedThumb=d.item.isPlaceholderThumbnail?null:(d.item.thumbnailUrl||null);
            renderThumbPicker();
          }
          break;
        }catch(e){
          if(e&&e.status===429&&attempt===0&&token){
            attempt++;
            const waitSec=Math.max(1,Math.min(65,Math.ceil(e.retryAfter||15)));
            note('warn','Rate limit reached while refreshing ('+(i+1)+'/'+eligible.length+'). Pausing '+waitSec+'s before retrying "'+label+'"...');
            await sleep(waitSec*1000);
            if(!token){aborted=true;break}
            continue;
          }
          failures.push({title:label,reason:(e&&e.message)||'Refresh failed'});
          break;
        }
      }
      if(aborted)break;
    }
    if(token&&!aborted){
      await refresh();
      const skipPart=skipped?' ('+skipped+' ineligible skipped)':'';
      const detail=failures.length?' Failed: '+failures.slice(0,4).map(f=>f.title+' — '+f.reason).join('; ')+(failures.length>4?'; and '+(failures.length-4)+' more':'')+'.':'';
      if(failures.length===0){
        note('ok','Refreshed all '+refreshedCount+' eligible video'+(refreshedCount===1?'':'s')+skipPart+'. Original descriptions and manually configured settings were preserved.');
      }else if(refreshedCount>0){
        note('warn','Refreshed '+refreshedCount+' of '+eligible.length+' eligible videos; '+failures.length+' failed'+skipPart+'. Existing records were preserved for failed items.'+detail);
      }else{
        note('err','Failed to refresh all '+failures.length+' eligible video'+(failures.length===1?'':'s')+skipPart+'. Existing records were preserved.'+detail);
      }
    }
  }catch(e){
    if(token&&!aborted)note('err','Refresh completed with a reload error: '+e.message);
  }finally{
    refreshingAll=false;
    if(btn){btn.disabled=false;btn.textContent='Refresh All Videos'}
    if(editRefBtn)editRefBtn.disabled=false;
    if(token)render();
  }
}

function render(){
  const list=$('list');list.replaceChildren();
  const known=new Set(DEFAULT_CATEGORIES);
  const groupedOrder=[...categoryOrder];
  items.forEach(it=>{if(it.category&&!known.has(it.category)&&!groupedOrder.includes(it.category))groupedOrder.push(it.category)});
  groupedOrder.forEach((cat,catIdx)=>{
    const isConfigured=categoryOrder.includes(cat);
    const catIdxConfigured=categoryOrder.indexOf(cat);
    const catItems=videosInCategory(cat);
    const draftCount=catItems.filter(v=>!v.active).length;
    const isCollapsed=collapsed.has(cat);
    const sec=el('div','cat-sec'+(isCollapsed?' collapsed':'')+(flashCat===cat?' flash':''));
    sec.dataset.category=cat;

    const bodyId='cat-body-'+cat.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    const head=el('div','cat-head');
    const toggle=el('button','cat-toggle');
    toggle.type='button';
    toggle.setAttribute('aria-expanded',String(!isCollapsed));
    toggle.setAttribute('aria-controls',bodyId);
    toggle.setAttribute('aria-label',(isCollapsed?'Expand ':'Collapse ')+cat);
    const chev=el('span','cat-chev',isCollapsed?'▸':'▾');
    chev.setAttribute('aria-hidden','true');
    const nameEl=el('span','cat-name',cat);
    const cnt=el('span','cat-count',catItems.length+' '+(catItems.length===1?'video':'videos'));
    toggle.append(chev,nameEl,cnt);
    if(draftCount>0)toggle.append(el('span','cat-draft',draftCount+' Draft'));
    toggle.onclick=()=>{if(collapsed.has(cat))collapsed.delete(cat);else collapsed.add(cat);render()};

    const catActs=el('div','cat-acts');
    if(isConfigured){
      const upBtn=el('button','ord-btn','↑');upBtn.type='button';
      upBtn.title='Move Category Up';
      upBtn.setAttribute('aria-label','Move category '+cat+' up');
      upBtn.disabled=busyReorder||catIdxConfigured<=0;
      upBtn.onclick=()=>moveCategory(catIdxConfigured,-1);

      const dnBtn=el('button','ord-btn','↓');dnBtn.type='button';
      dnBtn.title='Move Category Down';
      dnBtn.setAttribute('aria-label','Move category '+cat+' down');
      dnBtn.disabled=busyReorder||catIdxConfigured>=categoryOrder.length-1;
      dnBtn.onclick=()=>moveCategory(catIdxConfigured,1);

      catActs.append(upBtn,dnBtn);
    }
    head.append(toggle,catActs);

    const body=el('div','cat-body');
    body.id=bodyId;
    if(!catItems.length){
      body.append(el('div','empty-cat','No videos in this category yet.'));
    }else{
      catItems.forEach((it,i)=>{
        const card=el('div','card item'+(it.active?'':' is-draft')+(flashVid===it.id?' flash':''));
        const ordGrp=el('div','ord-group');
        const vUp=el('button','ord-btn','↑');vUp.type='button';
        vUp.title='Move Video Up';
        vUp.setAttribute('aria-label','Move '+it.title+' up in '+cat);
        vUp.disabled=busyReorder||i<=0;
        vUp.onclick=()=>moveVideoInCategory(cat,it.id,-1);
        const vDn=el('button','ord-btn','↓');vDn.type='button';
        vDn.title='Move Video Down';
        vDn.setAttribute('aria-label','Move '+it.title+' down in '+cat);
        vDn.disabled=busyReorder||i>=catItems.length-1;
        vDn.onclick=()=>moveVideoInCategory(cat,it.id,1);
        ordGrp.append(vUp,vDn);

        const seq=el('span','seq',padSeq(i));seq.setAttribute('aria-label','Position '+padSeq(i)+' in '+cat);
        const img=el('img','thumb');img.src=safeThumb(it.thumbnailUrl,it.isPlaceholderThumbnail);img.alt=it.title;img.referrerPolicy='no-referrer';
        img.onerror=()=>{img.src=PLACEHOLDER};
        const meta=el('div','meta');
        const badges=el('div','badges');
        badges.append(el('span','b',it.platform),el('span','b '+(it.active?'pub':'dr'),it.active?'Published':'Draft / Unpublished'));
        if(it.featured)badges.append(el('span','b ft','Featured'));
        const tExp=thumbExp(it.thumbnailUrl);
        if(it.isPlaceholderThumbnail||!it.thumbnailUrl)badges.append(el('span','b dr','Thumb Unavailable'));
        else if(tExp&&tExp.expired)badges.append(el('span','b bl','Thumb Expired'));
        if(it.embedStatus==='embed_blocked')badges.append(el('span','b bl','Embed Blocked'));
        else if(it.embedStatus==='unverified')badges.append(el('span','b dr','Unverified'));
        const displayTitle=(it.title&&it.title.trim())||(it.description&&it.description.trim().slice(0,90))||'Untitled Video';
        meta.append(badges,el('div','title',displayTitle));
        if(it.description&&it.title&&it.description.trim())meta.append(el('div','desc-snip',it.description.replace(/\\s+/g,' ').trim().slice(0,140)));
        if(it.original_share_url)meta.append(el('div','url','Share URL: '+it.original_share_url));
        if(it.resolved_video_url&&it.resolved_video_url!==it.original_share_url)meta.append(el('div','url','Resolved URL: '+it.resolved_video_url));
        else if(!it.original_share_url)meta.append(el('div','url',it.originalUrl));

        const acts=el('div','item-acts');
        const pubBtn=el('button','mini-btn'+(it.active?' on':''),it.active?'Unpublish':'Publish');
        pubBtn.type='button';pubBtn.onclick=()=>quickToggle(it,'active',pubBtn);
        const featBtn=el('button','mini-btn'+(it.featured?' fton':''),it.featured?'Unfeature':'Feature');
        featBtn.type='button';
        featBtn.setAttribute('aria-pressed',String(!!it.featured));
        featBtn.setAttribute('aria-label',(it.featured?'Unfeature ':'Feature ')+displayTitle);
        featBtn.disabled=busyIds.has(it.id+':featured');
        featBtn.onclick=()=>quickToggle(it,'featured',featBtn);
        const refBtn=el('button','mini-btn','Refresh');refBtn.type='button';refBtn.title='Refresh Thumbnail';
        refBtn.disabled=refreshingAll||busyIds.has(it.id+':refresh')||!isRefreshEligible(it);
        refBtn.onclick=()=>quickRefreshThumb(it,refBtn);
        const editBtn=el('button','mini-btn','Edit');editBtn.type='button';
        editBtn.setAttribute('aria-label','Edit '+displayTitle);
        editBtn.onclick=()=>openEdit(it);
        const delBtn=el('button','mini-btn dan','Delete');delBtn.type='button';
        delBtn.setAttribute('aria-label','Delete '+displayTitle);
        delBtn.onclick=()=>openDeleteConfirm(it);
        acts.append(pubBtn,featBtn,refBtn,editBtn,delBtn);
        card.append(ordGrp,seq,img,meta,acts);
        body.append(card);
      });
    }
    sec.append(head,body);
    list.append(sec);
  });
}

function showPreview(it){
  const box=$('previewBox');box.replaceChildren();
  const h=el('div','top');h.append(el('h2','',it.title));
  const c=el('button','','Close');c.type='button';c.onclick=()=>{box.replaceChildren();$('previewBg').classList.add('hide')};h.append(c);
  const resText=it.original_share_url?(it.resolved_video_url?'Succeeded (resolved from share link)':'Failed (unresolved share link)'):'Direct video URL';
  const embText=it.embedStatus==='embed_blocked'?'Blocked by platform':it.embedUrl?'Generated ('+it.embedStatus+')':'Unavailable';
  box.append(h,el('p','','Platform: '+it.platform),el('p','','Category: '+it.category),el('p','','URL Resolution: '+resText),el('p','','Embed Generation: '+embText));
  if(it.original_share_url)box.append(el('p','url','Original Share URL: '+it.original_share_url));
  box.append(el('p','url','Resolved Video URL: '+(it.resolved_video_url||it.originalUrl)),el('p','url','Embed URL: '+(it.embedUrl||'None')));
  if(it.embedBlockReason)box.append(el('p','warn','Block Reason: '+it.embedBlockReason));
  else if(it.verificationNote)box.append(el('p','warn',it.verificationNote));
  if(it.description){const dp=el('p','',it.description);dp.style.whiteSpace='pre-wrap';box.append(dp);}
  if(it.embedStatus==='embed_blocked'){
    const fb=el('div','vnote vwarn','Preview unavailable for embedded playback.');
    const openLink=el('a','pri','Open Original Video');
    openLink.href=it.originalUrl;openLink.target='_blank';openLink.rel='noopener noreferrer';
    openLink.style.cssText='display:inline-block;margin-top:8px;padding:7px 14px;border-radius:8px;text-decoration:none;font-size:12px;font-weight:800';
    const wrap=el('div','');wrap.append(fb,openLink);box.append(wrap);
  }else if(it.embedUrl){
    const row=el('div','row');row.style.marginTop='10px';
    const loadBtn=el('button','pri','Load Official Embed Preview');loadBtn.type='button';
    const holder=el('div','');holder.style.marginTop='10px';
    loadBtn.onclick=()=>{
      holder.replaceChildren();
      const f=document.createElement('iframe');
      f.src=it.embedUrl;f.title=it.title;f.referrerPolicy='strict-origin-when-cross-origin';
      f.allow='encrypted-media; fullscreen; picture-in-picture';f.allowFullscreen=true;
      f.style.cssText='width:100%;height:'+(it.aspect==='portrait'?'360px':'260px')+';border:1px solid #334155;border-radius:12px;background:#020617';
      holder.append(f);
    };
    row.append(loadBtn);box.append(row,holder);
  }
  $('previewBg').classList.remove('hide');
}
function closeDel(){pendingDel=null;$('delBg').classList.add('hide')}
function openDeleteConfirm(it){
  pendingDel=it.id;
  const box=$('delBox');box.replaceChildren();
  const h=el('h2','','Delete Video Permanently?');h.id='delTitle';
  const info=el('p','',it.title+' ('+(it.active?'Published':'Draft')+' · '+it.platform+')');
  const warn=el('p','warn','This permanently deletes this record from the HyperTune Garage gallery and removes it from both the homepage and /gallery/.');
  const safe=el('p','sub','Your original social media post on Instagram, TikTok, or Facebook will NOT be deleted.');
  const actions=el('div','row');actions.style.justifyContent='flex-end';actions.style.marginTop='14px';
  const cancel=el('button','','Cancel');cancel.type='button';cancel.onclick=closeDel;
  const confirm=el('button','dan','Permanently Delete Video');confirm.type='button';
  confirm.onclick=()=>del(it.id,confirm,cancel);
  actions.append(cancel,confirm);
  box.append(h,info,warn,safe,actions);
  $('delBg').classList.remove('hide');
  cancel.focus();
}

async function refresh(tok){
  const d=await api('/api/gallery/admin/videos/',{},tok);
  items=Array.isArray(d.items)?d.items:[];
  if(Array.isArray(d.categoryOrder))syncCategoryOrder(d.categoryOrder);
  const s=d.stats||{total:0,published:0,drafts:0,featured:0};
  $('sTotal').textContent=s.total;$('sPub').textContent=s.published;$('sDraft').textContent=s.drafts;$('sFeat').textContent=s.featured;
  render();
}

function openAdd(){
  editingId=null;formCandidates=[];selectedThumb=null;
  $('formTitle').textContent='Add Video';
  $('saveBtn').textContent='Add Video';
  $('videoForm').reset();
  $('fOrder').value='';
  $('fActive').checked=true;
  $('fFeat').checked=false;
  $('refreshThumbBtn').classList.add('hide');
  $('formPreviewBtn').classList.add('hide');
  setVerifyNote('','');
  $('videoForm').classList.remove('hide');
  renderThumbPicker();
  note('ok','');
  $('videoForm').scrollIntoView?.({behavior:'smooth',block:'start'});
  $('fUrl').focus?.();
}
function openEdit(it){
  editingId=it.id;
  formCandidates=Array.isArray(it.thumbnailCandidates)?it.thumbnailCandidates.map(c=>({...c})):[];
  selectedThumb=it.isPlaceholderThumbnail?null:(it.thumbnailUrl||null);
  if(selectedThumb&&!formCandidates.some(c=>c.url===selectedThumb))formCandidates.unshift({url:selectedThumb,source:'custom_url',label:'Current Thumbnail'});
  $('formTitle').textContent='Edit Video';
  $('saveBtn').textContent='Save Changes';
  $('fUrl').value=it.originalUrl;$('fTitle').value=it.title;$('fCat').value=it.category;$('fPlat').value=it.platform;
  $('fOrder').value=String(it.displayOrder);
  $('fDesc').value=it.description||'';
  $('fFeat').checked=!!it.featured;$('fActive').checked=!!it.active;
  $('refreshThumbBtn').classList.remove('hide');
  $('formPreviewBtn').classList.remove('hide');
  setVerifyNote(it.embedStatus==='embed_blocked'?'vwarn':'',it.embedBlockReason||it.verificationNote||'');
  $('videoForm').classList.remove('hide');
  renderThumbPicker();
  $('videoForm').scrollIntoView?.({behavior:'smooth',block:'start'});
  $('fTitle').focus?.();
}

async function refreshThumbInEdit(){
  if(!editingId||refreshingAll)return;
  const btn=$('refreshThumbBtn');btn.disabled=true;btn.textContent='Refreshing...';
  try{
    const d=await api('/api/gallery/admin/videos/'+editingId+'/refresh-thumbnail/',{method:'POST'});
    await refresh();
    const updated=d.item;
    if(updated){
      formCandidates=Array.isArray(updated.thumbnailCandidates)?updated.thumbnailCandidates.map(c=>({...c})):[];
      selectedThumb=updated.isPlaceholderThumbnail?null:(updated.thumbnailUrl||null);
      renderThumbPicker();
    }
    const count=formCandidates.length;
    note('ok',count?'Thumbnail refreshed ('+count+' option'+(count===1?'':'s')+' available). Existing description preserved.':'No new provider thumbnail returned; existing cover preserved.');
  }catch(e){note('err',e.message)}finally{btn.disabled=refreshingAll;btn.textContent='Refresh Thumbnail'}
}

async function del(id,btn,cancelBtn){
  const busyKey=id+':delete';
  if(busyIds.has(busyKey))return;
  busyIds.add(busyKey);
  if(btn)btn.disabled=true;if(cancelBtn)cancelBtn.disabled=true;
  try{
    await api('/api/gallery/admin/videos/'+id+'/',{method:'DELETE'});
    if(editingId===id){editingId=null;$('videoForm').classList.add('hide');$('videoForm').reset()}
    closeDel();await refresh();
    note('ok','Video deleted from HyperTune Garage. The original social media post was not affected.');
  }catch(e){
    if(btn)btn.disabled=false;if(cancelBtn)cancelBtn.disabled=false;
    note('err',e.message);
  }finally{
    busyIds.delete(busyKey);
  }
}

$('loginForm').onsubmit=async e=>{
  e.preventDefault();
  if(loggingIn)return;
  const t=$('tokInput').value.trim();
  if(!t)return;
  loggingIn=true;
  const btn=$('signInBtn');if(btn){btn.disabled=true;btn.textContent='Signing In...'}
  $('authErr').classList.add('hide');
  try{await refresh(t);token=t;$('tokInput').value='';$('loginForm').classList.add('hide');$('app').classList.remove('hide')}
  catch(err){$('authErr').textContent=err.message;$('authErr').classList.remove('hide')}
  finally{loggingIn=false;if(btn){btn.disabled=false;btn.textContent='Sign In'}}
};
$('lockBtn').onclick=()=>{token='';items=[];categoryOrder=[...DEFAULT_CATEGORIES];collapsed.clear();busyIds.clear();refreshingAll=false;flashCat='';flashVid='';saving=false;const rb=$('refreshAllBtn');if(rb){rb.disabled=false;rb.textContent='Refresh All Videos'}$('app').classList.add('hide');$('loginForm').classList.remove('hide')};
$('addBtn').onclick=openAdd;
$('refreshAllBtn').onclick=refreshAllVideos;
$('closeFormBtn').onclick=$('cancelBtn').onclick=()=>{if(!saving)$('videoForm').classList.add('hide')};
$('fUrl').oninput=()=>{const p=detect($('fUrl').value.trim());if(p)$('fPlat').value=p};
$('refreshThumbBtn').onclick=refreshThumbInEdit;
$('formPreviewBtn').onclick=()=>{const cur=items.find(x=>x.id===editingId);if(cur)showPreview(cur)};
$('verifyBtn').onclick=async()=>{
  if(verifying)return;
  const u=$('fUrl').value.trim();
  if(!u){setVerifyNote('verr','Please enter a social video URL first.');$('fUrl').focus();return}
  verifying=true;
  const btn=$('verifyBtn');btn.disabled=true;btn.textContent='Verifying...';
  setVerifyNote('','Checking URL, resolving embed, and retrieving original thumbnail & description...');
  try{
    const d=await api('/api/gallery/admin/verify-url/',{method:'POST',body:JSON.stringify({url:u,platform:$('fPlat').value})});
    if(d.validation?.platform)$('fPlat').value=d.validation.platform;
    if(!$('fTitle').value&&d.suggestedTitle)$('fTitle').value=d.suggestedTitle;
    if(!$('fDesc').value.trim()&&d.suggestedDescription)$('fDesc').value=d.suggestedDescription;
    const kept=formCandidates.filter(c=>c.source==='manual_upload'||c.source==='video_frame'||c.source==='custom_url');
    const fetched=Array.isArray(d.thumbnailCandidates)?d.thumbnailCandidates:[];
    formCandidates=[...fetched];
    kept.forEach(k=>{if(!formCandidates.some(c=>c.url===k.url))formCandidates.push(k)});
    if(d.suggestedThumbnailUrl&&!kept.length)selectedThumb=d.suggestedThumbnailUrl;
    else if(!selectedThumb&&formCandidates.length)selectedThumb=formCandidates[0].url;
    renderThumbPicker();
    const parts=[];
    if(d.resolutionStatus==='resolved')parts.push('Resolution: SUCCEEDED → '+d.resolved_video_url);
    else if(d.resolutionStatus==='failed')parts.push('Resolution: FAILED');
    else parts.push('Resolution: Direct URL');
    parts.push('Embed: '+(d.embedGenerationStatus==='blocked'?'BLOCKED BY PLATFORM':d.embedGenerationStatus==='generated'?'GENERATED':'UNAVAILABLE'));
    parts.push('Thumbnails: '+(fetched.length?fetched.length+' retrieved':'None retrieved (Workshop Cover Placeholder will be used)'));
    parts.push('Description: '+(d.suggestedDescription?'Retrieved ('+d.suggestedDescription.length+' chars)':'Not provided by platform'));
    if(d.thumbnailNote)parts.push(d.thumbnailNote);
    if(d.verificationNote)parts.push(d.verificationNote);
    const kind=(d.resolutionStatus==='failed'||d.embedGenerationStatus==='blocked')?'vwarn':'vok';
    setVerifyNote(kind,parts.join(' | '));
  }catch(e){
    setVerifyNote('verr','Verification failed: '+e.message);
  }finally{
    verifying=false;btn.disabled=false;btn.textContent='Verify URL';
  }
};
$('videoForm').onsubmit=async e=>{
  e.preventDefault();
  if(saving)return;
  const u=$('fUrl').value.trim();
  const ttl=$('fTitle').value.trim();
  if(!u||!ttl){note('err','Both a valid video URL and title are required.');return}
  const body={
    url:u,
    title:ttl,
    description:$('fDesc').value.trim(),
    platform:$('fPlat').value,
    category:$('fCat').value,
    thumbnailUrl:selectedThumb||null,
    thumbnailCandidates:formCandidates.slice(0,6),
    featured:$('fFeat').checked,
    active:$('fActive').checked
  };
  const ord=$('fOrder').value.trim();if(ord!=='')body.displayOrder=Number(ord);
  saving=true;
  const isEdit=!!editingId;
  const saveId=editingId;
  const sb=$('saveBtn'),cb=$('cancelBtn'),xb=$('closeFormBtn');
  if(sb){sb.disabled=true;sb.textContent=isEdit?'Saving...':'Adding...'}
  if(cb)cb.disabled=true;if(xb)xb.disabled=true;
  try{
    if(isEdit)await api('/api/gallery/admin/videos/'+saveId+'/',{method:'PUT',body:JSON.stringify(body)});
    else await api('/api/gallery/admin/videos/',{method:'POST',body:JSON.stringify(body)});
    $('videoForm').classList.add('hide');
    editingId=null;
    await refresh();
    if(saveId){triggerFlash('',saveId);render()}
    note('ok',isEdit?'Changes saved live.':'Video added live.');
  }catch(err){note('err',err.message)}
  finally{
    saving=false;
    if(sb){sb.disabled=false;sb.textContent=editingId?'Save Changes':'Add Video'}
    if(cb)cb.disabled=false;if(xb)xb.disabled=false;
  }
};
$('previewBg').onclick=e=>{if(e.target===$('previewBg')){$('previewBox').replaceChildren();$('previewBg').classList.add('hide')}};
$('delBg').onclick=e=>{if(e.target===$('delBg'))closeDel()};
window.addEventListener('keydown',e=>{if(e.key==='Escape'){$('previewBox').replaceChildren();$('previewBg').classList.add('hide');closeDel()}});
})();
</script>
</body>
</html>`;
}
