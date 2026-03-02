import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

async function generateSingleImage(
  prompt: string,
  format: string,
  apiKey: string
): Promise<{ url: string; prompt: string; format: string } | null> {
  const formatInstruction =
    format === "16:9"
      ? "Wide 16:9 landscape horizontal composition, cinematic framing, panoramic blog header image."
      : "Tall 2:3 portrait vertical composition, Pinterest-optimized format, visually striking vertical framing.";

  try {
    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-pro-image-preview",
          messages: [
            {
              role: "user",
              content: `Generate a high-quality editorial interior design photograph: ${prompt}. ${formatInstruction} Ultra high resolution, professional photography, magazine-quality lighting and composition.`,
            },
          ],
          modalities: ["image", "text"],
        }),
      }
    );

    if (response.status === 429) {
      console.warn("Rate limited, waiting 5s and retrying...");
      await new Promise((r) => setTimeout(r, 5000));
      const retry = await fetch(
        "https://ai.gateway.lovable.dev/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-3-pro-image-preview",
            messages: [
              {
                role: "user",
                content: `Generate a high-quality editorial interior design photograph: ${prompt}. ${formatInstruction} Ultra high resolution, professional photography, magazine-quality lighting and composition.`,
              },
            ],
            modalities: ["image", "text"],
          }),
        }
      );
      if (retry.ok) {
        const data = await retry.json();
        const url = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
        if (url) return { url, prompt, format };
      }
      return null;
    }

    if (!response.ok) {
      const body = await response.text();
      console.error("Image error:", response.status, body);
      return null;
    }

    const data = await response.json();
    const url = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;
    return url ? { url, prompt, format } : null;
  } catch (err) {
    console.error("Image gen error:", err);
    return null;
  }
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const prompts = body.prompts as string[];
    const formats = (body.formats as string[]) || [];
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Process up to 3 prompts per call (frontend sends batches)
    const allPrompts = prompts.slice(0, 3);
    const images: { url: string; prompt: string; format: string }[] = [];

    for (let i = 0; i < allPrompts.length; i++) {
      const format = formats[i] || "2:3";
      console.log(`Generating image ${i + 1}/${allPrompts.length}...`);
      const result = await generateSingleImage(allPrompts[i], format, LOVABLE_API_KEY);
      if (result) images.push(result);

      // 2s delay between images to avoid rate limits
      if (i < allPrompts.length - 1) {
        await new Promise((r) => setTimeout(r, 2000));
      }
    }
    console.log(`Done: ${images.length}/${allPrompts.length} images generated.`);

    return new Response(JSON.stringify({ images }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-images error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
