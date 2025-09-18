
const $  = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));


function showImgWithHost(img, show){
  if(!img) return;
  const host = img.closest('.zoom-host') || img;
  if(show){
    img.removeAttribute('hidden');
    host.style.display = 'inline-block';
    
    img.classList.add('in');
  } else {
    img.setAttribute('hidden','');
    host.style.display = 'none';
  }
}





(function () {
  const y = document.getElementById("yil");
  if (y) y.textContent = new Date().getFullYear();
})();


window.openModal = function (src) {
  const m = document.getElementById("modal");
  const img = document.getElementById("modalImg");
  if (!m || !img) return;
  img.src = src;
  m.classList.add("open");
  m.setAttribute("aria-hidden", "false");
};
window.closeModal = function () {
  const m = document.getElementById("modal");
  if (!m) return;
  m.classList.remove("open");
  m.setAttribute("aria-hidden", "true");
};


window.fakeSubmit = function (e) {
  e.preventDefault();
  const data = new FormData(e.target);
  const obj = Object.fromEntries(data.entries());
  alert("Talebiniz alındı!\n" + JSON.stringify(obj, null, 2));
};


(function () {
  const hd = $(".hd");
  if (!hd) return;
  const toggle = () => {
    hd.style.boxShadow = (window.scrollY > 8) ? "0 8px 20px rgba(2,6,23,.06)" : "none";
  };
  toggle();
  window.addEventListener("scroll", toggle, { passive: true });
})();


(function () {
  const targets = $$(".reveal");
  if (targets.length === 0) return;

  if (!("IntersectionObserver" in window)) {
    targets.forEach(el => el.classList.add("revealed"));
    return;
  }

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add("revealed");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.15 });

  targets.forEach(el => io.observe(el));
})();


(function () {
  $$(".js-stage").forEach(sec => {
    const h = sec.getAttribute("data-height") || "160vh";
    sec.style.minHeight = h;
  });
})();


(function(){
  const imgs = $$(".stage.stage--flow .product-shot");
  if (imgs.length === 0) return;

  if (!("IntersectionObserver" in window)) {
    imgs.forEach(img => img.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: "0px 0px -10% 0px", threshold: 0.15 });
  imgs.forEach(img=>io.observe(img));
})();


(function () {
  const pins = document.querySelectorAll('.stage:not(.stage--flow) .pin');
  if (pins.length === 0) return;

  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));
  const smooth = t => t * t * (3 - 2 * t); 

  let raf;
  function update(){
    const vh = window.innerHeight || 1;

    pins.forEach(pin=>{
      const stage = pin.closest('.stage');
      const r = stage.getBoundingClientRect();
      const total = (r.height - vh) || 1;
      const p = clamp((0 - r.top) / total, 0, 1); 

      
      const img = pin.querySelector('.product-shot:not([hidden])') || pin.querySelector('.product-shot');
      if (!img) return;

      
      const o = p <= 0.10 ? 0
             : p >= 0.55 ? 1
             : smooth((p - 0.10) / (0.55 - 0.10));

      const s = 0.94 + 0.12 * o; 

      img.style.opacity = o.toFixed(3);
      img.style.transform = `scale(${s})`;
    });

    raf = requestAnimationFrame(update);
  }
  raf = requestAnimationFrame(update);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) cancelAnimationFrame(raf);
    else raf = requestAnimationFrame(update);
  }, { passive: true });
})();


(function () {
  
  const imgs = document.querySelectorAll('.home-gallery .hg__item img, .gallery-grid img');
  if (imgs.length === 0) return;

  const LENS = 140, ZOOM = 1.8;

  imgs.forEach(img => {
    const host = document.createElement('span');
    host.className = 'zoom-host';
    img.parentNode.insertBefore(host, img);
    host.appendChild(img);

    const lens = document.createElement('div');
    lens.className = 'lens';
    host.appendChild(lens);

    function update(clientX, clientY) {
      const rect = img.getBoundingClientRect();
      const hostRect = host.getBoundingClientRect();
      const x = clientX - rect.left, y = clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) {
        lens.style.display = 'none'; return;
      }
      lens.style.left = (rect.left - hostRect.left + x - LENS/2) + 'px';
      lens.style.top  = (rect.top  - hostRect.top  + y - LENS/2) + 'px';
      lens.style.display = 'block';
      const src = img.currentSrc || img.src;
      lens.style.backgroundImage = `url("${src}")`;
      lens.style.backgroundSize  = `${rect.width * ZOOM}px ${rect.height * ZOOM}px`;
      lens.style.backgroundPosition = `${-(x * ZOOM - LENS/2)}px ${-(y * ZOOM - LENS/2)}px`;
    }

    host.addEventListener('mousemove',  e => update(e.clientX, e.clientY));
    host.addEventListener('mouseenter', e => update(e.clientX, e.clientY));
    host.addEventListener('mouseleave', () => { lens.style.display = 'none'; });

    host.addEventListener('touchstart', ev => {
      const t = ev.touches[0]; if (!t) return; update(t.clientX, t.clientY);
    }, { passive:true });
    host.addEventListener('touchmove', ev => {
      const t = ev.touches[0]; if (!t) return; update(t.clientX, t.clientY); ev.preventDefault();
    }, { passive:false });
    host.addEventListener('touchend', () => { lens.style.display = 'none'; }, { passive:true });
  });
})();



(function(){
  const shots = document.querySelectorAll('.stage .shot .product-shot.front');
  if(shots.length === 0) return;

  if(!("IntersectionObserver" in window)){
    shots.forEach(el => el.classList.add("in"));
    return;
  }

  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  }, {threshold: 0.2});

  shots.forEach(el => io.observe(el));
})();


(function(){
  const vp = document.getElementById('prodStrip');
  if(!vp) return;

  const prev = document.querySelector('.products-strip .strip-btn.prev');
  const next = document.querySelector('.products-strip .strip-btn.next');

  const step = () => Math.max(240, Math.round(vp.clientWidth * 0.9));

  function scrollByDir(dx){
    vp.scrollBy({ left: dx, behavior:'smooth' });
    setTimeout(updateBtns, 220);
  }
  function updateBtns(){
    const max = vp.scrollWidth - vp.clientWidth - 1;
    prev.disabled = vp.scrollLeft <= 0;
    next.disabled = vp.scrollLeft >= max;
  }

  prev.addEventListener('click', ()=> scrollByDir(-step()));
  next.addEventListener('click', ()=> scrollByDir(+step()));

  
  vp.addEventListener('wheel', (e)=>{
    if(Math.abs(e.deltaX) < Math.abs(e.deltaY)) {
      vp.scrollLeft += e.deltaY;
      e.preventDefault();
    }
  }, {passive:false});

  
  let dragging = false, startX = 0, startLeft = 0;
  const onMove = (clientX) => { if(dragging){ vp.scrollLeft = startLeft - (clientX - startX); } };

  vp.addEventListener('mousedown', (e)=>{ dragging=true; startX=e.clientX; startLeft=vp.scrollLeft; vp.classList.add('drag'); });
  window.addEventListener('mousemove', (e)=> onMove(e.clientX));
  window.addEventListener('mouseup',   ()=>{ dragging=false; vp.classList.remove('drag'); });

  vp.addEventListener('touchstart', (e)=>{ const t=e.touches[0]; dragging=true; startX=t.clientX; startLeft=vp.scrollLeft; }, {passive:true});
  vp.addEventListener('touchmove',  (e)=>{ const t=e.touches[0]; onMove(t.clientX); }, {passive:true});
  vp.addEventListener('touchend',   ()=>{ dragging=false; });

  
  vp.addEventListener('keydown', (e)=>{
    if(e.key === 'ArrowLeft'){ e.preventDefault(); scrollByDir(-step()); }
    else if(e.key === 'ArrowRight'){ e.preventDefault(); scrollByDir(+step()); }
  });

  updateBtns();
  vp.addEventListener('scroll', ()=> requestAnimationFrame(updateBtns), {passive:true});
})();


(function(){
  const stats = document.querySelectorAll('.stats-bar .figure');
  if(stats.length === 0) return;

  const ease = t => 1 - Math.pow(1 - t, 3); 

  function animate(el, to, dur=1200){
    const start = performance.now();
    const from = 0;
    function step(now){
      const p = Math.min(1, (now - start) / dur);
      const val = Math.round(from + (to - from) * ease(p));
      el.textContent = val.toLocaleString('tr-TR');
      if(p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  function run(){
    stats.forEach(el=>{
      const target = Number(el.dataset.count || el.textContent || 0);
      if(!el.dataset.done){
        el.dataset.done = "1";
        animate(el, target);
      }
    });
  }

  if('IntersectionObserver' in window){
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(e=>{ if(e.isIntersecting){ run(); io.disconnect(); } });
    }, {threshold: .25});
    const bar = document.querySelector('.stats-bar');
    if (bar) io.observe(bar); else run();
  } else {
    run();
  }

  window.updateStats = (vals={})=>{
    const arr = Array.from(stats);
    const map = ['happy','order','type','help'];
    arr.forEach((el,i)=>{
      const key = map[i];
      if(key in vals){
        el.dataset.count = String(vals[key]);
        el.dataset.done = "";
      }
    });
    run();
  };
})();


(function(){
  const root = document.querySelector('.testimonials');
  if(!root) return;

  const items = Array.from(root.querySelectorAll('.testi__item'));
  const dot   = root.querySelector('.testi__dot');
  const prev  = root.querySelector('.testi__btn[data-act="prev"]');
  const next  = root.querySelector('.testi__btn[data-act="next"]');

  let i = 0;
  const len = items.length;

  function render(){
    items.forEach((el, idx)=> el.classList.toggle('is-active', idx === i));
    if(dot) dot.style.setProperty('--index', i);
  }

  function go(dir){ i = (i + dir + len) % len; render(); }

  prev && prev.addEventListener('click', ()=>go(-1));
  next && next.addEventListener('click', ()=>go(1));

  root.addEventListener('keydown', (e)=>{ if(e.key === 'ArrowLeft') go(-1); if(e.key === 'ArrowRight') go(1); });
  root.tabIndex = 0;

  
  let sx = 0, dx = 0;
  root.addEventListener('touchstart', (e)=>{ sx = e.touches[0].clientX; }, {passive:true});
  root.addEventListener('touchmove',  (e)=>{ dx = e.touches[0].clientX - sx; }, {passive:true});
  root.addEventListener('touchend',   ()=>{ if(Math.abs(dx) > 40){ go(dx < 0 ? 1 : -1); } sx = dx = 0; });

  render();
})();


(function(){
  const wrap = document.querySelector('.reasons');
  if(!wrap) return;

  const viewport = wrap.querySelector('.reasons__viewport');
  const prev = wrap.querySelector('.reasons__btn[data-act="prev"]');
  const next = wrap.querySelector('.reasons__btn[data-act="next"]');
  const dot  = wrap.querySelector('.reasons__dot');

  function cardWidth(){
    const first = viewport.querySelector('.reason');
    return first ? first.getBoundingClientRect().width + 24  : viewport.clientWidth;
  }

  function updateDot(){
    const max = viewport.scrollWidth - viewport.clientWidth;
    const ratio = max > 0 ? (viewport.scrollLeft / max) : 0;
    const track = wrap.querySelector('.reasons__progress').getBoundingClientRect().width - 8;
    dot.style.transform = `translateX(${ratio * track}px)`;
  }

  function go(dir){
    const step = cardWidth();
    viewport.scrollBy({ left: dir * step, behavior: 'smooth' });
  }

  prev && prev.addEventListener('click', ()=>go(-1));
  next && next.addEventListener('click', ()=>go(1));
  viewport.addEventListener('scroll', updateDot, { passive:true });
  window.addEventListener('resize', updateDot);

  updateDot();
})();


(function(){
  const sec = document.querySelector('.home-gallery');
  if(!sec) return;

  const vp = sec.querySelector('.hg__viewport');
  const prev = sec.querySelector('.hg__btn[data-act="prev"]');
  const next = sec.querySelector('.hg__btn[data-act="next"]');

  function cardWidth(){
    const first = vp.querySelector('.hg__item');
    return first ? first.getBoundingClientRect().width + 16  : 300;
  }
  function go(dir){ vp.scrollBy({ left: dir * cardWidth(), behavior: 'smooth' }); }

  prev && prev.addEventListener('click', ()=>go(-1));
  next && next.addEventListener('click', ()=>go(1));
})();


(function(){
  const grid = document.querySelector('.gallery-grid');
  const modal = document.getElementById('galleryModal');
  const modalImg = document.getElementById('gmodalImg');
  const imgs = grid ? Array.from(grid.querySelectorAll('img')) : [];
  if (!grid || !modal || !modalImg) return;

  let current = 0;

  function openGallery(i){
    current = i;
    modalImg.src = imgs[i].src;
    modal.setAttribute('aria-hidden', 'false');
  }
  window.closeGalleryModal = function(){ modal.setAttribute('aria-hidden', 'true'); }
  window.prevGallery = function(){ current = (current - 1 + imgs.length) % imgs.length; modalImg.src = imgs[current].src; }
  window.nextGallery = function(){ current = (current + 1) % imgs.length; modalImg.src = imgs[current].src; }

  imgs.forEach((img, i)=>{ img.style.cursor = "pointer"; img.addEventListener('click', ()=>openGallery(i)); });

  window.addEventListener('keydown', (e)=>{
    if(modal.getAttribute('aria-hidden') === 'true') return;
    if(e.key === 'Escape') closeGalleryModal();
    if(e.key === 'ArrowLeft') prevGallery();
    if(e.key === 'ArrowRight') nextGallery();
  });
})();


(function(){
  const sec = document.getElementById('hgModal') ? document.querySelector('.home-gallery') : null;
  const modal = document.getElementById('hgModal');
  if(!sec || !modal) return;

  const items = Array.from(sec.querySelectorAll('.hg__item img'));
  const wrappers = Array.from(sec.querySelectorAll('.hg__item'));
  const modalImg = document.getElementById('hgModalImg');
  const btnClose = modal.querySelector('.hgmodal__close');
  const btnPrev  = modal.querySelector('.hgmodal__prev');
  const btnNext  = modal.querySelector('.hgmodal__next');

  let i = 0;

  function open(idx){
    i = idx;
    modalImg.src = items[i].src;
    modal.setAttribute('aria-hidden','false');
    document.body.style.overflow = 'hidden';
  }
  function close(){
    modal.setAttribute('aria-hidden','true');
    document.body.style.overflow = '';
  }
  function show(delta){
    i = (i + delta + items.length) % items.length;
    modalImg.src = items[i].src;
  }

  wrappers.forEach((wrap)=>{
    wrap.addEventListener('click', (e)=>{
      e.preventDefault();
      const idx = parseInt(wrap.getAttribute('data-hg'), 10) || 0;
      open(idx);
    });
  });

  btnClose.addEventListener('click', close);
  btnPrev .addEventListener('click', ()=>show(-1));
  btnNext .addEventListener('click', ()=>show(1));
  modal.addEventListener('click', (e)=>{ if(e.target === modal) close(); });

  window.addEventListener('keydown', (e)=>{
    if(modal.getAttribute('aria-hidden') === 'true') return;
    if(e.key === 'Escape') close();
    if(e.key === 'ArrowLeft') show(-1);
    if(e.key === 'ArrowRight') show(1);
  });
})();



(() => {
  const hero = document.getElementById('homeHero');
  if (!hero) return;

  const track   = hero.querySelector('.hs-track');
  const slides  = Array.from(track.children);
  const prev    = hero.querySelector('.hs-prev');
  const next    = hero.querySelector('.hs-next');

  let i = Math.max(0, slides.findIndex(s => s.classList.contains('is-active')));
  if (i < 0) i = 0;

  function go(n){
    const nextIndex = (n + slides.length) % slides.length;

    slides[i].classList.remove('is-active');
    i = nextIndex;
    slides[i].classList.add('is-active');

    
    track.style.transform = `translateX(-${i * 100}%)`;
  }

  prev?.addEventListener('click', () => {
    go(i - 1);
    resetTimer();
  });

  next?.addEventListener('click', () => {
    go(i + 1);
    resetTimer();
  });

  
  requestAnimationFrame(() => go(i));

  
  window.addEventListener('resize', () => {
    track.style.transition = 'none';
    go(i);
    setTimeout(() => { track.style.transition = ''; }, 50);
  });

  
  let autoTimer = setInterval(() => go(i + 1), 8000);
  function resetTimer(){
    clearInterval(autoTimer);
    autoTimer = setInterval(() => go(i + 1), 8000);
  }
})();



document.addEventListener('DOMContentLoaded', function () {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.35 });

  document.querySelectorAll('.stage .shot .product-shot.front').forEach(img => io.observe(img));
});


document.addEventListener('DOMContentLoaded', () => {
  if (!('IntersectionObserver' in window)) {
    document.querySelectorAll('.stage .shot .product-shot.front')
      .forEach(el => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add('in');
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.35 });

  document.querySelectorAll('.stage .shot .product-shot.front')
    .forEach(img => io.observe(img));
});


document.addEventListener('click', function (ev) {
  const btn = ev.target.closest('.flip-btn');
  if (!btn) return;

  const shot = btn.closest('.shot');
  const next = (shot.getAttribute('data-side') === 'front') ? 'back' : 'front';
  shot.setAttribute('data-side', next);

  btn.setAttribute('aria-pressed', String(next === 'back'));
  btn.setAttribute('aria-label', next === 'back' ? 'Ön yüzü göster' : 'Arka yüzü göster');

  
  const img = shot.querySelector(`.product-shot.${next}`);
  if (img && !img.classList.contains('in')) requestAnimationFrame(()=> img.classList.add('in'));
});



document.querySelectorAll('.shot').forEach(shot => {
  
  shot.setAttribute('tabindex', '0');
  shot.setAttribute('role', 'link');

  function go() {
    const href = shot.dataset.href || shot.querySelector('.shot-link')?.getAttribute('href');
    if (href) window.location.href = href;
  }

  shot.addEventListener('click', (e) => {
    if (e.target.closest('.flip-btn')) return; 
    go();
  });

  shot.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      go();
    }
  });
});



document.addEventListener("click", e => {
  const btn = e.target.closest(".desc-btn");
  if(!btn) return;

  const box = btn.closest(".descbox");
  const viewport = box.querySelector(".desc-viewport");

  if(box.classList.contains("is-open")){
    
    viewport.style.maxHeight = "120px";
    box.classList.remove("is-open");
    btn.setAttribute("aria-expanded","false");
  } else {
    
    viewport.style.maxHeight = viewport.scrollHeight + "px";
    box.classList.add("is-open");
    btn.setAttribute("aria-expanded","true");
  }
});

