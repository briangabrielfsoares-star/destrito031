const money = (value) => Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const $ = (id) => document.getElementById(id);
const escapeHtml = (value = '') => String(value).replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
const slug = (value = 'item') => value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'') || 'item';
const DATA_VERSION = window.D031_DATA_VERSION || 'default';
const defaultLooks = (typeof structuredClone === 'function') ? structuredClone(window.D031_LOOKS) : JSON.parse(JSON.stringify(window.D031_LOOKS));

function validLooksPayload(payload){ return Array.isArray(payload) && payload.length && payload.every(look => Array.isArray(look.products) && look.products.length >= 1); }
function loadLooks(){
  const savedVersion = localStorage.getItem('d031_data_version');
  const raw = localStorage.getItem('d031_looks_custom');
  if(raw && savedVersion === DATA_VERSION){
    try{ const parsed = JSON.parse(raw); if(validLooksPayload(parsed)) return parsed; }catch(err){ console.warn(err); }
  }
  localStorage.setItem('d031_data_version', DATA_VERSION);
  localStorage.setItem('d031_looks_custom', JSON.stringify(defaultLooks));
  return defaultLooks;
}

let looks = loadLooks();
let currentLookId = looks[0]?.id;
let currentProductId = looks[0]?.products[0]?.id;

function persist(){ localStorage.setItem('d031_data_version', DATA_VERSION); localStorage.setItem('d031_looks_custom', JSON.stringify(looks)); }
function activeLook(){ return looks.find(l => l.id === currentLookId) || looks[0]; }
function activeProduct(){ const look = activeLook(); return look?.products.find(p => p.id === currentProductId) || look?.products[0]; }
function flatProducts(){ return looks.flatMap(l => l.products.map(p => ({ ...p, lookId: l.id, lookTitle: l.title }))); }

function initTabs(){
  document.querySelectorAll('[data-tab]').forEach(btn => btn.addEventListener('click', () => {
    document.querySelectorAll('[data-tab]').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active'));
    btn.classList.add('active');
    $('tab-' + btn.dataset.tab).classList.add('active');
  }));
}

function fillLookSelect(){
  $('lookSelect').innerHTML = looks.map(l => `<option value="${escapeHtml(l.id)}">${escapeHtml(l.number)} — ${escapeHtml(l.title)}</option>`).join('');
  $('lookSelect').value = currentLookId;
}
function fillProductSelect(){
  const look = activeLook();
  if(!look) return;
  if(!look.products.find(p => p.id === currentProductId)) currentProductId = look.products[0]?.id;
  $('hotProduct').innerHTML = look.products.map(p => `<option value="${escapeHtml(p.id)}">${escapeHtml(p.part || 'Peça')} — ${escapeHtml(p.name)}</option>`).join('');
  $('hotProduct').value = currentProductId;
  const flat = flatProducts();
  $('productSelect').innerHTML = flat.map(p => `<option value="${escapeHtml(p.lookId)}::${escapeHtml(p.id)}">${escapeHtml(p.part || 'Peça')} — ${escapeHtml(p.name)} — ${escapeHtml(p.lookTitle)}</option>`).join('');
  if(currentLookId && currentProductId) $('productSelect').value = `${currentLookId}::${currentProductId}`;
}
function loadLookFields(){
  const look = activeLook();
  if(!look) return;
  $('lookTitle').value = look.title || '';
  $('lookSubtitle').value = look.subtitle || '';
  $('lookImage').value = look.image || '';
  $('lookAccent').value = look.accent || '#88b75d';
  $('lookImagePosition').value = look.imagePosition || 'center center';
  fillProductSelect();
  renderHotspotEditor();
  renderLists();
}
function renderHotspotEditor(){
  const look = activeLook();
  const editor = $('hotspotEditor');
  editor.style.setProperty('--accent', look.accent);
  editor.innerHTML = `<img src="${escapeHtml(look.image)}" style="object-position:${escapeHtml(look.imagePosition || 'center center')}" alt="${escapeHtml(look.title)}">` + look.products.map((p, i) => `<button class="edit-dot" data-p="${escapeHtml(p.id)}" title="${escapeHtml(p.name)}" style="left:${Number(p.hotspot?.x ?? 50)}%;top:${Number(p.hotspot?.y ?? 50)}%">${i+1}</button>`).join('');
}
function loadProductFields(){
  const selected = $('productSelect').value;
  if(selected){ const [lookId, productId] = selected.split('::'); currentLookId = lookId; currentProductId = productId; }
  const p = activeProduct();
  if(!p) return;
  fillLookSelect();
  $('productName').value = p.name || '';
  $('productPart').value = p.part || '';
  $('productCategory').value = p.category || 'acessorios';
  $('productPrice').value = Number(p.price || 0);
  $('productImage').value = p.image || '';
  $('productSizes').value = (p.sizes || []).join(', ');
  $('productModel').value = p.model3d || '';
  fillProductSelect();
  renderHotspotEditor();
}
function saveLook(){
  const look = activeLook();
  look.title = $('lookTitle').value.trim() || look.title;
  look.subtitle = $('lookSubtitle').value.trim() || look.subtitle;
  look.image = $('lookImage').value.trim() || look.image;
  look.accent = $('lookAccent').value || look.accent;
  look.imagePosition = $('lookImagePosition').value.trim() || 'center center';
  persist();
  fillLookSelect();
  loadLookFields();
  alert('Look salvo. Abra index.html para ver a alteração.');
}
function saveProduct(){
  const p = activeProduct();
  if(!p) return;
  p.name = $('productName').value.trim() || p.name;
  p.part = $('productPart').value.trim() || p.part || 'Peça';
  p.category = $('productCategory').value || 'acessorios';
  p.price = Number($('productPrice').value || p.price || 0);
  p.image = $('productImage').value.trim() || p.image;
  p.sizes = $('productSizes').value.split(',').map(s => s.trim()).filter(Boolean);
  p.model3d = $('productModel').value.trim();
  persist();
  fillProductSelect();
  renderLists();
  alert('Produto salvo. Ele já entra no catálogo pela categoria escolhida.');
}
function createProduct(){
  const look = activeLook();
  const id = 'peca-' + Date.now().toString().slice(-6);
  const product = {
    id,
    category: 'acessorios',
    part: 'Nova peça',
    name: 'Nova peça',
    price: 0,
    image: look.image,
    hotspot: {x: 50, y: 50},
    card: {x: 70, y: 35},
    sizes: ['Único']
  };
  look.products.push(product);
  currentProductId = id;
  persist();
  fillProductSelect();
  loadProductFields();
  renderLists();
  document.querySelector('[data-tab="products"]').click();
}
function createLook(){
  const n = String(looks.length + 1).padStart(2, '0');
  const title = $('lookTitle').value.trim() || `NOVO LOOK ${n}`;
  const id = slug(title) + '-' + Date.now().toString().slice(-4);
  const firstImage = activeLook()?.image || 'assets/images/look-green.jpg';
  const look = {
    id,
    number: n,
    title,
    subtitle: $('lookSubtitle').value.trim() || 'Novo look do Distrito 031.',
    accent: $('lookAccent').value || '#88b75d',
    image: $('lookImage').value.trim() || firstImage,
    imagePosition: $('lookImagePosition').value.trim() || 'center center',
    products: [{ id: `peca-${Date.now().toString().slice(-6)}`, category: 'acessorios', part: 'Peça', name: 'Nova peça', price: 0, image: firstImage, hotspot: {x: 50, y: 50}, card: {x: 70, y: 35}, sizes: ['Único'] }]
  };
  looks.push(look);
  currentLookId = look.id;
  currentProductId = look.products[0].id;
  persist();
  fillLookSelect();
  loadLookFields();
}
function deleteProduct(){
  const look = activeLook();
  if(!look || look.products.length <= 1){ alert('O look precisa ter pelo menos uma peça.'); return; }
  if(!confirm('Apagar essa peça do look?')) return;
  look.products = look.products.filter(p => p.id !== currentProductId);
  currentProductId = look.products[0]?.id;
  persist();
  fillProductSelect();
  loadProductFields();
  renderLists();
}
function renderLists(){
  $('looksList').innerHTML = looks.map(l => `
    <div class="admin-item"><img src="${escapeHtml(l.image)}" alt="${escapeHtml(l.title)}"><div><b>${escapeHtml(l.number)} — ${escapeHtml(l.title)}</b><small>${l.products.length} produtos · destaque ${escapeHtml(l.accent)}</small></div><button data-edit-look="${escapeHtml(l.id)}">Editar</button></div>
  `).join('');
  $('productsList').innerHTML = flatProducts().map(p => `
    <div class="admin-item"><img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.name)}"><div><b>${escapeHtml(p.part || 'Peça')} — ${escapeHtml(p.name)}</b><small>${escapeHtml(p.lookTitle)} · ${escapeHtml(p.category || 'sem categoria')} · ${money(p.price)}</small></div><button data-edit-product="${escapeHtml(p.lookId)}::${escapeHtml(p.id)}">Editar</button></div>
  `).join('');
  const orders = JSON.parse(localStorage.getItem('d031_orders') || '[]');
  $('ordersList').innerHTML = orders.length ? orders.map(o => `
    <div class="admin-item"><div style="width:72px;height:72px;display:grid;place-items:center;background:#111;border-radius:8px">🛍</div><div><b>${escapeHtml(o.id)} — ${money(o.total)}</b><small>${escapeHtml(o.customer.name)} · ${escapeHtml(o.customer.phone)} · ${escapeHtml(o.status)}</small></div><button>Ver</button></div>
  `).join('') : '<p class="notice">Nenhum pedido demo ainda.</p>';
  const messages = JSON.parse(localStorage.getItem('d031_support') || '[]');
  $('supportList').innerHTML = messages.length ? messages.map(m => `
    <div class="admin-item"><div style="width:72px;height:72px;display:grid;place-items:center;background:#111;border-radius:8px">☏</div><div><b>${escapeHtml(m.subject)}</b><small>${escapeHtml(m.name)} · ${escapeHtml(m.contact)}<br>${escapeHtml(m.message)}</small></div><button>Responder</button></div>
  `).join('') : '<p class="notice">Nenhuma mensagem ainda.</p>';
}
function initEvents(){
  $('lookSelect').addEventListener('change', () => { currentLookId = $('lookSelect').value; currentProductId = activeLook().products[0]?.id; loadLookFields(); loadProductFields(); });
  $('hotProduct').addEventListener('change', () => { currentProductId = $('hotProduct').value; fillProductSelect(); loadProductFields(); });
  $('productSelect').addEventListener('change', loadProductFields);
  $('saveLook').addEventListener('click', saveLook);
  $('saveProduct').addEventListener('click', saveProduct);
  $('newLook').addEventListener('click', createLook);
  $('newProduct').addEventListener('click', createProduct);
  $('deleteProduct').addEventListener('click', deleteProduct);
  $('resetData').addEventListener('click', () => { localStorage.removeItem('d031_looks_custom'); localStorage.removeItem('d031_data_version'); location.reload(); });
  $('hotspotEditor').addEventListener('click', (event) => {
    const rect = $('hotspotEditor').getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width * 100).toFixed(1);
    const y = ((event.clientY - rect.top) / rect.height * 100).toFixed(1);
    const p = activeProduct();
    p.hotspot = { x: Number(x), y: Number(y) };
    persist();
    renderHotspotEditor();
  });
  document.body.addEventListener('click', (event) => {
    const lookBtn = event.target.closest('[data-edit-look]');
    if(lookBtn){ currentLookId = lookBtn.dataset.editLook; currentProductId = activeLook().products[0]?.id; fillLookSelect(); loadLookFields(); loadProductFields(); window.scrollTo({top:0, behavior:'smooth'}); }
    const productBtn = event.target.closest('[data-edit-product]');
    if(productBtn){ $('productSelect').value = productBtn.dataset.editProduct; loadProductFields(); document.querySelector('[data-tab="products"]').click(); }
  });
}
initTabs();
fillLookSelect();
loadLookFields();
loadProductFields();
renderLists();
initEvents();
