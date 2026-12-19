/* ---------- media helpers: YouTube, TikTok, Vimeo, MP4 ---------- */
function parse(url){
  if(!url) return {type:'none'};
  let m = url.match(/tiktok\.com\/.*\/video\/(\d+)/);
  if(m) return {type:'tiktok', id:m[1], src:url};
  m = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
  if(m) return {type:'youtube', id:m[1]};
  m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if(m) return {type:'vimeo', id:m[1]};
  if(/\.(mp4|webm|mov)(\?|$)/i.test(url)) return {type:'file', src:url};
  return {type:'link', src:url};
}
function esc(s){return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}

function card(v,i){
  const p = parse(v.url);
  if(p.type==='tiktok' && !v.poster){
    const meta = [v.client, v.role].filter(Boolean).map(esc).join(' · ');
    return `<div class="card tt-card reveal" data-i="${i}">
    <div class="media"><iframe loading="lazy" src="https://www.tiktok.com/player/v1/${p.id}?music_info=0&description=0&rel=0&native_context_menu=0" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen title="TikTok video"></iframe></div>
    ${v.title?`<h3 dir="auto">${esc(v.title)}</h3>`:''}<div class="meta">${meta}</div>
  </div>`;
  }
  let media = '';
  const poster = v.poster || (p.type==='youtube' ? `https://img.youtube.com/vi/${p.id}/maxresdefault.jpg` : '');
  if(poster) media += `<img src="${esc(poster)}" alt="" loading="lazy" ${p.type==='youtube'?`onerror="this.src='https://img.youtube.com/vi/${p.id}/hqdefault.jpg'"`:''}>`;
  if(p.type==='file') media += `<video src="${esc(p.src)}" muted loop playsinline preload="metadata"></video>`;
  if(!poster && p.type!=='file') media += `<div class="ph">${String(i+1).padStart(2,'0')}</div>`;
  const rows = [
    v.client ? `<div>Client: <span>${esc(v.client)}</span></div>` : '',
    v.role   ? `<div>Role: <span>${esc(v.role)}</span></div>` : ''
  ].join('');
  return `<a class="card reveal" href="${esc(v.url||'#')}" data-i="${i}">
    <div class="media">${media}</div>
    <h3 dir="auto">${esc(v.title)}</h3>
    <div class="meta">${rows}</div>
  </a>`;
}

/* TikTok covers come from TikTok's public oEmbed; if it fails the placeholder stays */
async function tiktokCover(el, url){
  try{
    const r = await fetch('https://www.tiktok.com/oembed?url='+encodeURIComponent(url));
    const d = await r.json();
    if(d.thumbnail_url){
      const img = new Image(); img.alt=''; img.src = d.thumbnail_url;
      img.onload = () => { const ph = el.querySelector('.ph'); if(ph) ph.remove(); el.prepend(img); };
    }
  }catch(e){}
}

const lb = document.getElementById('lb'), frame = document.getElementById('lbFrame');
function openLB(p){
  frame.classList.toggle('tall', p.type==='tiktok');
  if(p.type==='youtube') frame.innerHTML = `<iframe src="https://www.youtube.com/embed/${p.id}?autoplay=1&rel=0" allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe>`;
  if(p.type==='tiktok')  frame.innerHTML = `<iframe src="https://www.tiktok.com/player/v1/${p.id}?autoplay=1&rel=0" allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe>`;
  if(p.type==='vimeo')   frame.innerHTML = `<iframe src="https://player.vimeo.com/video/${p.id}?autoplay=1" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
  if(p.type==='file')    frame.innerHTML = `<video src="${esc(p.src)}" controls autoplay playsinline></video>`;
  lb.classList.add('open'); document.getElementById('cursor').classList.remove('on');
}
function closeLB(){ lb.classList.remove('open'); frame.innerHTML=''; }
document.getElementById('lbClose').onclick = closeLB;
lb.addEventListener('click', e => { if(e.target===lb) closeLB(); });
addEventListener('keydown', e => { if(e.key==='Escape') closeLB(); });
