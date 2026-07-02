document.getElementById('supportForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const msg = {
    id: 'MSG-' + Date.now().toString().slice(-6),
    date: new Date().toISOString(),
    name: document.getElementById('sName').value,
    contact: document.getElementById('sContact').value,
    subject: document.getElementById('sSubject').value,
    message: document.getElementById('sMessage').value
  };
  const messages = JSON.parse(localStorage.getItem('d031_support') || '[]');
  messages.unshift(msg);
  localStorage.setItem('d031_support', JSON.stringify(messages));
  document.getElementById('supportResult').innerHTML = `<div class="success">Mensagem ${msg.id} enviada. Ela aparece no ADM.</div>`;
  event.target.reset();
});
