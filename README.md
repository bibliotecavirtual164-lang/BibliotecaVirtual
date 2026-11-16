# Biblioteca Virtual

Site responsivo de biblioteca com pesquisa, filtros, catálogo de livros e vídeos, cadastro/login e painel administrativo. Os dados persistentes usam **Firebase Cloud Firestore** e as contas usam **Firebase Authentication**.

## Executar localmente

Requer Node.js 18 ou superior.

```powershell
npm start
```

Depois acesse `http://localhost:3000`.

Enquanto o Firebase não estiver configurado, o catálogo abre em modo de demonstração usando `data.js`. Login, cadastro e alterações administrativas ficam desativados para evitar a falsa impressão de persistência.

## Conectar ao Firebase

1. Crie ou abra um projeto no [Firebase Console](https://console.firebase.google.com/).
2. Registre um app Web nas configurações do projeto.
3. Copie o objeto `firebaseConfig` para `firebase-config.js`.
4. Em **Authentication > Sign-in method**, habilite **E-mail/senha**.
5. Em **Firestore Database**, crie o banco.
6. Publique o conteúdo de `firestore.rules` na aba **Regras** do Firestore.
7. Cadastre ou crie no Firebase Authentication a conta `bibliotecavirtual164@gmail.com`.
8. Entre com a conta administrativa, abra `Admin.html` e clique em **Carregar catálogo inicial**.

## Estrutura do Firestore

- `items`: documentos do catálogo (`type`, `title`, `author`, `category`, `image`, `resourceUrl`, `description`, `featured`).
- `users`: perfil público mínimo de cada usuário (`name`, `email`, `role`, `createdAt`).

As senhas são gerenciadas pelo Firebase Authentication e nunca são gravadas no Firestore.

## Verificação

```powershell
npm run check
```
