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

    // Generate all images (up to 8) with Pro model
    const allPrompts = prompts as string[];
    const images: { url: string; prompt: string; format: string }[] = [];

    for (let i = 0; i < allPrompts.length; i++) {
      const prompt = allPrompts[i];
      const isFirst = i === 0;
      const format = isFirst ? "16:9" : "2:3";
      const formatInstruction = isFirst
        ? "Wide 16:9 landscape horizontal composition, cinematic framing, panoramic blog header image."
        : "Tall 2:3 portrait vertical composition, Pinterest-optimized format, visually striking vertical framing.";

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
          console.warn("Rate limited on image generation, waiting 5s...");
          await new Promise((r) => setTimeout(r, 5000));
          // Retry once
          const retry = await fetch(
            "https://ai.gateway.lovable.dev/v1/chat/completions",
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${LOVABLE_API_KEY}`,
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
            const retryData = await retry.json();
            const retryUrl = retryData.choices?.[0]?.message?.images?.[0]?.image_url?.url;
            if (retryUrl) images.push({ url: retryUrl, prompt, format });
          }
          await new Promise((r) => setTimeout(r, 2000));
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
        const imageUrl = data.choices?.[0]?.message?.images?.[0]?.image_url?.url;

        if (imageUrl) {
          images.push({ url: imageUrl, prompt, format });
        }

        // 2s delay between requests for Pro model
        await new Promise((r) => setTimeout(r, 2000));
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
