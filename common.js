import { firebaseConfig, firebaseConfigured } from './firebase-config.js';
import { catalogoInicial } from './data.js';

let servicesPromise;

async function services() {
  if (!firebaseConfigured) throw new Error('Firebase ainda não foi configurado.');
  if (!servicesPromise) {
    servicesPromise = Promise.all([
      import('https://www.gstatic.com/firebasejs/13.2.0/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/13.2.0/firebase-auth.js'),
      import('https://www.gstatic.com/firebasejs/13.2.0/firebase-firestore.js')
    ]).then(([appSdk, authSdk, firestoreSdk]) => {
      const app = appSdk.initializeApp(firebaseConfig);
      return { auth: authSdk.getAuth(app), db: firestoreSdk.getFirestore(app), authSdk, firestoreSdk };
    });
  }
  return servicesPromise;
}

export function normalize(value = '') {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

export async function getCatalog({ type = '', category = '', search = '', featured = false } = {}) {
  let items;
  if (firebaseConfigured) {
    try {
      const { db, firestoreSdk } = await services();
      const snapshot = await firestoreSdk.getDocs(firestoreSdk.collection(db, 'items'));
      items = snapshot.docs.map((document) => ({ id: document.id, ...document.data() }));
      // Um banco novo ainda não possui documentos; o catálogo inicial evita uma tela vazia.
      if (!items.length) items = structuredClone(catalogoInicial);
    } catch (error) {
      if (error.code !== 'permission-denied' && error.code !== 'unavailable') throw error;
      console.warn('Firestore indisponível para leitura; usando o catálogo local.', error.code);
      items = structuredClone(catalogoInicial);
    }
  } else {
    items = structuredClone(catalogoInicial);
  }
  const term = normalize(search);
  return items.filter((item) => {
    const haystack = normalize(`${item.title} ${item.author} ${item.category} ${item.description}`);
    return (!type || item.type === type)
      && (!category || normalize(item.category) === normalize(category))
      && (!featured || item.featured)
      && (!term || haystack.includes(term));
  }).sort((a, b) => Number(b.featured) - Number(a.featured) || a.title.localeCompare(b.title, 'pt-BR'));
}

export async function seedCatalog() {
  const { db, firestoreSdk } = await services();
  const batch = firestoreSdk.writeBatch(db);
  catalogoInicial.forEach(({ id, ...item }) => batch.set(firestoreSdk.doc(db, 'items', id), item));
  await batch.commit();
  return catalogoInicial.length;
}

export async function addItem(item) {
  const { db, firestoreSdk } = await services();
  return firestoreSdk.addDoc(firestoreSdk.collection(db, 'items'), item);
}

export async function deleteItem(id) {
  const { db, firestoreSdk } = await services();
  return firestoreSdk.deleteDoc(firestoreSdk.doc(db, 'items', id));
}

export async function registerUser(name, email, password) {
  const { auth, db, authSdk, firestoreSdk } = await services();
  const credential = await authSdk.createUserWithEmailAndPassword(auth, email, password);
  await authSdk.updateProfile(credential.user, { displayName: name });
  await firestoreSdk.setDoc(firestoreSdk.doc(db, 'users', credential.user.uid), {
    name, email, role: 'reader', createdAt: firestoreSdk.serverTimestamp()
  });
  return credential.user;
}

export async function loginUser(email, password) {
  const { auth, authSdk } = await services();
  return (await authSdk.signInWithEmailAndPassword(auth, email, password)).user;
}

export async function logoutUser() {
  const { auth, authSdk } = await services();
  return authSdk.signOut(auth);
}

export async function watchUser(callback) {
  if (!firebaseConfigured) { callback(null); return () => {}; }
  const { auth, authSdk } = await services();
  return authSdk.onAuthStateChanged(auth, callback);
}

export async function requireAdmin() {
  if (!firebaseConfigured) throw new Error('Configure o Firebase antes de acessar o painel.');
  const { auth } = await services();
  await auth.authStateReady();
  if (!auth.currentUser || auth.currentUser.email !== 'bibliotecavirtual164@gmail.com') {
    throw new Error('Entre com a conta bibliotecavirtual164@gmail.com para continuar.');
  }
  return auth.currentUser;
}

export function firebaseStatus() {
  return firebaseConfigured;
}

export function renderCards(container, items, { admin = false } = {}) {
  if (!items.length) {
    container.innerHTML = `<div class="empty-state"><span>⌕</span><h3>Nenhum material encontrado</h3><p>Tente outra palavra ou categoria.</p></div>`;
    return;
  }
  container.innerHTML = items.map((item) => {
    const action = item.resourceUrl
      ? `<a class="button button-small" href="${escapeAttribute(item.resourceUrl)}" target="_blank" rel="noopener">${item.type === 'video' ? 'Assistir' : 'Ler agora'} <span aria-hidden="true">↗</span></a>`
      : `<span class="button button-small button-disabled" title="Material ainda não anexado">Em breve</span>`;
    return `<article class="material-card" data-id="${escapeAttribute(item.id)}">
      <div class="cover-wrap"><img src="${escapeAttribute(item.image)}" alt="Capa de ${escapeAttribute(item.title)}" loading="lazy"><span class="type-chip">${item.type === 'video' ? 'Vídeo' : 'Livro'}</span></div>
      <div class="card-body"><span class="category-label">${escapeHtml(item.category)}</span><h3>${escapeHtml(item.title)}</h3><p class="author">${escapeHtml(item.author)}</p><p class="description">${escapeHtml(item.description || '')}</p>
      <div class="card-actions">${action}${admin ? `<button class="icon-button delete-item" data-id="${escapeAttribute(item.id)}" aria-label="Excluir ${escapeAttribute(item.title)}">Excluir</button>` : ''}</div></div>
    </article>`;
  }).join('');
}

export function setLoading(container, message = 'Carregando acervo...') {
  container.innerHTML = `<div class="loading"><span></span><p>${message}</p></div>`;
}

export function showMessage(element, message, type = 'info') {
  element.textContent = message;
  element.className = `form-message ${type}`;
  element.hidden = false;
}

export function friendlyFirebaseError(error) {
  const messages = {
    'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
    'auth/invalid-email': 'Digite um e-mail válido.',
    'auth/invalid-credential': 'E-mail ou senha incorretos.',
    'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
    'auth/too-many-requests': 'Muitas tentativas. Aguarde um pouco e tente novamente.'
  };
  return messages[error.code] || error.message || 'Não foi possível concluir a operação.';
}

export function initShell() {
  const toggle = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.main-nav');
  toggle?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  document.querySelectorAll('[data-search-form]').forEach((form) => form.addEventListener('submit', (event) => {
    event.preventDefault();
    const query = new FormData(form).get('q')?.toString().trim();
    if (query) window.location.href = `Pesquisa.html?q=${encodeURIComponent(query)}`;
  }));
  const loginLink = document.querySelector('[data-auth-link]');
  watchUser((user) => {
    if (!loginLink) return;
    loginLink.textContent = user ? (user.displayName?.split(' ')[0] || 'Sair') : 'Entrar';
    loginLink.href = user ? '#' : 'Login.html';
    if (user) loginLink.onclick = async (event) => { event.preventDefault(); await logoutUser(); location.reload(); };
  }).catch(() => {});
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>'"]/g, (character) => ({ '&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;' }[character]));
}
const escapeAttribute = escapeHtml;
