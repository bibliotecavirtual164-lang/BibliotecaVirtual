import { addItem, deleteItem, firebaseStatus, getCatalog, initShell, renderCards, requireAdmin, seedCatalog, showMessage } from './common.js';
initShell();
const catalog = document.querySelector('#admin-catalog');
const notice = document.querySelector('#admin-message');
const form = document.querySelector('#item-form');
const message = document.querySelector('#form-message');
let allowed = false;

async function refresh() {
  const items = await getCatalog();
  document.querySelector('#book-count').textContent = items.filter((item) => item.type === 'livro').length;
  document.querySelector('#video-count').textContent = items.filter((item) => item.type === 'video').length;
  document.querySelector('#total-count').textContent = items.length;
  renderCards(catalog, items, { admin: allowed });
}

if (!firebaseStatus()) {
  notice.innerHTML = '<strong>Firebase pendente:</strong> preencha firebase-config.js, crie o Firestore e habilite Authentication. O catálogo abaixo está em modo de demonstração.';
  form.querySelectorAll('input,select,textarea,button').forEach((element) => element.disabled = true);
  document.querySelector('#seed-button').disabled = true;
  refresh();
} else {
  try { await requireAdmin(); allowed = true; notice.textContent = 'Conectado ao Firestore como administrador.'; await refresh(); }
  catch (error) { notice.innerHTML = `${error.message} <a class="text-link" href="Login.html">Fazer login</a>`; form.querySelectorAll('input,select,textarea,button').forEach((element) => element.disabled = true); document.querySelector('#seed-button').disabled = true; await refresh(); }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault(); if (!allowed) return;
  const values = Object.fromEntries(new FormData(form));
  const button = form.querySelector('button[type=submit]'); button.disabled = true;
  try { await addItem({ type:values.type,title:values.title.trim(),author:values.author.trim(),category:values.category.trim(),image:values.image.trim(),resourceUrl:values.resourceUrl.trim(),description:values.description.trim(),featured:values.featured === 'on',createdAt:new Date().toISOString() }); form.reset(); showMessage(message, 'Material cadastrado no Firestore.', 'success'); await refresh(); }
  catch (error) { showMessage(message, error.message, 'error'); }
  finally { button.disabled = false; }
});

document.querySelector('#seed-button').addEventListener('click', async () => {
  if (!allowed || !confirm('Carregar o catálogo inicial no Firestore? Itens com o mesmo ID serão atualizados.')) return;
  const total = await seedCatalog(); notice.textContent = `${total} materiais enviados ao Firestore.`; await refresh();
});

catalog.addEventListener('click', async (event) => {
  const button = event.target.closest('.delete-item');
  if (!button || !allowed || !confirm('Excluir este material do Firestore?')) return;
  await deleteItem(button.dataset.id); await refresh();
});
