# Modelo de ameaças

Este site guarda dados de pessoas reais. Na dúvida entre conveniência e proteção das inscrições, escolha a proteção.

## O que proteger, em ordem

1. **As inscrições**: nome, e-mail, perfil, curso, instituição e presenças.
2. **A validade dos certificados.** Ninguém emite para si nem para quem faltou.
3. **O acesso ao painel** e as chaves `SUPABASE_SECRET_KEY`, `GEMINI_API_KEY` e `RESEND_API_KEY`.
4. **A disponibilidade da inscrição** e a cota do Gemini.

## De quem

- Curioso ou robô que tenta listar inscritos, encher o formulário ou gastar a cota.
- Outro site que tenta usar a sessão de um administrador.
- Pessoa que tenta obter certificado sem presença.
- Mensagem no chat que tenta fazer o assistente inventar ou revelar algo.

## Regras que não mudam

- RLS ligado em todas as tabelas `semad_`, sem acesso de `anon` e `authenticated`. Não desative nem crie política pública para contornar um erro.
- Só o servidor usa a chave secreta. Nenhuma chave no HTML, no repositório ou em log.
- Toda rota `/api/admin/` passa por `authenticate`, que confere a sessão no Supabase e o e-mail em `ADMIN_EMAILS`.
- Todo POST exige a origem de `SITE_URL` e JSON. Cookies de sessão são HttpOnly, SameSite=Lax e Secure em HTTPS.
- Presença e condições são conferidas dentro do banco (`semad_issue`), não só na tela.
- Repetir a inscrição só devolve o código a quem tem a chave aleatória do formulário original. Saber o e-mail não basta.
- Limites de tentativa ficam no banco e guardam o IP só como HMAC.
- O Gemini nunca recebe cadastros e não tem ferramentas.
- Dado de participante é escapado antes de virar HTML (`esc` no painel, `enc` no servidor).
- Erro para o usuário não traz detalhe interno.
- Ação administrativa que altera dados entra em `semad_audit`.

## Riscos aceitos

- Quem tem o link de um certificado vê o nome, a atividade e o código. É o que permite conferir a autenticidade. O código é aleatório e a página pede para não ser indexada.
- A resposta de e-mail duplicado revela que aquele e-mail está inscrito. O limite de tentativas reduz a consulta em massa. São 60 envios por minuto por IP, escolha consciente: o Wi-Fi do campus e as operadoras de celular põem muita gente no mesmo IP, e um limite baixo barrava uma turma inteira.
- O texto digitado no chat vai para o Google. O aviso pede para não informar dados pessoais.
- Endereços de Preview não gravam no backend de produção. É proposital.

## Não testar em produção

Teste com `npm test` e a skill `verify`, que usam um banco em memória. Nunca crie, altere ou apague inscrições no Supabase real para testar.
