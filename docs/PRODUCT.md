# Princípios de produto

Site da Semana Acadêmica de Administração da UFRRJ, de 15 a 19 de março de 2027. Informa, recebe inscrições e permite que a organização confira presenças e emita certificados.

## Para quem

- Participante: quer entender o evento e se inscrever, muitas vezes pelo celular.
- Organização: confere presença por palestra e emite certificados, sem precisar programar.

## Princípios

1. **Só afirmar o que a organização confirmou.** Local, formato, horários, palestrantes e custo aparecem como "a confirmar" até haver confirmação. Vale para a página e para o assistente.
2. **Sucesso só depois de gravar.** O comprovante aparece quando o banco confirma. Em falha, os dados continuam no formulário.
3. **Inscrição não é presença.** Certificado exige presença conferida por palestra e condições (horas e responsável) confirmadas.
4. **Tirar a presença revoga o certificado**, depois de um aviso claro.
5. **Uma inscrição por e-mail.** A repetida não altera a original.
6. **Pedir o mínimo.** Sem CPF, pagamento ou conta para o participante. Curso, instituição e temas são opcionais.
7. **O essencial não depende de extras.** Sem Gemini, a inscrição funciona. Sem Resend, o certificado sai em PDF.
8. **O assistente só informa.** Não consulta cadastros, não emite certificado e não executa ações.

## Pendências antes de abrir ao público

- Responsável pelos dados e prazo de retenção em `CONFIG.privacidade` (`public/base.js`).
- Local, horários, palestrantes e regras de certificação.

## Onde mudar a programação

Quatro lugares precisam combinar: `CONFIG.dias` em `public/base.js`, `public/config.js`, `server/config.js` e `supabase/01-schema.sql`. Mantenha os IDs (`dia15-1` etc.): as presenças apontam para eles.
