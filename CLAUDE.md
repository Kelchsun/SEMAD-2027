# SEMAD 2027

Site de inscrição, painel e certificados de evento. HTML, CSS e JavaScript puros em `public/`, uma função Node na Vercel em `api/index.js` com o código em `server/`, Supabase e Gemini. Sem etapa de build.

Antes de mudar, leia o que se aplica: `docs/PRODUCT.md`, `docs/DESIGN.md`, `docs/SECURITY.md`.

## Conferir

- `npm ci && npm test`: SQL e servidor em um Postgres local, cerca de 2 s.
- `node .claude/skills/verify/check.mjs`: fluxo no navegador, cerca de 17 s, sem chaves e sem rede.

## Armadilhas

- O banco guarda inscrições de pessoas reais e é o mesmo do Ouvidoria Intelligence. Nunca crie, altere ou apague inscrição em produção para testar.
- Site no ar com chat ou inscrição em 503: confira primeiro se o projeto do Supabase está pausado. Não religue sem OK.
- Mudança em `supabase/*.sql` não se aplica sozinha: o dono roda no SQL Editor. O script precisa continuar idempotente.
- Os IDs das atividades existem no SQL, em `server/config.js` e em `public/`. Mudou um, mude todos.

## Como trabalhar aqui

- Responda no idioma do pedido (em geral, português do Brasil), curto, com o resultado primeiro.
- Trabalhe em branch. Nada está no ar antes do merge na `main`: diga isso e termine com o link e a única ação que falta ao dono.
- Publicar, apagar e gravar em produção só com OK explícito. Se a permissão for negada, não tente de novo nem contorne: diga o clique exato que resolve.
- Pedido de revisão vale para todas as telas, em 390 e 1440 px, olhando as capturas. Liste o que conferiu e corrija o que achar além do item citado.
- "Funciona" exige teste de ponta a ponta com a skill `verify`. A tela nunca mostra sucesso sem confirmação do servidor.
- Não invente número, nome ou fato. Se faltar, pergunte ou deixe marcado como pendente.
- Chave ou token colado no chat: não use, não repita, não grave. Peça para revogar.
- Se a tarefa depende de algo que não está neste repositório (robô de mensagens, projetos no computador do dono), diga na primeira resposta e pare.
- Este repositório é público: nada de nome de cliente, telefone ou dado interno.
- Link do X: leia por `https://api.fxtwitter.com/2/thread/<id>`.
