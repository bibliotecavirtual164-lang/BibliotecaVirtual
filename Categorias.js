import { getCatalog, initShell } from './common.js';
initShell();
const grid = document.querySelector('#categories-grid');
const icons = { Tecnologia:'⌘', Literatura:'✦', Ciências:'⚗', Matemática:'∑', História:'⌛', Educação:'✎', Geografia:'◎', Português:'Aa', Administração:'▣' };
try {
  const items = await getCatalog();
  const counts = items.reduce((map, item) => map.set(item.category, (map.get(item.category) || 0) + 1), new Map());
  grid.innerHTML = [...counts.entries()].sort().map(([name, total]) => `<a class="category-card" href="Pesquisa.html?category=${encodeURIComponent(name)}"><span class="category-icon">${icons[name] || '•'}</span><span><h3>${name}</h3><p>${total} ${total === 1 ? 'material' : 'materiais'} no acervo</p></span></a>`).join('');
} catch (error) { grid.innerHTML = `<div class="empty-state"><h3>Não foi possível carregar</h3><p>${error.message}</p></div>`; }
