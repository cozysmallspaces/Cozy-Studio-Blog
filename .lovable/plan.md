

# Geracao Dinamica de Imagens (Quantidade Adaptativa)

## Problema Atual
A edge function `generate-images` esta limitada a 3 imagens fixas (`.slice(0, 3)`). Para posts tipo lista ("10 ideias para quarto cozy"), precisamos de 1 imagem de capa + 1 por item = ~11 imagens.

## Solucao

### 1. Edge Function `generate-images` -- Processamento Sequencial Robusto

- **Remover o `.slice(0, 3)`** -- aceitar todos os prompts que vierem
- Processar **uma imagem de cada vez** (sequencial) para evitar timeouts e rate limits
- Adicionar **delay de 3 segundos** entre cada geracao para dar margem ao modelo Pro
- Se uma imagem falhar (mesmo apos retry), **continuar com as proximas** em vez de parar
- Manter logica de retry existente para erro 429
- Formato: primeira imagem = 16:9 (capa), restantes = 2:3 (Pinterest)

### 2. Edge Function `generate-post` -- Mais Prompts de Imagem

- Atualizar o system prompt e a descricao do campo `imagePrompts` para instruir a IA a gerar **1 prompt de imagem por secao/item do post + 1 para capa**
- Para posts tipo lista com N itens, deve gerar N+1 prompts
- Para posts normais com 5-6 secoes, deve gerar 6-7 prompts
- Mudar a descricao de "6-8 editorial image prompts" para "One cover image prompt + one image prompt per section or list item (match the content closely)"

### 3. Frontend `Index.tsx` -- Progresso Visual

- Mostrar contador de imagens durante a geracao: "Generating images... (3/10)"
- Para isso, mudar a abordagem: em vez de uma unica chamada com todos os prompts, chamar a edge function **em lotes de 1** do frontend, atualizando o estado a cada imagem recebida
- Alternativa mais simples: manter chamada unica mas mostrar apenas "Generating X images..." onde X e o total de prompts

### Abordagem Escolhida (Simples e Robusta)

Manter **uma unica chamada** a edge function com todos os prompts. A funcao processa sequencialmente com delays. O frontend mostra o numero total de imagens esperadas. Quando a resposta chega, todas as imagens aparecem de uma vez.

---

## Detalhes Tecnicos

### Arquivos a modificar:

| Arquivo | Mudanca |
|---|---|
| `supabase/functions/generate-images/index.ts` | Remover slice, delay 3s entre imagens, continuar em caso de falha |
| `supabase/functions/generate-post/index.ts` | Atualizar instrucoes de imagePrompts para quantidade dinamica |
| `src/pages/Index.tsx` | Mostrar quantidade de imagens esperadas no loading |

### Fluxo:

1. IA gera post com N secoes/itens
2. IA gera N+1 prompts de imagem (1 capa + 1 por secao)
3. Edge function recebe todos os prompts, processa um a um com 3s de delay
4. Se uma falhar, pula e continua
5. Retorna todas as imagens geradas com sucesso

### Nota sobre timeout:

Com 11 imagens a ~8s cada + 3s delay = ~121 segundos. Edge functions tem timeout de 150s. Para 11 imagens esta no limite. Se necessario, podemos limitar a um maximo de 10 imagens para seguranca.

