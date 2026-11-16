import { getCatalog, initShell, renderCards, setLoading } from './common.js';

initShell();
const books = document.querySelector('#featured-books');
const videos = document.querySelector('#featured-videos');
setLoading(books); setLoading(videos);

try {
  const [bookItems, videoItems, allItems] = await Promise.all([
    getCatalog({ type: 'livro', featured: true }),
    getCatalog({ type: 'video', featured: true }),
    getCatalog()
  ]);
  renderCards(books, bookItems.slice(0, 4));
  renderCards(videos, videoItems.slice(0, 4));
  const icons = { Tecnologia:'⌘', Literatura:'✦', Ciências:'⚗', Matemática:'∑', História:'⌛', Educação:'✎', Geografia:'◎', Português:'Aa', Administração:'▣' };
  const counts = allItems.reduce((map, item) => map.set(item.category, (map.get(item.category) || 0) + 1), new Map());
  document.querySelector('#home-categories').innerHTML = [...counts.entries()].slice(0, 8).map(([name, total]) => `<a class="category-card" href="Pesquisa.html?category=${encodeURIComponent(name)}"><span class="category-icon">${icons[name] || '•'}</span><span><h3>${name}</h3><p>${total} ${total === 1 ? 'material' : 'materiais'}</p></span></a>`).join('');
} catch (error) {
  books.innerHTML = videos.innerHTML = `<div class="empty-state"><h3>Não foi possível carregar o acervo</h3><p>${error.message}</p></div>`;
}
