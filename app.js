document.getElementById('yr').textContent = new Date().getFullYear();

/* ---------- load videos.json into the YouTube and TikTok grids ---------- */
let ITEMS = [];
async function load(){
  try{
    const r = await fetch('videos.json?'+Date.now());
    ITEMS = await r.json();
  }catch(e){ ITEMS = []; }
  ITEMS.forEach((v,i)=>{ v._i = i; v._p = (v.platform || (parse(v.url).type==='tiktok' ? 'tiktok' : 'youtube')).toLowerCase(); });
  ['youtube','tiktok'].forEach(pf=>{
    const list = ITEMS.filter(v=>v._p===pf);
    const box = document.getElementById('grid-'+pf);
    box.innerHTML = list.map((v,n)=>card(v,n).replace(`data-i="${n}"`,`data-i="${v._i}"`)).join('');
    box.closest('.work-sec').style.display = list.length ? '' : 'none';
    if(pf==='youtube') showMore(box);
    else carousel(box);
  });
  document.querySelectorAll('#grid-tiktok .card').forEach(c=>{
    const v = ITEMS[c.dataset.i];
    if(!v.poster && parse(v.url).type==='tiktok') tiktokCover(c.querySelector('.media'), v.url);
  });
  wire();
  observe();
}

/* ---------- Show more (grids with more than 4) + TikTok side-scroll ---------- */
const LIMIT = 4;
function showMore(box){
  const cards=[...box.children]; const old=box.parentNode.querySelector('.more-btn'); if(old) old.remove();
  if(cards.length<=LIMIT) return;
  cards.slice(LIMIT).forEach(c=>c.classList.add('is-hidden'));
  const b=document.createElement('button'); b.className='more-btn'; b.textContent='Show more';
  b.onclick=()=>{ const open=b.dataset.open==='1';
    cards.slice(LIMIT).forEach(c=>{ c.classList.toggle('is-hidden',open); if(!open) c.classList.add('in'); });
    b.dataset.open=open?'0':'1'; b.textContent=open?'Show more':'Show less';
    if(open) box.closest('.work-sec').scrollIntoView({behavior:'smooth'}); };
  box.after(b);
}
function carousel(box){
  box.classList.add('rail');
  const head=box.closest('.work-sec').querySelector('.sec-head');
  if(head.querySelector('.arrows')) return;
  const w=document.createElement('div'); w.className='arrows';
  w.innerHTML='<button aria-label="Previous">&larr;</button><button aria-label="Next">&rarr;</button>';
  const step=d=>box.scrollBy({left:d*box.clientWidth*0.9,behavior:'smooth'});
  w.children[0].onclick=()=>step(-1); w.children[1].onclick=()=>step(1);
  head.appendChild(w);
}

/* ---------- interactions ---------- */
const cur = document.getElementById('cursor');
addEventListener('mousemove', e => { cur.style.left = e.clientX+'px'; cur.style.top = e.clientY+'px'; });

function wire(){
  document.querySelectorAll('a.card').forEach(c=>{
    const vid = c.querySelector('video');
    if(vid){
      vid.addEventListener('loadeddata',()=>vid.classList.add('ready'));
      if(!c.querySelector('img')) vid.style.opacity = 1;
    }
    c.addEventListener('mouseenter',()=>{ cur.classList.add('on'); if(vid){vid.play().catch(()=>{});} });
    c.addEventListener('mouseleave',()=>{ cur.classList.remove('on'); if(vid){vid.pause();} });
    c.addEventListener('click',e=>{
      const p = parse(ITEMS[c.dataset.i].url);
      if(p.type==='link'){ c.target='_blank'; return; }
      e.preventDefault();
      if(p.type==='none') return;
      openLB(p);
    });
  });
}

/* ---------- reveal on scroll + active nav ---------- */
function observe(){
  const io = new IntersectionObserver(es=>es.forEach(x=>{ if(x.isIntersecting){ x.target.classList.add('in'); io.unobserve(x.target);} }),{threshold:.12});
  document.querySelectorAll('.reveal:not(.in)').forEach(el=>io.observe(el));
}
const links = [...document.querySelectorAll('nav a')];
const secs = ['work','bio','contact'].map(id=>document.getElementById(id));
addEventListener('scroll',()=>{
  let at='work'; secs.forEach(s=>{ if(s.getBoundingClientRect().top < innerHeight*0.4) at=s.id; });
  links.forEach(a=>a.classList.toggle('active', a.getAttribute('href')==='#'+at));
},{passive:true});

/* ---------- fit the big name: last letter ends at the shoulder in the photo ---------- */
const SHOULDER = 0.72; // shoulder edge, as a share of the photo's width
function fit(){
  const h = document.getElementById('name'), box = h.parentElement, img = document.querySelector('.hero img');
  let w = box.clientWidth - 2;
  if(img && img.naturalWidth){
    const cs = getComputedStyle(img), iw = img.naturalWidth, ih = img.naturalHeight, bw = img.offsetWidth, bh = img.offsetHeight;
    const s = cs.objectFit==='contain' ? Math.min(bw/iw,bh/ih) : Math.max(bw/iw,bh/ih);
    const px = parseFloat(cs.objectPosition)/100 || .5;
    const x = img.offsetLeft + (bw - iw*s)*px + SHOULDER*iw*s;
    const t = x - box.getBoundingClientRect().left;
    if(t > w*0.45 && t < w) w = t;
  }
  h.style.fontSize = '100px';
  h.style.fontSize = (100 * w / h.getBoundingClientRect().width) + 'px';
}
document.querySelector('.hero img')?.addEventListener('load', fit);
addEventListener('resize', fit); document.fonts.ready.then(fit); fit();

observe(); load();
