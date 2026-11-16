// Cole aqui os dados de Firebase Console > Configurações do projeto > Seus apps.
// Use somente a configuração pública do app web, nunca uma chave de conta de serviço.
export const firebaseConfig = {
  apiKey: 'AIzaSyDA-KlwlI8PhIK71aAcR5eyMImNqWK9bCA',
  authDomain: 'bibliotecavirtual-40c4f.firebaseapp.com',
  projectId: 'bibliotecavirtual-40c4f',
  storageBucket: 'bibliotecavirtual-40c4f.firebasestorage.app',
  messagingSenderId: '293320464691',
  appId: '1:293320464691:web:295d902d9360ec4f7b4646'
};

export const firebaseConfigured = !Object.values(firebaseConfig).some((value) =>
  value.startsWith('COLE_') || value.startsWith('SEU_')
);
