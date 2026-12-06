(() => {
  const money = value => new Intl.NumberFormat('es-AR', {style:'currency',currency:'ARS',maximumFractionDigits:0}).format(value);
  const cookieGrid = document.querySelector('[data-navidad-cookies]');
  const budinGrid = document.querySelector('[data-navidad-budines]');
  const panGrid = document.querySelector('[data-navidad-pan]');
  const galletitasGrid = document.querySelector('[data-navidad-galletitas]');
  const holidayImages = {coco:'assets/navidad/cookie-coco.jpeg',nutella:'assets/navidad/cookie-nutella.jpeg',pistacho:'assets/navidad/cookie-pistacho.jpeg',redvelvet:'assets/navidad/cookie-red-velvet.jpeg','under-rainbow':'assets/navidad/cookie-granas.jpeg'};
  const safe = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

  function renderCookies() {
    if (!cookieGrid) return;
    const updatedCookieIds = new Set(Object.keys(holidayImages));
    cookieGrid.innerHTML = window.DoreLabCatalog.cookies.filter(product => updatedCookieIds.has(product.id)).map(product => {
      const image = holidayImages[product.id] || product.image;
      return `<article class="navidad-card"><div class="navidad-card-image"><img src="${image}" alt="${safe(product.name)}, edición navideña Doré Lab" loading="lazy" decoding="async"><span>EDICIÓN NAVIDAD 2026</span></div><div class="navidad-card-body"><h3>${safe(product.name)}</h3><p>${safe(product.desc)}</p><div class="navidad-card-bottom"><b>${money(product.price)}</b><button type="button" data-add-cookie="${safe(product.id)}" aria-label="Agregar ${safe(product.name)} al carrito">Agregar</button></div></div></article>`;
    }).join('');
  }

  function renderBudines() {
    if (!budinGrid || !window.DoreBudines) return;
    const catalog = window.DoreBudines;
    budinGrid.innerHTML = catalog.flavors.map(flavor => `<article class="navidad-card navidad-budin-card"><div class="navidad-card-image"><img src="${flavor.id==='nutella'?'assets/navidad/budin-nutella.png':flavor.id==='pistacho'?'assets/navidad/budin-pistacho.png':flavor.id==='red-velvet'?'assets/navidad/budin-red-velvet.png':'assets/navidad/budin-carrot-cake.jpeg'}" alt="Budín de ${safe(flavor.name)} edición navideña" loading="lazy" decoding="async"><span>EDICIÓN NAVIDAD 2026</span></div><div class="navidad-card-body"><h3>Budín de ${safe(flavor.name)}</h3><p>${safe(flavor.description)}</p><label>Presentación<select data-navidad-budin-size="${flavor.id}">${catalog.sizes.map(size=>`<option value="${size.id}">${safe(size.name)} · ${new Intl.NumberFormat('es-AR').format(size.weight)} g aprox.</option>`).join('')}</select></label><div class="navidad-card-bottom"><b data-navidad-budin-price="${flavor.id}">${money(flavor.prices.small)}</b><button type="button" data-add-budin="${flavor.id}">Agregar</button></div></div></article>`).join('');
    updateBudinPrices();
  }

  function updateBudinPrices() {
    if (!window.DoreBudines || !budinGrid) return;
    window.DoreBudines.flavors.forEach(flavor => {
      const selected = budinGrid.querySelector(`[data-navidad-budin-size="${flavor.id}"]`)?.value || 'chico';
      const size = window.DoreBudines.sizes.find(item => item.id === selected);
      const price = document.querySelector(`[data-navidad-budin-price="${flavor.id}"]`);
      if (price && size) price.textContent = money(flavor.prices[size.priceKey]);
    });
  }

  const seasonal = window.DoreLabCatalog.navidad;
  const pan = seasonal.filter(product => product.id.startsWith('navidad-pan-'));
  const galletitas = seasonal.filter(product => product.id.startsWith('navidad-galletitas-'));
  const card = product => `<article class="navidad-card"><div class="navidad-card-image"><img src="${product.image}" alt="${safe(product.name)}" loading="lazy" decoding="async"><span>EDICIÓN NAVIDAD 2026</span></div><div class="navidad-card-body"><h3>${safe(product.name)}</h3>${product.units?`<b class="navidad-units">${safe(product.units)}</b>`:''}<p>${safe(product.desc)}</p><div class="navidad-card-bottom"><b>${money(product.price)}</b><button type="button" data-add-navidad="${product.id}">Agregar al carrito</button></div></div></article>`;
  if (panGrid) panGrid.innerHTML = pan.map(card).join('');
  if (galletitasGrid) galletitasGrid.innerHTML = galletitas.map(card).join('');
  renderCookies();
  renderBudines();
  document.addEventListener('change', event => {if (event.target.matches('[data-navidad-budin-size]')) updateBudinPrices();});
  document.addEventListener('click', event => {
    const cookie = event.target.closest('[data-add-cookie]');
    if (cookie) window.DoreLabCart?.addProduct(cookie.dataset.addCookie);
    const product = event.target.closest('[data-add-navidad]');
    if (product) window.DoreLabCart?.addNavidad(product.dataset.addNavidad);
    const budin = event.target.closest('[data-add-budin]');
    if (budin) window.DoreLabCart?.addBudin(budin.dataset.addBudin, budinGrid.querySelector(`[data-navidad-budin-size="${budin.dataset.addBudin}"]`)?.value || 'chico');
  });
  document.addEventListener('budines:prices-updated', updateBudinPrices);
  const santaButton = document.querySelector('[data-santa-sound]');
  santaButton?.addEventListener('click', () => {
    const status = document.querySelector('[data-santa-status]');
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      if (status) status.textContent = 'Este navegador no tiene voz disponible.';
      return;
    }
    window.speechSynthesis.cancel();
    const santa = new SpeechSynthesisUtterance('¡Jo, jo, jo! ¡Feliz Navidad!');
    santa.lang = 'es-AR';
    santa.rate = 0.82;
    santa.pitch = 0.72;
    santa.onstart = () => { if (status) status.textContent = '¡Jo, jo, jo!'; };
    santa.onend = () => { if (status) status.textContent = ''; };
    santa.onerror = () => { if (status) status.textContent = 'No se pudo reproducir la voz.'; };
    window.speechSynthesis.speak(santa);
  });
})();
