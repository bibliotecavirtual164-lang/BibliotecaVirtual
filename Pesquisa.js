import { getCatalog, initShell, renderCards, setLoading } from './common.js';
initShell();
const form = document.querySelector('#search-form');
const input = document.querySelector('#catalog-search');
const type = document.querySelector('#type-filter');
const grid = document.querySelector('#catalog-grid');
const meta = document.querySelector('#results-meta');
const params = new URLSearchParams(location.search);
input.value = params.get('q') || '';
type.value = params.get('type') || '';

async function search() {
  setLoading(grid, 'Pesquisando no acervo...');
  try {
    const items = await getCatalog({ search: input.value, type: type.value, category: params.get('category') || '' });
    meta.textContent = `${items.length} ${items.length === 1 ? 'resultado encontrado' : 'resultados encontrados'}${input.value ? ` para “${input.value}”` : ''}`;
    renderCards(grid, items);
  } catch (error) { grid.innerHTML = `<div class="empty-state"><h3>Erro na pesquisa</h3><p>${error.message}</p></div>`; }
}
form.addEventListener('submit', (event) => { event.preventDefault(); const url = new URL(location.href); url.searchParams.set('q', input.value); url.searchParams.set('type', type.value); history.replaceState({}, '', url); search(); });
search();
