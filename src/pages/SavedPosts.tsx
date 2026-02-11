import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";
import { Feather, ArrowLeft, Trash2, Calendar, FileText } from "lucide-react";
import { toast } from "sonner";

interface SavedPost {
  id: string;
  title: string;
  introduction: string;
  sections: { heading: string; content: string }[];
  conclusion: string;
  seo: any;
  image_prompts: string[];
  image_urls: string[];
  word_count: number;
  created_at: string;
}

export default function SavedPosts() {
  const [posts, setPosts] = useState<SavedPost[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("saved_posts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Erro ao carregar posts salvos");
      console.error(error);
    } else {
      setPosts((data as SavedPost[]) || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const deletePost = async (id: string) => {
    const { error } = await supabase.from("saved_posts").delete().eq("id", id);
    if (error) {
      toast.error("Erro ao deletar post");
    } else {
      setPosts((prev) => prev.filter((p) => p.id !== id));
      toast.success("Post deletado");
    }
  };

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
            <p className="text-xs text-muted-foreground">Posts Salvos</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/"
            className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar
          </Link>
          <h2 className="font-serif text-2xl font-semibold text-foreground">
            Posts Salvos
          </h2>
          <div />
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-10 h-10 rounded-full gradient-warm animate-pulse" />
          </div>
        ) : posts.length === 0 ? (
          <div className="text-center py-20">
            <FileText className="w-12 h-12 text-muted-foreground/40 mx-auto mb-4" />
            <p className="text-muted-foreground">Nenhum post salvo ainda.</p>
            <Link
              to="/"
              className="text-primary hover:underline text-sm mt-2 inline-block"
            >
              Gerar seu primeiro post
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post, i) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="bg-card border border-border rounded-lg p-5 flex gap-4"
              >
                {post.image_urls?.[0] && (
                  <img
                    src={post.image_urls[0]}
                    alt=""
                    className="w-24 h-24 object-cover rounded-md shrink-0 hidden sm:block"
                  />
                )}
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/posts/${post.id}`}
                    className="font-serif text-lg font-medium text-foreground hover:text-primary transition-colors leading-snug line-clamp-2"
                  >
                    {post.title}
                  </Link>
                  <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                    {post.introduction.slice(0, 150)}...
                  </p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(post.created_at).toLocaleDateString("pt-BR")}
                    </span>
                    <span>{post.word_count.toLocaleString()} palavras</span>
                    {post.image_urls?.length > 0 && (
                      <span>{post.image_urls.length} imagens</span>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => deletePost(post.id)}
                  className="text-muted-foreground hover:text-destructive transition-colors p-2 self-start shrink-0"
                  title="Deletar post"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
