# Como Limpar o Token de Autenticação

Se você estiver recebendo erros 401 (não autorizado) após reiniciar os serviços, pode ser necessário limpar o token antigo do localStorage.

## Método 1: Via DevTools do Navegador

1. Abra o aplicativo no navegador
2. Pressione `F12` para abrir o DevTools
3. Vá para a aba **Application** (ou **Aplicativo**)
4. No menu lateral, expanda **Local Storage**
5. Clique no domínio do seu site (ex: `http://localhost:3000`)
6. Procure pela chave `idal-auth`
7. Clique com o botão direito na chave e selecione **Delete** (ou pressione `Delete`)
8. Recarregue a página (`F5` ou `Ctrl+R`)
9. Faça login novamente

## Método 2: Via Console do Navegador

1. Abra o DevTools (`F12`)
2. Vá para a aba **Console**
3. Digite o seguinte comando e pressione Enter:

```javascript
localStorage.removeItem('idal-auth')
```

4. Recarregue a página
5. Faça login novamente

## Método 3: Limpar Todo o LocalStorage

Se quiser limpar todo o localStorage (útil para resetar completamente):

```javascript
localStorage.clear()
```

**Nota:** Isso removerá todos os dados salvos no localStorage, não apenas o token de autenticação.
