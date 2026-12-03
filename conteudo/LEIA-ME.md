# Textos novos do blog

Textos enviados pela equipe, guardados aqui como chegaram, para entrar no blog na ordem pedida.

| Ordem | Arquivo | Situação |
|---|---|---|
| 1 | `texto-da-soninha.md` | **Lugar reservado.** O texto da Sonia Bonduki ainda não chegou. |
| 2 | `a-imunologia-em-transformacao.md` | Texto da Maria Cristina (30/11/2026), sem alterações. Entra depois do da Soninha. |

## Como levar ao blog

    npm run textos            # cria os dois como RASCUNHO no banco configurado
    npm run textos -- --ver   # só mostra o que faria, sem gravar

O script não publica nada e não repete um texto que já exista (confere pelo endereço).
Depois, no painel (/admin → Posts), revise, escolha capa e categoria e publique: primeiro
o da Soninha, depois o da Maria Cristina.

Em produção, o banco é o Supabase: rode o script com as variáveis de produção só com a
aprovação do Pedro. Também dá para colar o texto direto no editor do painel.
