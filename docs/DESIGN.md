# Princípios de design

Os valores em uso ficam no `<style>` de `public/index.html` (página pública) e em `public/style.css` (painel, login e certificado). Se este arquivo e o código discordarem, confira com o dono do projeto antes de mudar.

## Identidade

- Fonte Manrope servida pelo próprio site (`public/manrope.woff2`, licença OFL ao lado).
- Página pública: Manrope, sem fotos, hero tipográfico e seções que alternam preto, branco e cinza claro `--bg` #f5f5f7.
- Azul `--r` #3366ff é a cor de ação. O degradê ciano, azul e violeta (`--r3`, `--r`, `--r2`) é destaque pontual.
- O azul é proposital: diferencia a SEMAD do Ouvidoria Intelligence, que é vermelho. Não volte para o vermelho.
- Painel e certificado usam #1b4de3. A variável ainda se chama `--red`, herança da paleta antiga.

## Regras

- **O celular tem a mesma experiência do computador.** Não esconda conteúdo nem função em tela pequena. Sem rolagem lateral em 390 px.
- Toda interação que depende do mouse tem equivalente no toque e no teclado.
- Foco visível, rótulo em todo campo e erro escrito junto do campo.
- Animação desligada com `prefers-reduced-motion`.
- Botão principal em pílula, uma ação principal por bloco. Leva à inscrição.
- Textos em português do Brasil, frases curtas. Erro diz o que aconteceu e o que fazer.
- O painel é ferramenta de trabalho: denso, claro e sem enfeite.
- O certificado precisa imprimir bem em A4 paisagem.
- Nada de script no HTML: a política de segurança (CSP) só aceita arquivos do próprio site. Imagens também são do site ou `data:`.
- Sem etapa de build nem biblioteca de interface.
