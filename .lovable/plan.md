

# Upgrade do Modelo de Geração de Texto

## Problema
O modelo atual (`google/gemini-2.5-pro`) está a produzir textos densos e pouco naturais, mesmo com as instruções de estilo atualizadas no prompt. Trocar para um modelo com melhor capacidade de escrita criativa pode resolver isto diretamente.

## Solução

### Trocar o modelo para `openai/gpt-5`

O GPT-5 é reconhecido pela sua escrita mais natural, fluida e com melhor variação de ritmo -- exatamente o que precisamos para conteúdo editorial humanizado. O Gemini 2.5 Pro é excelente para raciocínio e dados estruturados, mas tende a produzir blocos de texto mais densos e uniformes.

### Reforçar o prompt com instruções anti-densidade

Além da troca de modelo, adicionar instruções mais assertivas ao system prompt:
- "NEVER write paragraphs longer than 3 sentences"
- "After every 2-3 paragraphs, insert a one-sentence transitional thought or rhetorical question"
- "Write as if each paragraph is a breath -- short, vivid, then move on"
- "Avoid academic or explanatory tone -- prefer storytelling and sensory imagery"

### Arquivo a modificar

| Arquivo | Mudança |
|---|---|
| `supabase/functions/generate-post/index.ts` | Trocar modelo de `google/gemini-2.5-pro` para `openai/gpt-5` + reforçar instruções de estilo no prompt |

Nenhuma outra mudança necessária -- o formato de resposta (tool calling) é compatível com ambos os modelos.

