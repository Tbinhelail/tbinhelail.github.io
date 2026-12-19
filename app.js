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
  });
  document.querySelectorAll('#grid-tiktok .card').forEach(c=>{
    const v = ITEMS[c.dataset.i];
    if(!v.poster && parse(v.url).type==='tiktok') tiktokCover(c.querySelector('.media'), v.url);
  });
  wire();
  observe();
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

/* ---------- fit the big name to the full width ---------- */
function fit(){
  const h = document.getElementById('name'); const w = h.parentElement.clientWidth - 2;
  h.style.fontSize = '100px';
  h.style.fontSize = (100 * w / h.getBoundingClientRect().width) + 'px';
}
addEventListener('resize', fit); document.fonts.ready.then(fit); fit();

observe(); load();
