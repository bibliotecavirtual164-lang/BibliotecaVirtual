import { firebaseStatus, friendlyFirebaseError, loginUser, showMessage } from './common.js';
const form = document.querySelector('#login-form');
const message = document.querySelector('#form-message');
document.querySelector('#firebase-notice').hidden = firebaseStatus();
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!firebaseStatus()) return showMessage(message, 'Configure o Firebase antes de entrar.', 'error');
  const button = form.querySelector('button'); button.disabled = true; button.textContent = 'Entrando...';
  try { await loginUser(form.email.value, form.password.value); location.href = form.email.value.toLowerCase() === 'bibliotecavirtual164@gmail.com' ? 'Admin.html' : 'index.html'; }
  catch (error) { showMessage(message, friendlyFirebaseError(error), 'error'); }
  finally { button.disabled = false; button.textContent = 'Entrar'; }
});
