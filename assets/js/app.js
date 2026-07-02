const money = (value) => Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const byId = (id) => document.getElementById(id);
const escapeHtml = (value = '') => String(value).replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));

const DATA_VERSION = window.D031_DATA_VERSION || 'default';
const defaultLooks = (typeof structuredClone === 'function') ? structuredClone(window.D031_LOOKS) : JSON.parse(JSON.stringify(window.D031_LOOKS));

function validLooksPayload(payload){
  return Array.isArray(payload) && payload.length && payload.every(look => Array.isArray(look.products) && look.products.length >= 1);
}

function loadLooks(){
  const savedVersion = localStorage.getItem('d031_data_version');
  const raw = localStorage.getItem('d031_looks_custom');
  if(raw && savedVersion === DATA_VERSION){
    try{
      const parsed = JSON.parse(raw);
      if(validLooksPayload(parsed)) return parsed;
    }catch(err){ console.warn('Dados antigos ignorados:', err); }
  }
  localStorage.setItem('d031_data_version', DATA_VERSION);
  localStorage.setItem('d031_looks_custom', JSON.stringify(defaultLooks));
  return defaultLooks;
}

const LOOKS = loadLooks();
let cart = JSON.parse(localStorage.getItem('d031_cart') || '[]');

function saveCart(){ localStorage.setItem('d031_cart', JSON.stringify(cart)); renderCart(); }

function addToCart(product, quantity = 1){
  const existing = cart.find(item => item.id === product.id);
  if(existing) existing.quantity += quantity;
  else cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, quantity });
  saveCart(); openCart();
}

function addLookToCart(look){
  look.products.forEach(product => {
    const existing = cart.find(item => item.id === product.id);
    if(existing) existing.quantity += 1;
    else cart.push({ id: product.id, name: product.name, price: product.price, image: product.image, quantity: 1 });
  });
  saveCart();
  openCart();
}
function setAccent(color){ document.documentElement.style.setProperty('--accent', color || '#88b75d'); }
function lookTotal(look){ return look.products.reduce((sum, item) => sum + Number(item.price || 0), 0); }
function allProducts(){ return LOOKS.flatMap(look => look.products.map(product => ({...product, lookId: look.id, lookTitle: look.title, accent: look.accent}))); }

function renderLooks(){
  const feed = byId('looks');
  feed.innerHTML = LOOKS.map((look, index) => `
    <section class="look-section" id="${escapeHtml(look.id)}" data-index="${index}" style="--accent:${escapeHtml(look.accent)}">
      <div class="look-bg"><img src="${escapeHtml(look.image)}" alt="${escapeHtml(look.title)}" style="object-position:${escapeHtml(look.imagePosition || 'center')}"></div>
      <article class="look-stage">
        <div class="stage-photo"><img src="${escapeHtml(look.image)}" alt="${escapeHtml(look.title)}" style="object-position:${escapeHtml(look.imagePosition || 'center')}"></div>
        <svg class="callout-svg" aria-hidden="true"></svg>
        <div class="look-copy">
          <div class="look-kicker">LOOK ${escapeHtml(look.number)}</div>
          <h1 class="look-title">${escapeHtml(look.title)}</h1>
          <p class="look-subtitle">${escapeHtml(look.subtitle)}</p>
          <div class="copy-actions">
            <button class="primary" data-add-look="${escapeHtml(look.id)}">Comprar look completo →</button>
            <button class="btn" data-scroll-items="${escapeHtml(look.id)}">Ver itens →</button>
          </div>
          <div class="accent-line"><i></i> Cor destaque</div>
        </div>
        ${look.products.map((product, productIndex) => `
          <button class="hotspot" aria-label="Ver ${escapeHtml(product.name)}" data-hotspot="${escapeHtml(product.id)}" style="left:${Number(product.hotspot?.x ?? 50)}%;top:${Number(product.hotspot?.y ?? 50)}%;--delay:${productIndex}"></button>
          <div class="product-card" data-card="${escapeHtml(product.id)}" style="left:${Number(product.card?.x ?? 70)}%;top:${Number(product.card?.y ?? 30)}%;--delay:${productIndex}">
            <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">
            <div>
              <small>${escapeHtml(product.part || 'Peça')}</small>
              <h3>${escapeHtml(product.name)}</h3>
              <strong>${money(product.price)}</strong>
              <button type="button" data-add-product="${escapeHtml(product.id)}">Comprar →</button>
            </div>
          </div>
        `).join('')}
        <div class="scroll-hint">Continue explorando</div>
        <section class="bundle-panel" id="items-${escapeHtml(look.id)}" aria-label="Monte esse look">
          <div class="bundle-intro"><h2>Monte esse<br>look</h2><p>Escolha uma peça ou coloque o outfit completo no carrinho.</p></div>
          <div class="bundle-items">
            ${look.products.map(product => `
              <article class="bundle-item">
                <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy">
                <h4>${escapeHtml(product.part || 'Peça')}</h4>
                <p>${escapeHtml(product.name)}</p>
                <span>${money(product.price)}</span><button type="button" class="small-cart" data-add-product="${escapeHtml(product.id)}" aria-label="Adicionar ${escapeHtml(product.name)}">🛒</button>
              </article>
            `).join('')}
          </div>
          <div class="bundle-total">
            <small>Total do look</small>
            <strong>${money(lookTotal(look))}</strong>
            <em>ou 6x de ${money(lookTotal(look)/6)}</em>
            <button class="primary" data-add-look="${escapeHtml(look.id)}">Comprar look completo →</button>
          </div>
        </section>
      </article>
    </section>
  `).join('');
}

const categories = [
  ['camisetas', 'Camisetas / camisas'],
  ['calcas', 'Calças / bermudas'],
  ['moletons', 'Moletons / blusas'],
  ['calcados', 'Tênis'],
  ['bones', 'Bonés'],
  ['acessorios', 'Acessórios']
];

function renderCatalog(){
  const root = byId('catalogSections');
  if(!root) return;
  const products = allProducts();
  root.innerHTML = categories.map(([cat, label]) => {
    const items = products.filter(p => p.category === cat);
    if(!items.length) return '';
    return `
      <section class="catalog-block" id="${cat}">
        <div class="catalog-title"><h3>${label}</h3><span>${items.length} peças</span></div>
        <div class="catalog-grid">
          ${items.map(product => `
            <article class="catalog-card" style="--accent:${escapeHtml(product.accent)}">
              <a href="#${escapeHtml(product.lookId)}" class="catalog-photo" aria-label="Ver ${escapeHtml(product.name)} no look ${escapeHtml(product.lookTitle)}"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy"></a>
              <div>
                <small>${escapeHtml(product.lookTitle)} · ${escapeHtml(product.part || 'Peça')}</small>
                <h4>${escapeHtml(product.name)}</h4>
                <strong>${money(product.price)}</strong>
                <button type="button" class="btn full" data-add-product="${escapeHtml(product.id)}">Adicionar</button>
              </div>
            </article>
          `).join('')}
        </div>
      </section>`;
  }).join('');
}

function findProduct(productId){ return allProducts().find(item => item.id === productId) || null; }

function wireShopButtons(){
  document.body.addEventListener('click', (event) => {
    const addProductBtn = event.target.closest('[data-add-product]');
    if(addProductBtn){ const product = findProduct(addProductBtn.dataset.addProduct); if(product) addToCart(product); return; }
    const addLookBtn = event.target.closest('[data-add-look]');
    if(addLookBtn){ const look = LOOKS.find(item => item.id === addLookBtn.dataset.addLook); if(look) addLookToCart(look); return; }
    const scrollItems = event.target.closest('[data-scroll-items]');
    if(scrollItems){ byId('items-' + scrollItems.dataset.scrollItems)?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
    const hotspot = event.target.closest('[data-hotspot]');
    if(hotspot){
      const card = document.querySelector(`[data-card="${CSS.escape(hotspot.dataset.hotspot)}"]`);
      card?.animate([
        { transform: 'translateY(0) scale(1)', boxShadow: '0 18px 44px rgba(0,0,0,.38)' },
        { transform: 'translateY(-6px) scale(1.04)', boxShadow: '0 0 44px var(--accent)' },
        { transform: 'translateY(0) scale(1)', boxShadow: '0 18px 44px rgba(0,0,0,.38)' }
      ], { duration: 650, easing: 'ease-out' });
    }
  });
}

function renderCart(){
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  byId('cartCount').textContent = count;
  byId('cartTotal').textContent = money(total);
  const items = byId('cartItems');
  if(!items) return;
  if(!cart.length){ items.innerHTML = '<p class="notice">Seu carrinho está vazio. Clique em uma peça ou compre o look completo.</p>'; return; }
  items.innerHTML = cart.map(item => `
    <div class="cart-row">
      <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}">
      <div><h4>${escapeHtml(item.name)}</h4><small>${money(item.price)}</small></div>
      <div>
        <div class="qty"><button data-dec="${escapeHtml(item.id)}">−</button><span>${item.quantity}</span><button data-inc="${escapeHtml(item.id)}">+</button></div>
        <button class="remove" data-remove="${escapeHtml(item.id)}">remover</button>
      </div>
    </div>
  `).join('');
}

function wireCart(){
  document.querySelectorAll('[data-open-cart]').forEach(button => button.addEventListener('click', openCart));
  document.querySelectorAll('[data-close-cart]').forEach(button => button.addEventListener('click', closeCart));
  byId('cartItems')?.addEventListener('click', (event) => {
    const inc = event.target.closest('[data-inc]');
    const dec = event.target.closest('[data-dec]');
    const rem = event.target.closest('[data-remove]');
    if(inc){ cart.find(item => item.id === inc.dataset.inc).quantity++; saveCart(); }
    if(dec){ const item = cart.find(item => item.id === dec.dataset.dec); if(item){ item.quantity--; if(item.quantity <= 0) cart = cart.filter(i => i.id !== item.id); saveCart(); } }
    if(rem){ cart = cart.filter(item => item.id !== rem.dataset.remove); saveCart(); }
  });
}

function openCart(){ byId('cartDrawer').classList.add('open'); byId('cartDrawer').setAttribute('aria-hidden', 'false'); byId('backdrop').classList.add('open'); }
function closeCart(){ byId('cartDrawer').classList.remove('open'); byId('cartDrawer').setAttribute('aria-hidden', 'true'); byId('backdrop').classList.remove('open'); }

function drawCalloutLines(){
  document.querySelectorAll('.look-section').forEach(section => {
    const svg = section.querySelector('.callout-svg');
    const stage = section.querySelector('.look-stage');
    if(!svg || !stage) return;
    const rect = stage.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${rect.width} ${rect.height}`);
    const lines = [];
    section.querySelectorAll('[data-hotspot]').forEach(dot => {
      const id = dot.dataset.hotspot;
      const card = section.querySelector(`[data-card="${CSS.escape(id)}"]`);
      if(!card) return;
      const dotRect = dot.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      const dotX = dotRect.left + dotRect.width/2 - rect.left;
      const dotY = dotRect.top + dotRect.height/2 - rect.top;
      const cardX = cardRect.left < dotRect.left ? cardRect.right - rect.left : cardRect.left - rect.left;
      const cardY = cardRect.top + cardRect.height/2 - rect.top;
      lines.push(`<line x1="${dotX}" y1="${dotY}" x2="${cardX}" y2="${cardY}" />`);
    });
    svg.innerHTML = lines.join('');
  });
}

function scrollEffects(){
  const viewportCenter = window.innerHeight / 2;
  let closest = null;
  let closestDistance = Infinity;
  document.querySelectorAll('.look-section').forEach(section => {
    const rect = section.getBoundingClientRect();
    const sectionCenter = rect.top + rect.height / 2;
    const distance = Math.abs(sectionCenter - viewportCenter);
    if(distance < closestDistance){ closestDistance = distance; closest = section; }
    const normalized = Math.min(distance / window.innerHeight, 1);
    const focus = 1 - normalized;
    const scale = 0.90 + focus * 0.10;
    const fade = 0.30 + focus * 0.70;
    const move = (sectionCenter - viewportCenter) * -0.035;
    const stage = section.querySelector('.look-stage');
    if(stage){ stage.style.setProperty('--scale', scale.toFixed(3)); stage.style.setProperty('--fade', fade.toFixed(3)); stage.style.setProperty('--move', `${move.toFixed(1)}px`); }
  });
  document.querySelectorAll('.look-section').forEach(section => section.classList.toggle('active', section === closest));
  if(closest) setAccent(getComputedStyle(closest).getPropertyValue('--accent').trim());
  document.getElementById('topbar')?.classList.toggle('scrolled', window.scrollY > 40);
}

function wireVip(){
  byId('vipForm')?.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = byId('vipEmail').value.trim();
    if(!email) return;
    const list = JSON.parse(localStorage.getItem('d031_vip') || '[]');
    list.push({ email, date: new Date().toISOString() });
    localStorage.setItem('d031_vip', JSON.stringify(list));
    byId('vipEmail').value = '';
    byId('vipMsg').textContent = 'Você entrou na lista VIP do próximo drop.';
  });
}

function init(){
  renderLooks();
  renderCatalog();
  wireShopButtons();
  wireCart();
  wireVip();
  renderCart();
  scrollEffects();
  drawCalloutLines();
  window.addEventListener('scroll', () => requestAnimationFrame(scrollEffects), { passive: true });
  window.addEventListener('resize', () => { drawCalloutLines(); scrollEffects(); });
  setTimeout(drawCalloutLines, 300);
}
init();
