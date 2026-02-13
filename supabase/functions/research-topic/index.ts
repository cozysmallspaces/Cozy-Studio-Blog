import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const RESEARCH_PROMPT = `You are a home decor and interior design trend researcher. Your job is to provide current, accurate, and useful research context for a blog writer.

Given a topic, style, room type, and focus area, provide:
1. Current design trends related to this topic (what's popular now, emerging styles)
2. Expert tips and insights from the interior design industry
3. Specific product categories, materials, or techniques that are trending
4. Statistical or factual data points that could enrich an article (average costs, popular dimensions, industry standards)
5. Common mistakes people make and how to avoid them
6. Seasonal considerations if relevant

Be specific and factual. Provide real brand names, real design movements, real measurements and standards. Do NOT make up statistics — only include data points you're confident about.

Your response should be dense with useful information, organized clearly, and ready to be used as research context for a premium editorial writer.`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { topic, style, room, focus, postType } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const userPrompt = `Research the following topic for a home decor blog post:

Topic: "${topic}"
Design Style: ${style}
Room/Space: ${room}
Primary Focus: ${focus}
Post Type: ${postType}

Provide comprehensive research including current trends, expert insights, specific product recommendations, factual data points, common mistakes, and actionable tips. Be specific and detailed.`;

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: RESEARCH_PROMPT },
            { role: "user", content: userPrompt },
          ],
        }),
      }
    );

    if (!response.ok) {
      const status = response.status;
      const body = await response.text();
      console.error("Research AI error:", status, body);

      if (status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please wait and try again." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (status === 402) {
        return new Response(
          JSON.stringify({ error: "AI credits exhausted. Please add credits in Settings." }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ error: "Research failed. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const research = data.choices?.[0]?.message?.content || "";

    return new Response(JSON.stringify({ research }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("research-topic error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
