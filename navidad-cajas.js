(() => {
  const root = document.querySelector('[data-navidad-cajas]');
  const cookies = window.DoreLabCatalog?.cookies || [];
  const seasonal = window.DoreLabCatalog?.navidad || [];
  const budines = window.DoreBudines;
  if (!root || !budines) return;

  const money = value => new Intl.NumberFormat('es-AR', {style:'currency',currency:'ARS',maximumFractionDigits:0}).format(value);
  const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const cookieImages = {coco:'assets/navidad/cookie-coco.jpeg',nutella:'assets/navidad/cookie-nutella.jpeg',pistacho:'assets/navidad/cookie-pistacho.jpeg',redvelvet:'assets/navidad/cookie-red-velvet.jpeg','under-rainbow':'assets/navidad/cookie-granas.jpeg'};
  const seasonalCookieIds = new Set(Object.keys(cookieImages));
  const navidad = id => seasonal.find(product => product.id === id);
  const presetState = {
    grande:{cookies:{}},
    chica:{cookies:{}}
  };
  const budgets = {grande:6,chica:3};

  function cookiePicker(boxId) {
    const max = budgets[boxId];
    return `<details class="navidad-cookie-picker"><summary>Elegí tus ${max} cookies <b data-box-cookie-count="${boxId}">0 / ${max}</b></summary><div class="navidad-cookie-choice-list">${cookies.map(product => `<div class="navidad-cookie-choice"><img src="${cookieImages[product.id]||product.image}" alt="" loading="lazy"><span>${escapeHTML(product.name)}<small>${money(product.price)}</small></span><div><button type="button" data-box-cookie-change="${boxId}" data-cookie-id="${product.id}" data-delta="-1" aria-label="Quitar ${escapeHTML(product.name)}" disabled>−</button><b data-box-cookie-qty="${boxId}" data-cookie-id="${product.id}">0</b><button type="button" data-box-cookie-change="${boxId}" data-cookie-id="${product.id}" data-delta="1" aria-label="Agregar ${escapeHTML(product.name)}">+</button></div></div>`).join('')}</div></details>`;
  }

  function presetCard(boxId, title, hero, fixedCopy, budinSize, maxCookies, hasPan) {
    const size = budines.sizes.find(option => option.id === budinSize);
    const sizeTitle = boxId === 'grande' ? 'Budín grande · presentación mediana' : 'Budín chico';
    const sizeNote = size ? `${new Intl.NumberFormat('es-AR').format(size.weight)} g aprox.` : '';
    return `<article class="navidad-box-card" data-preset-card="${boxId}">
      <div class="navidad-box-art"><img src="${hero}" alt="Presentación navideña ${escapeHTML(title)}" loading="lazy"><span>PARA REGALAR</span><i aria-hidden="true"></i></div>
      <div class="navidad-box-card-body"><p class="eyebrow">PROPUESTA ${boxId==='grande'?'01':'02'}</p><h3>${escapeHTML(title)}</h3><p class="navidad-box-intro">Una caja Doré Lab lista para compartir esta Navidad.</p>
      <ul class="navidad-box-includes">${fixedCopy.map(line=>`<li>${line}</li>`).join('')}</ul>
      ${cookiePicker(boxId)}
      <label class="navidad-box-select">Sabor del budín · ${sizeTitle} <select data-preset-budin="${boxId}"><option value="">Elegí un sabor</option>${budines.flavors.map(flavor=>`<option value="${flavor.id}">${escapeHTML(flavor.name)}</option>`).join('')}</select><small>${sizeNote}</small></label>
      ${hasPan?`<label class="navidad-box-select">Elegí el pan dulce <select data-preset-pan="${boxId}"><option value="">Elegí un sabor</option>${seasonal.filter(product=>product.id.startsWith('navidad-pan-')).map(product=>`<option value="${product.id}">${escapeHTML(product.name)}</option>`).join('')}</select></label>`:''}
      <div class="navidad-box-price" data-preset-price="${boxId}" aria-live="polite"><span>Subtotal de productos</span><b data-gross>Elegí sabores</b><span data-discount-label>Descuento 5%</span><b data-discount>—</b><strong>Total de la caja</strong><strong data-total>—</strong></div>
      <p class="navidad-box-selected" data-preset-summary="${boxId}" aria-live="polite">Elegí ${maxCookies} cookies y el sabor del budín${hasPan?' y del pan dulce':''}.</p>
      <button class="button primary navidad-box-add" type="button" data-add-preset="${boxId}" disabled>Agregar Caja ${boxId==='grande'?'Grande':'Chica'} al carrito</button></div>
    </article>`;
  }

  function quantityInput(type, id, price, image, name, flavorId='', sizeId='') {
    const key = type === 'budin' ? `${flavorId}|${sizeId}` : id;
    const attributes = type === 'budin' ? `data-custom-budin-qty="${flavorId}" data-custom-budin-size="${sizeId}"` : `data-custom-product-qty="${id}"`;
    return `<div class="navidad-custom-row"><img src="${image}" alt="" loading="lazy"><span><b>${escapeHTML(name)}</b><small>${price===null?'Precio pendiente':`${money(price)}${type==='navidad'&&navidad(id)?.units?' · '+escapeHTML(navidad(id).units):''}`}</small></span><label class="navidad-qty-label">Cantidad<input type="number" min="0" max="12" step="1" value="0" ${attributes} aria-label="Cantidad de ${escapeHTML(name)}"></label></div>`;
  }

  function customBuilder() {
    const seasonalCookies = cookies.filter(product => seasonalCookieIds.has(product.id));
    const pan = seasonal.filter(product => product.id.startsWith('navidad-pan-'));
    const treats = seasonal.filter(product => product.id.startsWith('navidad-galletitas-'));
    const budinRows = budines.flavors.map(flavor => `<div class="navidad-custom-budin-row"><img src="${flavor.id==='nutella'?'assets/navidad/budin-nutella.png':flavor.id==='pistacho'?'assets/navidad/budin-pistacho.png':flavor.id==='red-velvet'?'assets/navidad/budin-red-velvet.png':'assets/navidad/budin-carrot-cake.jpeg'}" alt="" loading="lazy"><b>Budín ${escapeHTML(flavor.name)}</b><select data-custom-size="${flavor.id}" aria-label="Tamaño de budín ${escapeHTML(flavor.name)}">${budines.sizes.map(size=>`<option value="${size.id}">${escapeHTML(size.name)} · ${new Intl.NumberFormat('es-AR').format(size.weight)} g</option>`).join('')}</select><label class="navidad-qty-label">Cantidad<input type="number" min="0" max="12" step="1" value="0" data-custom-budin-qty="${flavor.id}" data-custom-budin-size="${budines.sizes[0].id}" aria-label="Cantidad de budines ${escapeHTML(flavor.name)}"></label></div>`).join('');
    return `<div class="navidad-custom-builder" data-custom-builder hidden>
      <h4>Elegí productos y cantidades</h4>
      <details open><summary>Cookies navideñas <span>5 sabores</span></summary><div class="navidad-custom-list">${seasonalCookies.map(product=>quantityInput('cookie',product.id,product.price,cookieImages[product.id],product.name)).join('')}</div></details>
      <details><summary>Budines <span>Elegí sabor, tamaño y cantidad</span></summary><div class="navidad-custom-budins">${budinRows}</div></details>
      <details><summary>Pan dulces <span>4 sabores</span></summary><div class="navidad-custom-list">${pan.map(product=>quantityInput('navidad',product.id,product.price,product.image,product.name)).join('')}</div></details>
      <details><summary>Galletitas navideñas <span>Bolsitas</span></summary><div class="navidad-custom-list">${treats.map(product=>quantityInput('navidad',product.id,product.price,product.image,product.name)).join('')}</div></details>
      <div class="navidad-custom-summary" data-custom-summary aria-live="polite"><b>Tu selección</b><p>Agregá productos para ver el detalle y el precio.</p><strong data-custom-total>—</strong></div>
      <button type="button" class="button primary navidad-box-add" data-add-custom-box disabled>Agregar mi caja al carrito</button>
    </div>`;
  }

  root.innerHTML = presetCard('grande','Caja Navideña Grande','assets/navidad/pan-dulces-surtidos.jpeg',[
    '<b>1</b> box de 6 cookies a elección','<b>1</b> budín grande','<b>1</b> pan dulce a elección','<b>10</b> galletitas de jengibre','<b>5</b> arbolitos navideños'
  ],'mediano',6,true) + presetCard('chica','Caja Navideña Chica','assets/navidad/galletitas-bolsitas.jpeg',[
    '<b>1</b> budín chico','<b>1</b> box de 3 cookies a elección','<b>5</b> galletitas de jengibre','<b>5</b> arbolitos navideños'
  ],'chico',3,false) + `<article class="navidad-box-card navidad-custom-card"><div class="navidad-box-art"><img src="assets/navidad/cookies-surtidas.jpeg" alt="Selección de productos Doré Lab para una caja personalizada" loading="lazy"><span>HECHA POR VOS</span><i aria-hidden="true"></i></div><div class="navidad-box-card-body"><p class="eyebrow">PROPUESTA 03</p><h3>Caja Navideña Personalizable</h3><p class="navidad-box-intro">Combiná las cookies navideñas, budines, pan dulces y bolsitas que quieras.</p><button type="button" class="button primary navidad-custom-toggle" data-toggle-custom>Armá tu caja</button>${customBuilder()}</div></article>`;

  function productLine(type, id, qty=1, flavor='', size='') {
    if (type === 'cookie') {
      const product = cookies.find(item => item.id === id);
      return product ? {type,id,qty,name:product.name,unitPrice:product.price} : null;
    }
    if (type === 'navidad') {
      const product = navidad(id);
      return product ? {type,id,qty,name:product.name,unitPrice:product.price} : null;
    }
    const product = budines.cartItem(flavor,size);
    return product ? {type:'budin',flavor,size,qty,name:`Budín ${product.flavorName} · ${product.sizeName}`,unitPrice:product.unitPrice,weight:product.weight} : null;
  }

  function presetContents(boxId) {
    const lines=[];
    const selectedCookies=presetState[boxId].cookies;
    Object.entries(selectedCookies).forEach(([id,qty])=>{if(qty>0)lines.push(productLine('cookie',id,qty))});
    const flavor=root.querySelector(`[data-preset-budin="${boxId}"]`)?.value;
    if(flavor)lines.push(productLine('budin','',1,flavor,boxId==='grande'?'mediano':'chico'));
    const panId=root.querySelector(`[data-preset-pan="${boxId}"]`)?.value;
    if(panId)lines.push(productLine('navidad',panId));
    lines.push(productLine('navidad','navidad-galletitas-jengibre',boxId==='chica'?0.5:1));
    lines.push(productLine('navidad','navidad-galletitas-arbolitos'));
    return lines.filter(Boolean);
  }

  function customContents() {
    const lines=[];
    root.querySelectorAll('[data-custom-product-qty]').forEach(input=>{
      const qty=Math.floor(Number(input.value)||0);if(qty>0){const id=input.dataset.customProductQty;const type=navidad(id)?'navidad':'cookie';const line=productLine(type,id,qty);if(line)lines.push(line)}
    });
    root.querySelectorAll('[data-custom-budin-qty]').forEach(input=>{
      const qty=Math.floor(Number(input.value)||0);if(qty>0){const flavor=input.dataset.customBudinQty,size=input.dataset.customBudinSize;const line=productLine('budin','',qty,flavor,size);if(line)lines.push(line)}
    });
    return lines;
  }

  function boxSubtotal(lines) {
    if(lines.some(line=>!Number.isFinite(line.unitPrice)||line.unitPrice<0))return null;
    return lines.reduce((total,line)=>total+line.unitPrice*line.qty,0);
  }

  function detailFor(lines) {
    return lines.map(line=>{
      const product=line.type==='cookie'?cookies.find(item=>item.id===line.id):line.type==='navidad'?navidad(line.id):null;
      let name=line.type==='budin'?line.name:product?.name||line.name;
      if(line.type==='navidad'&&line.id==='navidad-galletitas-jengibre'&&line.qty===0.5)return `5 unidades de ${name} (media bolsita)`;
      if(line.type==='navidad'&&product?.units)return `${line.qty} × bolsita de ${name}`;
      return `${line.qty} × ${name}`;
    }).join(' · ');
  }

  function pricePanel(boxId) {
    const card=root.querySelector(`[data-preset-card="${boxId}"]`);
    if(!card)return;
    const max=budgets[boxId],cookieCount=Object.values(presetState[boxId].cookies).reduce((sum,qty)=>sum+qty,0);
    const flavor=card.querySelector(`[data-preset-budin="${boxId}"]`)?.value;
    const panId=card.querySelector(`[data-preset-pan="${boxId}"]`)?.value;
    const complete=cookieCount===max&&!!flavor&&(boxId!=='grande'||!!panId);
    const lines=complete?presetContents(boxId):[];
    const subtotal=complete?boxSubtotal(lines):null;
    const total=subtotal===null?null:Math.round(subtotal*.95);
    const discount=subtotal===null?null:subtotal-total;
    const gross=card.querySelector('[data-gross]'),discountEl=card.querySelector('[data-discount]'),totalEl=card.querySelector('[data-total]'),button=card.querySelector(`[data-add-preset="${boxId}"]`),summary=card.querySelector(`[data-preset-summary="${boxId}"]`);
    card.querySelector(`[data-box-cookie-count="${boxId}"]`).textContent=`${cookieCount} / ${max}`;
    gross.textContent=complete?(subtotal===null?'Pendiente de configuración':money(subtotal)):'Elegí variantes';
    discountEl.textContent=complete?(discount===null?'Pendiente':`− ${money(discount)}`):'—';
    totalEl.textContent=complete?(total===null?'Pendiente de configuración':money(total)):'—';
    button.disabled=!complete;
    if(complete){
      const selected=detailFor(lines);
      summary.textContent=`Incluye: ${selected}${subtotal===null?' · Precio pendiente de configuración':` · Descuento 5% incluido`}`;
    }else summary.textContent=`Elegí ${max} cookies y el sabor del budín${boxId==='grande'?' y del pan dulce':''}.`;
  }

  function updateCustom() {
    const lines=customContents(),subtotal=boxSubtotal(lines),summary=root.querySelector('[data-custom-summary]'),button=root.querySelector('[data-add-custom-box]'),totalEl=root.querySelector('[data-custom-total]');
    const totalSelected=lines.reduce((sum,line)=>sum+line.qty,0);
    button.disabled=totalSelected===0;
    totalEl.textContent=totalSelected===0?'—':subtotal===null?'Precio pendiente de configuración':money(subtotal);
    summary.querySelector('p').textContent=totalSelected===0?'Agregá productos para ver el detalle y el precio.':detailFor(lines);
  }

  function addBox(boxId, lines, discountRate) {
    const subtotal=boxSubtotal(lines),total=subtotal===null?null:Math.round(subtotal*(1-discountRate)),discount=subtotal===null?null:subtotal-total;
    const details=[detailFor(lines),subtotal===null?'Precio pendiente de configuración':`Subtotal productos ${money(subtotal)}`,discountRate?`Descuento 5% − ${money(discount)}`:'Sin descuento adicional'].filter(Boolean).join(' · ');
    window.DoreLabCart?.addNavidadBox(boxId,total,details);
  }

  root.querySelectorAll('[data-preset-card]').forEach(card=>pricePanel(card.dataset.presetCard));
  updateCustom();
  root.addEventListener('click',event=>{
    const change=event.target.closest('[data-box-cookie-change]');
    if(change){
      const boxId=change.dataset.boxCookieChange,id=change.dataset.cookieId,delta=Number(change.dataset.delta),state=presetState[boxId],max=budgets[boxId],total=Object.values(state.cookies).reduce((sum,qty)=>sum+qty,0);
      if(delta>0&&total>=max)return;
      state.cookies[id]=Math.max(0,(state.cookies[id]||0)+delta);
      const card=root.querySelector(`[data-preset-card="${boxId}"]`);card.querySelector(`[data-box-cookie-qty="${boxId}"][data-cookie-id="${id}"]`).textContent=state.cookies[id];
      const updatedTotal=Object.values(state.cookies).reduce((sum,qty)=>sum+qty,0);
      card.querySelectorAll(`[data-box-cookie-change="${boxId}"][data-delta="1"]`).forEach(button=>button.disabled=updatedTotal>=max);
      card.querySelectorAll(`[data-box-cookie-change="${boxId}"][data-delta="-1"]`).forEach(button=>button.disabled=!state.cookies[button.dataset.cookieId]);
      pricePanel(boxId);return;
    }
    const addPreset=event.target.closest('[data-add-preset]');
    if(addPreset){addBox(addPreset.dataset.addPreset,presetContents(addPreset.dataset.addPreset),.05);return}
    const toggle=event.target.closest('[data-toggle-custom]');
    if(toggle){const form=root.querySelector('[data-custom-builder]');form.hidden=!form.hidden;toggle.setAttribute('aria-expanded',String(!form.hidden));if(!form.hidden)form.scrollIntoView({behavior:'smooth',block:'nearest'});return}
    if(event.target.closest('[data-add-custom-box]'))addBox('personalizable',customContents(),0);
  });
  root.addEventListener('change',event=>{
    if(event.target.matches('[data-preset-budin],[data-preset-pan]'))pricePanel(event.target.closest('[data-preset-card]').dataset.presetCard);
    if(event.target.matches('[data-custom-size]')){
      const flavor=event.target.dataset.customSize,input=root.querySelector(`[data-custom-budin-qty="${flavor}"]`);input.dataset.customBudinSize=event.target.value;
    }
    if(event.target.matches('[data-custom-product-qty],[data-custom-budin-qty]')){
      const qty=Math.max(0,Math.min(12,Math.floor(Number(event.target.value)||0)));event.target.value=qty;updateCustom();
    }
  });
  root.addEventListener('input',event=>{
    if(event.target.matches('[data-custom-product-qty],[data-custom-budin-qty]')){
      const qty=Math.max(0,Math.min(12,Math.floor(Number(event.target.value)||0)));event.target.value=qty;updateCustom();
    }
  });
  document.addEventListener('budines:prices-updated',()=>{
    root.querySelectorAll('[data-preset-card]').forEach(card=>pricePanel(card.dataset.presetCard));
    updateCustom();
  });
})();
