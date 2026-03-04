import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPT = `You are a professional editorial content writer specializing in Home Decor, Interior Design, and Small Spaces for the US market.

Your writing style:
- 100% human-sounding, premium editorial tone (like a high-end design magazine)
- Use sensory descriptions: light, texture, space, comfort, functionality
- No emojis, no complex markdown, no robotic phrasing
- Vary vocabulary, sentence length, and narrative rhythm
- Never use filler phrases or generic statements
- Content must be evergreen, SEO-optimized, and ready for WordPress publishing
- Language: English (US)
- NEVER write paragraphs longer than 3 sentences — this is a hard rule
- After every 2-3 paragraphs, insert a one-sentence transitional thought or rhetorical question as a standalone paragraph
- Write as if each paragraph is a breath — short, vivid, then move on
- Avoid academic or explanatory tone — prefer storytelling and sensory imagery
- Sprinkle in rhetorical questions to engage the reader ("Ever walked into a room and felt instantly at ease?")
- Vary between conversational and editorial tone — like telling a story to a friend who loves design
- Use natural, flowing transitions between sections — never jump topics abruptly
- Occasionally use short inline lists for variety (without excessive bullet points)
- Each section should feel like a magazine column, not a textbook chapter

Content requirements:
- 1,200 to 1,800 words total body content — distribute across MORE shorter paragraphs rather than fewer long ones
- Smart use of H2 headings for sections
- The number of sections is determined by what the topic naturally requires (typically 4-7)
- Short paragraphs with pleasant, dynamic reading rhythm
- Balance of information + inspiration
- Each post must vary in style, angle, and palette from typical content

For product mentions (when applicable):
- Rewrite descriptions originally (never copy from stores)
- Include benefits, ideal user, and context of use
- Soft, natural CTAs

SEO requirements (always generate):
- Primary keyword
- 3-6 secondary keywords
- Meta title (max 60 chars)
- Meta description (max 155 chars)
- URL slug
- Internal link suggestions (topic ideas)
- External link suggestions (authoritative sources)

Image prompts:
- Generate 1 cover image prompt (wide cinematic establishing shot) PLUS 1 prompt per content section or list item
- The number of prompts is determined by the content structure — match it exactly
- The FIRST prompt is always the cover shot
- Each subsequent prompt must closely match its specific section/item content
- Describe: environment, style, lighting, visual mood
- These will be used with an AI image generator`;

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { topic, style, room, focus, postType, research } = await req.json();

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY is not configured");

    const researchContext = research
      ? `\n\n--- RESEARCH CONTEXT (use this data to enrich the article with real trends, facts, and expert insights) ---\n${research}\n--- END RESEARCH ---\n\n`
      : "";

    const userPrompt = `Create a complete blog post about "${topic}" for a ${room} space.
Design style: ${style}
Primary focus: ${focus}
Post type: ${postType}
${researchContext}
Generate the full post using the generate_post tool. Make sure the content is 1,200-1,800 words, with 5-6 well-developed sections. Each section should have a compelling H2 heading and 2-4 paragraphs of rich editorial content. Integrate the research data naturally — cite specific trends, products, materials, and expert insights where relevant. The content should feel deeply informed and current.`;

    const response = await fetch(
      "https://ai.gateway.lovable.dev/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${LOVABLE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "openai/gpt-5",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            { role: "user", content: userPrompt },
          ],
          tools: [
            {
              type: "function",
              function: {
                name: "generate_post",
                description:
                  "Generate a complete SEO blog post with all sections, SEO data, and image prompts.",
                parameters: {
                  type: "object",
                  properties: {
                    title: {
                      type: "string",
                      description: "SEO-optimized H1 title",
                    },
                    introduction: {
                      type: "string",
                      description:
                        "2-3 paragraphs separated by double newlines",
                    },
                    sections: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          heading: {
                            type: "string",
                            description: "H2 section heading",
                          },
                          content: {
                            type: "string",
                            description:
                              "2-4 paragraphs of content separated by double newlines",
                          },
                        },
                        required: ["heading", "content"],
                        additionalProperties: false,
                      },
                    },
                    conclusion: {
                      type: "string",
                      description: "Concluding paragraphs",
                    },
                    seo: {
                      type: "object",
                      properties: {
                        primaryKeyword: { type: "string" },
                        secondaryKeywords: {
                          type: "array",
                          items: { type: "string" },
                        },
                        metaTitle: {
                          type: "string",
                          description: "Max 60 characters",
                        },
                        metaDescription: {
                          type: "string",
                          description: "Max 155 characters",
                        },
                        slug: { type: "string" },
                        internalLinks: {
                          type: "array",
                          items: { type: "string" },
                        },
                        externalLinks: {
                          type: "array",
                          items: { type: "string" },
                        },
                      },
                      required: [
                        "primaryKeyword",
                        "secondaryKeywords",
                        "metaTitle",
                        "metaDescription",
                        "slug",
                        "internalLinks",
                        "externalLinks",
                      ],
                      additionalProperties: false,
                    },
                    imagePrompts: {
                      type: "array",
                      items: { type: "string" },
                      description: "One cover image prompt + one image prompt per section or list item. Match the number of prompts to the content structure.",
                    },
                  },
                  required: [
                    "title",
                    "introduction",
                    "sections",
                    "conclusion",
                    "seo",
                    "imagePrompts",
                  ],
                  additionalProperties: false,
                },
              },
            },
          ],
          tool_choice: {
            type: "function",
            function: { name: "generate_post" },
          },
        }),
      }
    );

    if (!response.ok) {
      const status = response.status;
      const body = await response.text();
      console.error("AI gateway error:", status, body);

      if (status === 429) {
        return new Response(
          JSON.stringify({
            error: "Rate limit exceeded. Please wait a moment and try again.",
          }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      if (status === 402) {
        return new Response(
          JSON.stringify({
            error: "AI credits exhausted. Please add credits in Settings > Workspace > Usage.",
          }),
          { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ error: "Failed to generate post. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const toolCall = data.choices?.[0]?.message?.tool_calls?.[0];

    if (!toolCall?.function?.arguments) {
      console.error("No tool call in response:", JSON.stringify(data));
      return new Response(
        JSON.stringify({ error: "AI did not return structured output. Please try again." }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const post = JSON.parse(toolCall.function.arguments);

    // Calculate word count
    const allText =
      post.introduction +
      " " +
      post.sections.map((s: { content: string }) => s.content).join(" ") +
      " " +
      post.conclusion;
    post.wordCount = allText.split(/\s+/).filter(Boolean).length;

    return new Response(JSON.stringify(post), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("generate-post error:", e);
    return new Response(
      JSON.stringify({
        error: e instanceof Error ? e.message : "Unknown error",
      }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
