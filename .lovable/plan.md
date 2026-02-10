

# AI-Powered Editorial Studio: Text + Images

## Overview

Transform the current template-based generator into a fully AI-powered system that produces **unique blog posts with AI-generated images**, all displayed together as a complete, ready-to-publish package.

**Two AI integrations:**
- **Lovable AI (Gemini)** for writing the full blog post text
- **Lovable AI Image model (Nano banana)** for generating editorial-quality images

---

## What Changes

### 1. Backend: Edge Function for Post Generation

Create a Supabase Edge Function (`generate-post`) that:
- Receives the user's topic, style, room, focus, and post type
- Calls Lovable AI (google/gemini-3-flash-preview) with a detailed editorial system prompt based on your content guidelines
- Returns a structured JSON response with the full post (title, introduction, sections, conclusion, SEO data, and image prompts)
- Uses tool calling to guarantee structured output

### 2. Backend: Edge Function for Image Generation

Create a second Edge Function (`generate-images`) that:
- Receives the image prompts from the generated post
- Calls Lovable AI image model (google/gemini-2.5-flash-image) to generate images for each prompt
- Returns base64 image URLs for each generated image

### 3. Updated Post Data Model

Add an `images` array to the `GeneratedPost` interface:
- Each image is linked to a specific section of the post
- Stores the generated image URL (base64 data URI)
- Maps image to its placement in the article

### 4. Updated Generation Flow (Index page)

The generation process becomes a two-step pipeline:
1. **Step 1**: Call the `generate-post` edge function to get the AI-written text + image prompts
2. **Step 2**: Call the `generate-images` edge function with the prompts to produce the visuals
3. Display progress ("Writing article..." then "Generating images...")

### 5. Updated Post Display

Modify the Article tab to show images inline with the content:
- Feature image at the top (first generated image)
- Images distributed between sections
- Each image displayed with proper aspect ratio and a subtle editorial frame
- Images are also copyable/downloadable for WordPress use

### 6. New "Images" Tab Enhancement

The existing Images tab upgrades from showing text prompts to showing the **actual generated images** alongside their prompts, with download buttons.

---

## Technical Details

### Edge Function: `supabase/functions/generate-post/index.ts`
- Uses `google/gemini-3-flash-preview` model
- System prompt encodes the full editorial guidelines (style, tone, SEO rules, word count targets)
- Uses tool calling with a JSON schema matching the `GeneratedPost` structure to get reliable structured output
- Handles 429/402 rate limit errors

### Edge Function: `supabase/functions/generate-images/index.ts`
- Uses `google/gemini-2.5-flash-image` model with `modalities: ["image", "text"]`
- Generates 4 images (not all 8 prompts, to balance quality and speed)
- Returns base64 data URIs
- Sequential generation to avoid rate limits

### Frontend Changes
- `src/lib/postGenerator.ts`: Update `GeneratedPost` interface to include `images: { url: string; prompt: string }[]`
- `src/pages/Index.tsx`: Replace `setTimeout` mock with real API calls via `supabase.functions.invoke()`, add multi-step loading states
- `src/components/PostDisplay.tsx`: Render images inline in the Article tab; upgrade Images tab to show actual images with download buttons
- `src/lib/supabase.ts`: Create Supabase client (using env vars)

### Config
- `supabase/config.toml`: Register both edge functions with `verify_jwt = false` (public access)

---

## User Experience

1. User fills in topic and preferences
2. Clicks "Generate Post"
3. Sees progress: "Writing your article..." (10-20 seconds)
4. Then: "Generating images..." (15-30 seconds)
5. Full post appears with images embedded between sections
6. Article tab shows the complete visual post
7. SEO tab shows all metadata
8. Images tab shows all generated images with download buttons
9. "Copy All" copies the text; images can be downloaded individually

