(() => {
  'use strict';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const storage = {get(key){try{return sessionStorage.getItem(key)}catch{return null}},set(key,value){try{sessionStorage.setItem(key,value);return true}catch{return false}},remove(key){try{sessionStorage.removeItem(key)}catch{}}};
  const make = (tag, className, parent = document.body) => { const node = document.createElement(tag); node.className = className; parent.append(node); return node; };
  const transition = make('div', 'motion-transition');
  transition.setAttribute('aria-hidden', 'true');
  const biteSupported=Boolean(CSS.supports?.('clip-path','polygon(0 0,100% 0,0 100%)'));
  if (biteSupported) {
    const points=Array.from({length:72},(_,i)=>{const angle=i*5*Math.PI/180;let distance=Infinity;for(const bite of [30,150,270]){const diff=Math.abs(((i*5-bite+540)%360)-180);distance=Math.min(distance,diff)}const dent=Math.max(0,1-distance/12)*.075;const radius=1-dent+.003*Math.sin(i*2.1);return `${(50+50*radius*Math.cos(angle)).toFixed(2)}% ${(50+50*radius*Math.sin(angle)).toFixed(2)}%`});
    transition.style.setProperty('--bite-shape',`polygon(${points.join(',')})`);transition.classList.add('is-bite');
  } else transition.classList.add('motion-transition--circle');
  if(storage.get('dore-bite-circle-fallback'))transition.classList.add('motion-transition--circle');
  const monitorBitePerformance=()=>{if(!biteSupported||transition.classList.contains('motion-transition--circle'))return;let start=0,frames=0;const sample=now=>{if(!start)start=now;frames++;const elapsed=now-start;if(elapsed>=160){if(frames/(elapsed/1000)<50){transition.classList.remove('is-bite');transition.classList.add('motion-transition--circle');storage.set('dore-bite-circle-fallback','1')}return}requestAnimationFrame(sample)};requestAnimationFrame(sample)};
  const point = (x, y) => { transition.style.setProperty('--bite-x', `${x}px`); transition.style.setProperty('--bite-y', `${y}px`); };
  const openTransition = () => { monitorBitePerformance();transition.classList.add('is-open'); requestAnimationFrame(() => transition.classList.add('is-reveal')); setTimeout(() => transition.remove(), 520); };
  const loaderFlag = 'dore-motion-loaded';
  const pending = storage.get('dore-motion-transition');
  if (pending) { storage.remove('dore-motion-transition'); if (!reduced) openTransition(); }
  window.addEventListener('pageshow', event => {
    const navigation = performance.getEntriesByType?.('navigation')?.[0];
    if (!reduced && (event.persisted || navigation?.type === 'back_forward') && !pending) {
      const layer = make('div', 'motion-transition'); layer.setAttribute('aria-hidden','true'); layer.classList.add('is-open'); requestAnimationFrame(() => layer.classList.add('is-reveal')); setTimeout(() => layer.remove(), 520);
    }
  }, {once:true});

  if (!reduced && !storage.get(loaderFlag) && !pending) {
    const loader = make('div', 'motion-loader'); loader.setAttribute('role','status'); loader.setAttribute('aria-live','polite');
    const logo = document.createElement('img'); window.doreSetImage(logo, 'assets/logo.webp', true); logo.alt = 'Doré Lab'; loader.append(logo);
    const label = document.createElement('strong'); label.textContent = 'Cargando expediente 001…'; loader.append(label);
    const count = document.createElement('output'); count.textContent = '0%'; loader.append(count);
    storage.set(loaderFlag, '1');
    const start = performance.now(); let done = false;
    const finish = () => { if (done) return; done = true; count.textContent = '100%'; point(innerWidth/2, innerHeight/2); transition.classList.add('is-close');monitorBitePerformance();setTimeout(() => { loader.remove(); transition.classList.remove('is-close'); transition.classList.add('is-reveal'); setTimeout(() => transition.remove(), 520); }, 480); };
    const tick = (now) => { if (done) return; count.textContent = `${Math.min(99, Math.floor((now-start)/16))}%`; if (now-start >= 1600) finish(); else requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    if (document.readyState === 'complete') setTimeout(finish, 120); else window.addEventListener('load', finish, {once:true});
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link || reduced || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank' || link.hasAttribute('download')) return;
    let target; try { target = new URL(link.href, location.href); } catch { return; }
    if (target.origin !== location.origin || target.pathname === location.pathname || target.protocol !== location.protocol) return;
    if (link.closest('[data-no-transition]')) return;
    event.preventDefault(); const rect = link.getBoundingClientRect(); point(event.clientX || rect.left+rect.width/2, event.clientY || rect.top+rect.height/2);
    transition.classList.add('is-close');monitorBitePerformance();
    if (!storage.set('dore-motion-transition', '1')) { location.href = target.href; return; }
    setTimeout(() => { location.href = target.href; }, 460);
  });

  if (!reduced && document.body.classList.contains('page-cookies')) document.documentElement.classList.add('cookies-snap');
  if (!reduced) {
    const revealTargets = document.querySelectorAll('.section-heading,.lab-door,.product-card,.boxes-copy,.lab-strip,.story,.delivery,.roulette-section,.cakes-section,.custom-cake-lab');
    const hasGsap = Boolean(window.gsap && window.ScrollTrigger);
    if (hasGsap) window.gsap.registerPlugin(window.ScrollTrigger);
    const observer = !hasGsap && 'IntersectionObserver' in window ? new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), {threshold:.12}) : null;
    revealTargets.forEach((el, i) => {
      el.classList.add('motion-reveal');
      if (el.matches('.lab-door,.product-card')) { el.classList.add('motion-card'); el.style.transitionDelay = `${Math.min(i%6,5)*55}ms`; }
      if (hasGsap) {
        window.gsap.set(el, {autoAlpha:0,y:24});
        window.gsap.to(el, {autoAlpha:1,y:0,duration:.6,ease:'power2.out',delay:el.matches('.lab-door,.product-card') ? Math.min(i%6,5)*.055 : 0,scrollTrigger:{trigger:el,start:'top 88%',once:true},onComplete:()=>el.classList.add('is-visible')});
      } else if (observer) observer.observe(el); else el.classList.add('is-visible');
    });
  }
  document.querySelectorAll('.button,.cart-button,.add-button,.cookie-category-nav button').forEach(el => el.classList.add('motion-press'));
  if(!reduced){
  const cubicFlight=(imageUrl,fromRect,targetRect,onArrive)=>{
    if(!imageUrl||!window.doreSetImage||!fromRect||!targetRect)return;
    const image=make('img','motion-flight-image');image.alt='';image.setAttribute('aria-hidden','true');window.doreSetImage(image,imageUrl);
    const sx=fromRect.left+fromRect.width/2,sy=fromRect.top+fromRect.height/2,dx=targetRect.left+targetRect.width/2-sx,dy=targetRect.top+targetRect.height/2-sy;
    image.style.left=`${sx-21}px`;image.style.top=`${sy-21}px`;
    const arc=Math.max(45,Math.min(130,Math.abs(dx)*.13+Math.abs(dy)*.08));
    const frames=Array.from({length:13},(_,i)=>{const t=i/12,u=1-t,x=3*u*u*t*dx*.18+3*u*t*t*dx*.82+t*t*t*dx,y=3*u*u*t*(-arc)+3*u*t*t*(dy-arc)+t*t*t*dy;return{transform:`translate3d(${x}px,${y}px,0) scale(${1-.58*t})`,opacity:1-.78*t}});
    const animation=image.animate?.(frames,{duration:620,easing:'linear',fill:'forwards'});if(animation)animation.onfinish=()=>{image.remove();onArrive?.()};else image.remove();
  };
  document.addEventListener('click',event=>{
    const add=event.target.closest('[data-add],[data-add-bar]');if(!add)return;
    const source=add.closest('[data-view]')?.querySelector('.product-image img')||add.closest('[data-product-modal]')?.querySelector('[data-detail-main]')||add.closest('.product-card')?.querySelector('img');
    const cartButton=document.querySelector('.cart-button'),counter=cartButton?.querySelector('[data-cart-count]'),from=source?.getBoundingClientRect()||add.getBoundingClientRect(),to=cartButton?.getBoundingClientRect();
    if(source&&to)cubicFlight(source.currentSrc||source.src,from,to,()=>{if(counter)counter.animate?.([{transform:'scale(1)'},{transform:'scale(1.28)'},{transform:'scale(1)'}],{duration:300,easing:'ease-out'})});
    if(add.matches('.add-button')||add.closest('.product-card')){const note=make('span','motion-added-note');note.setAttribute('role','status');note.textContent='Fórmula agregada ✓';Object.assign(note.style,{position:'fixed',zIndex:'121',left:`${Math.max(12,Math.min(innerWidth-190,from.left))}px`,top:`${Math.max(12,from.top-42)}px`,padding:'8px 12px',borderRadius:'99px',background:'#073b78',color:'#fff',fontSize:'13px',fontWeight:'700',animation:'motion-added .9s ease forwards'});setTimeout(()=>note.remove(),950)}
  },true);
  document.addEventListener('click',event=>{
    const plus=event.target.closest('[data-flavor][data-delta="1"]');if(!plus)return;
    const flavorRow=plus.closest('.flavor-row'),source=flavorRow?.querySelector('img'),box=document.querySelector('[data-box-visual]');if(!source||!box)return;
    const from=source.getBoundingClientRect(),to=box.getBoundingClientRect();cubicFlight(source.currentSrc||source.src,from,to,()=>box.animate?.([{transform:'scale(1)'},{transform:'scale(1.035)'},{transform:'scale(1)'}],{duration:300,easing:'ease-out'}));
  });
  }
  const shippingTotal=document.querySelector('[data-cart-subtotal]'),cartFooter=document.querySelector('[data-cart-footer]');
  if(shippingTotal&&cartFooter){
    const panel=make('div','motion-shipping-progress'),label=make('span','',panel),track=make('div','motion-shipping-track',panel),fill=make('span','motion-shipping-fill',track);panel.setAttribute('aria-live','polite');panel.setAttribute('aria-atomic','true');fill.setAttribute('aria-hidden','true');
    const subtotalRow=shippingTotal.closest('.cart-total');subtotalRow?.after(panel);let previous=0;
    const refresh=()=>{const amount=Number((shippingTotal.textContent.match(/[\d.,]+/g)||[]).join('').replace(/\./g,'').replace(',','.'))||0,ratio=Math.max(0,Math.min(1,amount/30000)),unlocked=amount>=30000;fill.style.setProperty('--shipping-progress',ratio);panel.classList.toggle('is-unlocked',unlocked);label.textContent=unlocked?'Envío gratis desbloqueado':`Te faltan $${new Intl.NumberFormat('es-AR').format(Math.max(0,30000-amount))} para el envío gratis`;
      if(unlocked&&previous<30000&&!storage.get('dore-free-shipping-celebrated')){storage.set('dore-free-shipping-celebrated','1');if(!reduced){panel.classList.add('is-celebrating');const burst=make('span','motion-shipping-crumbs',track);for(let i=0;i<9;i++){const crumb=make('i','motion-shipping-crumb',burst);crumb.style.setProperty('--crumb-x',`${8+i*10}%`);crumb.style.setProperty('--crumb-dx',`${(i-4)*9}px`)}const cartButton=document.querySelector('.cart-button'),buttonRect=cartButton?.getBoundingClientRect();if(buttonRect){for(let i=0;i<10;i++){const crumb=make('i','motion-shipping-flight-crumb');crumb.style.left=`${buttonRect.left+buttonRect.width/2}px`;crumb.style.top=`${buttonRect.top+buttonRect.height/2}px`;crumb.style.setProperty('--crumb-dx',`${Math.cos(i*Math.PI/5)*42}px`);crumb.style.setProperty('--crumb-dy',`${Math.sin(i*Math.PI/5)*32}px`);setTimeout(()=>crumb.remove(),900)}cartButton.animate?.([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:360})}setTimeout(()=>{panel.classList.remove('is-celebrating');burst.remove()},950)}const toast=make('div','motion-free-shipping-toast');toast.setAttribute('role','status');toast.textContent='Envío gratis desbloqueado';setTimeout(()=>toast.remove(),2500)}previous=amount;
    };
    new MutationObserver(refresh).observe(shippingTotal,{childList:true,characterData:true,subtree:true});refresh();
  }
  if (!reduced && !document.getElementById('motion-added-keyframes')) { const style=make('style',''); style.id='motion-added-keyframes'; style.textContent='@keyframes motion-added{0%{opacity:0;transform:translateY(6px)}15%{opacity:1;transform:translateY(0)}75%{opacity:1}100%{opacity:0;transform:translateY(-4px)}}'; }
  const promoResult=document.querySelector('[data-promo-result]');
  if(!reduced&&promoResult){let previous='';new MutationObserver(()=>{const content=promoResult.textContent.trim();if(!content||content===previous)return;previous=content;promoResult.classList.remove('is-revealing');void promoResult.offsetWidth;promoResult.classList.add('is-revealing');for(let i=0;i<8;i++){const crumb=document.createElement('i');crumb.className='motion-crumb';crumb.setAttribute('aria-hidden','true');crumb.textContent='✦';crumb.style.setProperty('--crumb-x',`${Math.cos(i*Math.PI/4)*64}px`);crumb.style.setProperty('--crumb-y',`${Math.sin(i*Math.PI/4)*48}px`);promoResult.append(crumb);setTimeout(()=>crumb.remove(),850)}setTimeout(()=>promoResult.classList.remove('is-revealing'),520)}).observe(promoResult,{childList:true,subtree:true,characterData:true});}
  if(!reduced)document.querySelectorAll('[data-preview-cake]').forEach(preview=>new MutationObserver(()=>preview.animate?.([{scale:'1.025'},{scale:'1'}],{duration:260,easing:'ease-out'})).observe(preview,{attributes:true,attributeFilter:['style']}));
  document.querySelectorAll('[data-cart-drawer] .drawer-head').forEach(handle => {
    let startY=0, deltaY=0, dragging=false; const drawer=handle.closest('[data-cart-drawer]');
    handle.addEventListener('pointerdown',event=>{if(event.target.closest('button')||event.pointerType==='mouse')return;startY=event.clientY;deltaY=0;dragging=true;drawer.style.transition='none';handle.setPointerCapture(event.pointerId)});
    handle.addEventListener('pointermove',event=>{if(!dragging)return;deltaY=Math.max(0,event.clientY-startY);drawer.style.transform=`translateY(${deltaY}px)`});
    const end=()=>{if(!dragging)return;dragging=false;drawer.style.transition='';drawer.style.removeProperty('transform');if(deltaY>90)handle.querySelector('[data-close-cart]')?.click()};
    handle.addEventListener('pointerup',end);handle.addEventListener('pointercancel',end);
  });
  document.querySelectorAll('[data-box-modal]').forEach(dialog=>{
    const counter=dialog.querySelector('[data-box-count]');if(!counter)return;
    const update=()=>{const values=counter.textContent.match(/(\d+)\s*\/\s*(\d+)/);dialog.classList.toggle('box-complete',Boolean(values&&Number(values[1])===Number(values[2])&&Number(values[2])>0));};
    new MutationObserver(update).observe(counter,{childList:true,characterData:true,subtree:true});update();
  });
  const header = document.querySelector('.site-header');
  if (header) { const update = () => header.classList.toggle('is-scrolled', scrollY > 24); update(); addEventListener('scroll', update, {passive:true}); }

  const hero = document.querySelector('.lab-hero');
  if (hero) {
    if(!reduced){const crumbs=Array.from({length:8},(_,i)=>{const crumb=make('span','motion-fall',hero);crumb.setAttribute('aria-hidden','true');crumb.style.left=`${8+(i*37)%86}%`;crumb.style.top=`${12+(i*29)%72}%`;crumb.style.setProperty('--crumb-drift',`${i%2?10:-10}px`);crumb.style.animationDelay=`${i*-0.7}s`;return crumb});
    const parallaxCrumbs=()=>{const rect=hero.getBoundingClientRect(),offset=Math.max(0,Math.min(24,-rect.top*.035));crumbs.forEach(crumb=>crumb.style.setProperty('--crumb-scroll',`${offset}px`))};addEventListener('scroll',parallaxCrumbs,{passive:true});parallaxCrumbs();}
    const visual = hero.querySelector('.hero-photo');
    if (visual&&!reduced) { visual.style.overflow = 'visible'; visual.querySelectorAll(':scope > img:not(.hero-avatar)').forEach(img => { img.style.transform = 'scale(.96)'; img.style.transition = 'transform .9s ease'; requestAnimationFrame(() => { img.style.transform = 'scale(1)'; }); }); }
    if (!reduced&&innerWidth > 720 && !matchMedia('(pointer: coarse)').matches) hero.addEventListener('pointermove', e => { const rect=hero.getBoundingClientRect(); const dx=((e.clientX-rect.left)/rect.width-.5)*24; const dy=((e.clientY-rect.top)/rect.height-.5)*24; hero.querySelectorAll('.hero-photo > img,.hero-orbit').forEach((el,i)=>{el.style.transform=`translate3d(${dx*(i?-.35:.5)}px,${dy*(i?-.35:.5)}px,0)`;}); });
    const proof=hero.querySelector('.hero-proof'); if(!reduced&&proof) proof.querySelectorAll('span').forEach((el,i)=>{el.style.animation=`motion-stamp .45s ${i*100}ms both`;});
  }
  if (!reduced&&!document.getElementById('motion-stamp-keyframes')) { const style=make('style',''); style.id='motion-stamp-keyframes'; style.textContent='@keyframes motion-stamp{0%{opacity:0;transform:scale(.8)}75%{transform:scale(1.08)}100%{opacity:1;transform:scale(1)}}'; }

  // Editable tasting palette: each tone keeps the blue wordmark above WCAG AA contrast.
  const cookiePalette = ['#f8dfca','#f1d9c4','#e5ead7','#dce9ed','#e9e0f4','#f4e4ae','#f0d3dc','#dbe7cb','#f5ddc7','#d6e6e1','#ecd9cc','#f6e7c4'];
  const luminance = hex => { const rgb=hex.match(/[\da-f]{2}/gi).slice(0,3).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4); return .2126*rgb[0]+.7152*rgb[1]+.0722*rgb[2]; };
  const blueLuminance=luminance('#073b78');
  const contrast=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
  const cards = [...document.querySelectorAll('.page-cookies .product-grid .product-card')];
  cards.forEach((card,i)=>{const color=cookiePalette[i%cookiePalette.length],ink=contrast(luminance(color),blueLuminance)>=4.5?'#073b78':'#fff';card.style.setProperty('--formula-color',color);card.style.setProperty('--formula-ink',ink);});
  if (cards.length >= 12) {
    const nav=make('nav','motion-cookie-dots'); nav.setAttribute('aria-label','Fórmulas');
    const setCurrent=id=>{nav.querySelectorAll('a').forEach(a=>a.removeAttribute('aria-current'));nav.querySelector(`[href="#${id}"]`)?.setAttribute('aria-current','true');};
    const dotObserver='IntersectionObserver' in window?new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting)setCurrent(entry.target.id)}),{threshold:.6}):null;
    cards.forEach((card,i)=>{const id=`formula-${i+1}`;card.id=id;const a=document.createElement('a');a.href=`#${id}`;a.setAttribute('aria-label',`Fórmula ${i+1}`);nav.append(a);dotObserver?.observe(card);});
    if(!dotObserver){const update=()=>{const active=cards.find(card=>{const rect=card.getBoundingClientRect();return rect.top<=innerHeight*.55&&rect.bottom>=innerHeight*.45});if(active)setCurrent(active.id)};addEventListener('scroll',update,{passive:true});update();}
  }
})();
