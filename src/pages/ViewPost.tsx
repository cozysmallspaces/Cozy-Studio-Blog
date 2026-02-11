import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Feather, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { GeneratedPost } from "@/lib/postGenerator";
import PostDisplay from "@/components/PostDisplay";

export default function ViewPost() {
  const { id } = useParams<{ id: string }>();
  const [post, setPost] = useState<GeneratedPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      if (!id) return;
      const { data, error } = await supabase
        .from("saved_posts")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error || !data) {
        toast.error("Post não encontrado");
        setLoading(false);
        return;
      }

      // Map DB row to GeneratedPost
      const mapped: GeneratedPost = {
        title: data.title,
        introduction: data.introduction,
        sections: data.sections as { heading: string; content: string }[],
        conclusion: data.conclusion,
        seo: data.seo as GeneratedPost["seo"],
        imagePrompts: (data.image_prompts as string[]) || [],
        images: ((data.image_urls as string[]) || []).map((url, i) => ({
          url,
          prompt: (data.image_prompts as string[])?.[i] || "",
        })),
        wordCount: data.word_count,
      };
      setPost(mapped);
      setLoading(false);
    };
    fetchPost();
  }, [id]);

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-5xl mx-auto px-6 py-5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg gradient-warm flex items-center justify-center">
            <Feather className="w-4.5 h-4.5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-serif text-lg font-semibold text-foreground leading-tight">
              Editorial Studio
            </h1>
            <p className="text-xs text-muted-foreground">Post Salvo</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-6">
          <Link
            to="/posts"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar aos Posts
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 rounded-full gradient-warm animate-pulse" />
          </div>
        ) : post ? (
          <PostDisplay post={post} />
        ) : (
          <p className="text-center text-muted-foreground py-20">
            Post não encontrado.
          </p>
        )}
      </main>
    </div>
  );
}
