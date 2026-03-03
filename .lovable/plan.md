

# Plano: Texto Dinâmico + Imagens Adaptativas

## Mudanças no System Prompt (`supabase/functions/generate-post/index.ts`)

### 1. Imagens — Tornar totalmente dinâmico
Remover a regra fixa de "exactly 5 sections" e substituir por instruções adaptativas:

```
Image prompts:
- Generate 1 cover image prompt (wide cinematic shot) PLUS 1 prompt per content section or list item
- The number of sections/items is determined by the topic — use as many as the content naturally requires
- Each prompt must closely match its specific section/item content
- Describe: environment, style, lighting, visual mood
```

### 2. Estilo de escrita — Mais dinâmico e humanizado
Atualizar as instruções de estilo para produzir texto menos denso e mais envolvente, sem reduzir a contagem de palavras:

- Parágrafos mais curtos (2-3 frases no máximo)
- Intercalar perguntas retóricas ao leitor ("Ever walked into a room and felt instantly at ease?")
- Usar listas curtas inline quando fizer sentido (sem bullets excessivos)
- Variar entre tom conversacional e editorial — como se estivesse a contar uma história a um amigo que adora design
- Incluir transições naturais entre seções (não saltar de tema abruptamente)
- Manter 1.200-1.800 palavras — distribuir melhor em vez de blocos longos

### Arquivos a modificar

| Arquivo | Mudança |
|---|---|
| `supabase/functions/generate-post/index.ts` | Atualizar system prompt (estilo de escrita + regras de imagem) |

Nenhuma mudança no frontend ou na edge function de imagens — já processam qualquer quantidade dinamicamente.

