const money = (value) => Number(value || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
let cart = JSON.parse(localStorage.getItem('d031_cart') || '[]');
function renderCheckout(){
  const list = document.getElementById('checkoutItems');
  const totalNode = document.getElementById('checkoutTotal');
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  if(!cart.length){
    list.innerHTML = '<p class="notice">Seu carrinho está vazio. Volte para os looks e escolha uma peça.</p>';
  } else {
    list.innerHTML = cart.map(item => `
      <div class="cart-row">
        <img src="${item.image}" alt="${item.name}">
        <div><h4>${item.name}</h4><small>${item.quantity} × ${money(item.price)}</small></div>
        <b>${money(item.price * item.quantity)}</b>
      </div>
    `).join('');
  }
  totalNode.textContent = money(total);
}
document.getElementById('checkoutForm').addEventListener('submit', (event) => {
  event.preventDefault();
  if(!cart.length){ alert('O carrinho está vazio.'); return; }
  const order = {
    id: 'D031-' + Date.now().toString().slice(-6),
    createdAt: new Date().toISOString(),
    status: 'Novo pedido demo',
    customer: {
      name: document.getElementById('name').value,
      phone: document.getElementById('phone').value,
      email: document.getElementById('email').value,
      cep: document.getElementById('cep').value,
      number: document.getElementById('number').value,
      address: document.getElementById('address').value,
      payment: document.getElementById('payment').value
    },
    items: cart,
    total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0)
  };
  const orders = JSON.parse(localStorage.getItem('d031_orders') || '[]');
  orders.unshift(order);
  localStorage.setItem('d031_orders', JSON.stringify(orders));
  localStorage.removeItem('d031_cart');
  cart = [];
  renderCheckout();
  document.getElementById('checkoutSuccess').innerHTML = `<div class="success"><b>Pedido ${order.id} criado.</b><br>Ele já aparece no painel ADM.</div>`;
  event.target.reset();
});
renderCheckout();
