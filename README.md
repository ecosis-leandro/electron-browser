# electron-browser

Projeto em Electron que fornece um browser simples com opção para ativar/desativar bypass de headers de proteção a iframes:

- `X-Frame-Options`
- Diretiva `frame-ancestors` do `Content-Security-Policy`

## Como executar

```bash
npm install
npm start
```

## Como funciona o bypass

Quando ativado, o app intercepta os headers de resposta via `session.webRequest.onHeadersReceived` e:

1. Remove `X-Frame-Options`.
2. Remove a diretiva `frame-ancestors` do header `Content-Security-Policy`.

> Aviso: isso reduz proteções de segurança e deve ser usado apenas em ambiente controlado para testes/desenvolvimento.
