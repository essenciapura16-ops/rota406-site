# Site Rota 406 Multimotos

React + Vite + Motion. Base amarela com a paleta da logo.

## Rodar

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # gera a pasta dist/ para publicar
```

## Editar conteúdo

- **Contato, endereço, horários:** `src/data/loja.js`
- **Estoque (motos, preços, FIPE, fotos):** `src/data/estoque.js`
  - Fotos: coloque em `public/motos/` (de preferência `.webp`, 1200x900) e preencha `foto: '/motos/arquivo.webp'`.
  - `preco: null` mostra "Consulte".

## Segurança

- CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy e Permissions-Policy em `vercel.json` (Vercel) e `public/_headers` (Netlify/Cloudflare Pages). No build também entra uma tag meta de CSP.
- Sem backend e sem armazenamento de dados: o formulário valida e limpa os campos e só abre o WhatsApp (com consentimento LGPD e honeypot anti-bot).
- Links externos com `rel="noopener noreferrer"`; mapa do Google só carrega após clique.
- Animações respeitam `prefers-reduced-motion`.
