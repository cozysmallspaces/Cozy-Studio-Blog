import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { prompts } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    // Generate up to 4 images sequentially to avoid rate limits
    const selectedPrompts = (prompts as string[]).slice(0, 4);
    const images: { url: string; prompt: string }[] = [];

    for (const prompt of selectedPrompts) {
      try {
        const response = await fetch(
          "https://ai.gateway.lovable.dev/v1/chat/completions",
          {
            method: "POST",
            headers: {
              Authorization: `Bearer ${LOVABLE_API_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "google/gemini-2.5-flash-image",
              messages: [
                {
                  role: "user",
                  content: `Generate a high-quality editorial interior design photograph: ${prompt}. Ultra high resolution, professional photography, 16:9 aspect ratio.`,
                },
              ],
              modalities: ["image", "text"],
            }),
          }
        );

        if (response.status === 429) {
          console.warn("Rate limited on image generation, waiting 3s...");
          await new Promise((r) => setTimeout(r, 3000));
          // Skip this image
          continue;
        }

        if (response.status === 402) {
          return new Response(
            JSON.stringify({
              error: "AI credits exhausted. Please add credits in Settings > Workspace > Usage.",
              images,
            }),
            { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }

        if (!response.ok) {
          const body = await response.text();
          console.error("Image generation error:", response.status, body);
          continue;
        }

        const data = await response.json();
        const imageUrl =
          data.choices?.[0]?.message?.images?.[0]?.image_url?.url;

        if (imageUrl) {
          images.push({ url: imageUrl, prompt });
        }

        // Small delay between requests to avoid rate limits
        await new Promise((r) => setTimeout(r, 1000));
      } catch (imgError) {
        console.error("Error generating single image:", imgError);
        continue;
      }
    }

    return new Response(JSON.stringify({ images }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-images error:", e);
    return new Response(
      JSON.stringify({
        error: e instanceof Error ? e.message : "Unknown error",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
