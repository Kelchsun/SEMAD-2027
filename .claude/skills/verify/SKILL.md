---
name: verify
description: Confere o site da SEMAD 2027 de ponta a ponta no navegador (inscrição, chat, login, presença, certificado, revogação, celular). Use depois de mudar public/, server/, api/ ou supabase/, e antes de dizer que uma mudança está pronta.
---

# Verificar a SEMAD 2027

1. `npm ci`, se `node_modules` não existir.
2. `npm test`: servidor, SQL e permissões.
3. `node .claude/skills/verify/check.mjs`: abre o site num navegador e percorre inscrição, chat, login, presença e certificado.
4. Olhe as capturas de tela que o script salva (o caminho sai no fim). Teste verde não garante que a tela está bonita.
5. Exercite o que você mudou. O script cobre só o fluxo principal. Rode `node .claude/skills/verify/check.mjs --servir`, abra o endereço e tente quebrar a mudança: campo vazio, nome com acento, clique duplo, 390 px de largura. O login de teste aparece no terminal.
6. Mudou um fluxo principal? Atualize o `check.mjs` no mesmo commit.

O script roda o `server/local.js` real e o SQL de `supabase/` num PostgreSQL em memória (PGlite). O login do Supabase e o Gemini são simulados. Nada sai do computador e nenhuma chave é necessária. Por isso ele não prova que as variáveis da Vercel, os rewrites do `vercel.json`, o login real ou a cota do Gemini funcionam.

Requer o Playwright com Chromium. Se faltar: `npm i --no-save playwright && npx playwright install chromium`.

**Nunca teste inscrição, presença ou certificado no site publicado nem no Supabase de produção.** Lá estão inscrições de pessoas reais.

Ao relatar, diga o que passou, o que falhou (com a mensagem) e o que não foi testado.
