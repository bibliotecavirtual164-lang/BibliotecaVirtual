import { getCatalog, initShell, renderCards, setLoading } from './common.js';
initShell();
const grid = document.querySelector('#catalog-grid');
const input = document.querySelector('#catalog-search');
const select = document.querySelector('#category-filter');
const meta = document.querySelector('#results-meta');
const categoryFromUrl = new URLSearchParams(location.search).get('category') || '';
let all = [];

async function load() {
  setLoading(grid);
  all = await getCatalog({ type: 'livro' });
  [...new Set(all.map((item) => item.category))].sort().forEach((category) => select.add(new Option(category, category)));
  select.value = categoryFromUrl;
  filter();
}
function filter() {
  const term = input.value.toLocaleLowerCase('pt-BR');
  const items = all.filter((item) => (!select.value || item.category === select.value) && `${item.title} ${item.author} ${item.description}`.toLocaleLowerCase('pt-BR').includes(term));
  meta.textContent = `${items.length} ${items.length === 1 ? 'livro encontrado' : 'livros encontrados'}`;
  renderCards(grid, items);
}
input.addEventListener('input', filter); select.addEventListener('change', filter);
load().catch((error) => grid.innerHTML = `<div class="empty-state"><h3>Erro ao carregar</h3><p>${error.message}</p></div>`);
