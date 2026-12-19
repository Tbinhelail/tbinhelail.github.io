document.getElementById('yr').textContent = new Date().getFullYear();

/* ---------- media helpers ---------- */
function parse(url){
  if(!url) return {type:'none'};
  let m = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
  if(m) return {type:'youtube', id:m[1]};
  m = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if(m) return {type:'vimeo', id:m[1]};
  if(/\.(mp4|webm|mov)(\?|$)/i.test(url)) return {type:'file', src:url};
  return {type:'link', src:url};
}
function esc(s){return String(s||'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}

function card(v,i){
  const p = parse(v.url);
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
    <h3>${esc(v.title)}</h3>
    <div class="meta">${rows}</div>
  </a>`;
}

let ITEMS = [];
async function load(){
  try{
    const r = await fetch('videos.json?'+Date.now());
    ITEMS = await r.json();
  }catch(e){ ITEMS = []; }
  const grid = document.getElementById('work');
  grid.innerHTML = ITEMS.map(card).join('');
  wire();
  observe();
}

/* ---------- interactions ---------- */
const cur = document.getElementById('cursor');
addEventListener('mousemove', e => { cur.style.left = e.clientX+'px'; cur.style.top = e.clientY+'px'; });

function wire(){
  document.querySelectorAll('.card').forEach(c=>{
    const vid = c.querySelector('video');
    if(vid){
      vid.addEventListener('loadeddata',()=>vid.classList.add('ready'));
      if(!c.querySelector('img')) vid.style.opacity = 1;
    }
    c.addEventListener('mouseenter',()=>{ cur.classList.add('on'); if(vid){vid.play().catch(()=>{});} });
    c.addEventListener('mouseleave',()=>{ cur.classList.remove('on'); if(vid){vid.pause();} });
    c.addEventListener('click',e=>{
      const v = ITEMS[c.dataset.i]; const p = parse(v.url);
      if(p.type==='link') return;            // normal link opens
      e.preventDefault();
      if(p.type==='none') return;            // placeholder card
      openLB(p);
    });
  });
}

const lb = document.getElementById('lb'), frame = document.getElementById('lbFrame');
function openLB(p){
  if(p.type==='youtube') frame.innerHTML = `<iframe src="https://www.youtube.com/embed/${p.id}?autoplay=1&rel=0" allow="autoplay; fullscreen; encrypted-media" allowfullscreen></iframe>`;
  if(p.type==='vimeo')   frame.innerHTML = `<iframe src="https://player.vimeo.com/video/${p.id}?autoplay=1" allow="autoplay; fullscreen" allowfullscreen></iframe>`;
  if(p.type==='file')    frame.innerHTML = `<video src="${esc(p.src)}" controls autoplay playsinline></video>`;
  lb.classList.add('open'); cur.classList.remove('on');
}
function closeLB(){ lb.classList.remove('open'); frame.innerHTML=''; }
document.getElementById('lbClose').onclick = closeLB;
lb.addEventListener('click', e => { if(e.target===lb) closeLB(); });
addEventListener('keydown', e => { if(e.key==='Escape') closeLB(); });

/* ---------- reveal on scroll + active nav ---------- */
function observe(){
  const io = new IntersectionObserver(es=>es.forEach(x=>{ if(x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target);} }),{threshold:.12});
  document.querySelectorAll('.reveal:not(.in)').forEach(el=>io.observe(el));
}
const links = [...document.querySelectorAll('nav a')];
const secs = ['work','bio','contact'].map(id=>document.getElementById(id));
addEventListener('scroll',()=>{
  let cur='work'; secs.forEach(s=>{ if(s.getBoundingClientRect().top < innerHeight*0.4) cur=s.id; });
  links.forEach(a=>a.classList.toggle('active', a.getAttribute('href')==='#'+cur));
},{passive:true});

/* ---------- fit the big name to the full width ---------- */
function fit(){
  const h = document.getElementById('name'); const w = h.parentElement.clientWidth - 2;
  h.style.fontSize = '100px';
  h.style.fontSize = (100 * w / h.getBoundingClientRect().width) + 'px';
}
addEventListener('resize', fit); document.fonts.ready.then(fit); fit();

observe(); load();
