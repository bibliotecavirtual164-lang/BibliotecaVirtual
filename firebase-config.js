// Cole aqui os dados de Firebase Console > Configurações do projeto > Seus apps.
// Use somente a configuração pública do app web, nunca uma chave de conta de serviço.
export const firebaseConfig = {
  apiKey: 'AIzaSyAuLXhHyxcJuQmukozYq69OLRZGIeprYHQ',
  authDomain: 'testex-fff0a.firebaseapp.com',
  databaseURL: 'https://testex-fff0a-default-rtdb.firebaseio.com',
  projectId: 'testex-fff0a',
  storageBucket: 'testex-fff0a.firebasestorage.app',
  messagingSenderId: '950729571992',
  appId: '1:950729571992:web:9929eddb7e3379d71a5aed'
};

export const firebaseConfigured = !Object.values(firebaseConfig).some((value) =>
  value.startsWith('COLE_') || value.startsWith('SEU_')
);
