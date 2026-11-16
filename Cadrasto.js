import { firebaseStatus, friendlyFirebaseError, registerUser, showMessage } from './common.js';
const form = document.querySelector('#register-form');
const message = document.querySelector('#form-message');
document.querySelector('#firebase-notice').hidden = firebaseStatus();
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!firebaseStatus()) return showMessage(message, 'Configure o Firebase antes de criar uma conta.', 'error');
  if (form.password.value !== form.confirmPassword.value) return showMessage(message, 'As senhas não coincidem.', 'error');
  const button = form.querySelector('button'); button.disabled = true; button.textContent = 'Criando conta...';
  try { await registerUser(form.name.value.trim(), form.email.value.trim(), form.password.value); showMessage(message, 'Conta criada! Redirecionando...', 'success'); setTimeout(() => location.href = 'index.html', 800); }
  catch (error) { showMessage(message, friendlyFirebaseError(error), 'error'); }
  finally { button.disabled = false; button.textContent = 'Criar conta'; }
});
