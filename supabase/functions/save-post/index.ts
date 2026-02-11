import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { post } = await req.json();
    if (!post) throw new Error("No post data provided");

    // Upload base64 images to storage
    const imageUrls: string[] = [];
    if (post.images?.length > 0) {
      for (let i = 0; i < post.images.length; i++) {
        const img = post.images[i];
        if (!img.url || !img.url.startsWith("data:")) continue;

        const base64Data = img.url.split(",")[1];
        const mimeMatch = img.url.match(/data:(.*?);/);
        const mime = mimeMatch ? mimeMatch[1] : "image/png";
        const ext = mime.split("/")[1] || "png";
        const bytes = Uint8Array.from(atob(base64Data), (c) => c.charCodeAt(0));

        const fileName = `${crypto.randomUUID()}.${ext}`;
        const { error: uploadError } = await supabase.storage
          .from("post-images")
          .upload(fileName, bytes, { contentType: mime });

        if (uploadError) {
          console.error("Upload error:", uploadError);
          continue;
        }

        const { data: urlData } = supabase.storage
          .from("post-images")
          .getPublicUrl(fileName);

        imageUrls.push(urlData.publicUrl);
      }
    }

    // Insert post into database
    const { data, error } = await supabase.from("saved_posts").insert({
      title: post.title,
      introduction: post.introduction,
      sections: post.sections,
      conclusion: post.conclusion,
      seo: post.seo,
      image_prompts: post.imagePrompts || [],
      image_urls: imageUrls,
      word_count: post.wordCount || 0,
    }).select("id").single();

    if (error) throw error;

    return new Response(JSON.stringify({ id: data.id, imageUrls }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Save error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
