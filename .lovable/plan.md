
# Auto-Save, Mais Imagens e Modelo Pro para Imagens

## Resumo

Tres mudancas principais no Editorial Studio:

1. **Auto-save**: Posts salvos automaticamente no banco de dados apos a geracao completa -- sem botao manual
2. **8 imagens em vez de 4**: Todas as prompts de imagem serao usadas, com formatos otimizados (16:9 para header, 2:3 para Pinterest)
3. **Modelo de IA mais poderoso**: Trocar de `google/gemini-2.5-flash-image` para `google/gemini-3-pro-image-preview` para imagens de qualidade superior

---

## O Que Muda

### 1. Edge Function `generate-images` (reescrita)

- **Modelo**: Trocar para `google/gemini-3-pro-image-preview` (melhor qualidade, mais detalhes)
- **Quantidade**: Gerar todas as 8 imagens (remover o `.slice(0, 4)`)
- **Formatos**:
  - Imagem 1 (index 0): prompt inclui instrucao para "wide 16:9 landscape horizontal composition"
  - Imagens 2-8 (index 1+): prompt inclui instrucao para "tall 2:3 portrait vertical Pinterest-optimized composition"
- **Resposta**: Cada imagem retorna `{ url, prompt, format }` onde format e `"16:9"` ou `"2:3"`
- **Rate limits**: Aumentar delay entre requests para 2s (modelo pro e mais lento)

### 2. Auto-Save no `Index.tsx`

- Remover o botao "Salvar Post" manual e o estado `saving`
- Apos `setPhase("done")`, chamar automaticamente `supabase.functions.invoke("save-post")`
- Mostrar toast "Post salvo automaticamente!" com link para a pagina do post salvo
- Se o auto-save falhar, mostrar toast de erro mas manter o post visivel

### 3. Prompts contextuais para imagens

- Atualizar o prompt de cada imagem para incluir contexto do conteudo da secao correspondente
- Passar os titulos das secoes junto com os prompts de imagem para que as fotos reflitam o conteudo real do artigo

### 4. PostDisplay com formatos corretos

- **Feature image** (primeira): renderizada com `aspect-ratio: 16/9` e `object-cover` -- formato panoramico de blog
- **Section images** (seguintes): renderizadas com `aspect-ratio: 2/3`, `max-w-sm`, centralizadas -- formato vertical Pinterest
- Na aba Images, mostrar label do formato ("16:9 Blog" ou "2:3 Pinterest") em cada imagem

### 5. Interface `GeneratedPost`

- Atualizar o tipo de `images` para `{ url: string; prompt: string; format?: string }[]`

---

## Detalhes Tecnicos

### Arquivos modificados:

| Arquivo | Mudanca |
|---|---|
| `supabase/functions/generate-images/index.ts` | Modelo pro, 8 imagens, formatos 16:9/2:3, delay 2s |
| `src/pages/Index.tsx` | Auto-save apos geracao, remover botao salvar |
| `src/components/PostDisplay.tsx` | Aspect ratios corretos, labels de formato |
| `src/lib/postGenerator.ts` | Tipo `format` na interface de imagens |

### Fluxo atualizado:

1. Usuario preenche formulario e clica "Generate Post"
2. "Writing your article..." -- chama `generate-post`
3. Texto aparece, muda para "Generating images..."
4. Chama `generate-images` com 8 prompts + modelo pro
5. Imagens aparecem no post
6. Auto-save: chama `save-post` automaticamente
7. Toast: "Post salvo automaticamente!" com link

### Nota sobre performance:

O modelo `google/gemini-3-pro-image-preview` produz imagens de qualidade significativamente superior mas e mais lento (~5-8s por imagem vs ~2-3s). Com 8 imagens, a geracao total pode levar 40-60 segundos. O usuario vera o texto imediatamente e as imagens aparecerao quando prontas.
