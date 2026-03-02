import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import TopicForm from "@/components/TopicForm";
import PostDisplay from "@/components/PostDisplay";
import { GeneratedPost, PostInput } from "@/lib/postGenerator";
import { Feather, BookOpen } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

type GenerationPhase = "idle" | "researching" | "writing" | "images" | "done";
type ImageProgress = { done: number; total: number };

const Index = () => {
  const [post, setPost] = useState<GeneratedPost | null>(null);
  const [phase, setPhase] = useState<GenerationPhase>("idle");
  const [savedPostId, setSavedPostId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [imageProgress, setImageProgress] = useState<ImageProgress>({ done: 0, total: 0 });

  const savePost = async (postToSave: GeneratedPost) => {
    if (savedPostId || saving) return;
    setSaving(true);
    try {
      const { data, error } = await supabase.functions.invoke("save-post", {
        body: { post: postToSave },
      });
      if (error) throw new Error(error.message);
      if (data?.error) throw new Error(data.error);
      setSavedPostId(data?.id || null);
      toast.success("Post salvo com sucesso!");
    } catch (err: any) {
      console.error("Save error:", err);
      toast.error("Erro ao salvar. Tente novamente.");
    } finally {
      setSaving(false);
    }
  };

  const handleGenerate = async (input: PostInput) => {
    setPhase("researching");
    setPost(null);

    try {
      // Step 1: Research the topic
      let research = "";
      try {
        const { data: researchData, error: researchError } = await supabase.functions.invoke("research-topic", {
          body: input,
        });
        if (!researchError && researchData?.research) {
          research = researchData.research;
        }
      } catch (researchErr) {
        console.warn("Research phase failed, continuing without:", researchErr);
      }

      // Step 2: Generate the text with research context
      setPhase("writing");
      const { data: postData, error: postError } = await supabase.functions.invoke("generate-post", {
        body: { ...input, research },
      });

      if (postError) throw new Error(postError.message || "Failed to generate post");
      if (postData?.error) throw new Error(postData.error);

      const generatedPost: GeneratedPost = {
        ...postData,
        images: [],
      };

      // Show text immediately, then generate images
      setPost(generatedPost);
      setSavedPostId(null);
      setPhase("images");

      // Step 3: Generate images in batches of 3
      const allImagePrompts = postData.imagePrompts || [];
      const batchSize = 3;
      const allImages: { url: string; prompt: string; format: string }[] = [];
      setImageProgress({ done: 0, total: allImagePrompts.length });

      for (let i = 0; i < allImagePrompts.length; i += batchSize) {
        const batchPrompts = allImagePrompts.slice(i, i + batchSize);
        const batchFormats = batchPrompts.map((_: string, j: number) => (i + j === 0 ? "16:9" : "2:3"));

        try {
          const { data: imgData, error: imgError } = await supabase.functions.invoke("generate-images", {
            body: { prompts: batchPrompts, formats: batchFormats },
          });

          if (!imgError && imgData?.images?.length > 0) {
            allImages.push(...imgData.images);
            const updatedPost = { ...generatedPost, images: [...allImages] };
            setPost(updatedPost);
          }
        } catch (imgErr) {
          console.error(`Image batch ${i / batchSize + 1} failed:`, imgErr);
        }

        setImageProgress({ done: Math.min(i + batchSize, allImagePrompts.length), total: allImagePrompts.length });
      }

      setPhase("done");
    } catch (err: any) {
      console.error("Generation error:", err);
      toast.error(err.message || "Failed to generate post. Please try again.");
      setPhase("idle");
      setPost(null);
    }
  };

  const isGenerating = phase === "researching" || phase === "writing" || phase === "images";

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
            <p className="text-xs text-muted-foreground">
              AI-Powered SEO Content for Home Decor & Small Spaces
            </p>
          </div>
          <Link
            to="/posts"
            className="ml-auto flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <BookOpen className="w-4 h-4" />
            Posts Salvos
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <AnimatePresence mode="wait">
          {!post && phase === "idle" ? (
            <motion.div
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-xl mx-auto"
            >
              <div className="text-center mb-10">
                <h2 className="font-serif text-3xl md:text-4xl font-semibold text-foreground mb-3 leading-tight">
                  Create Publication-Ready Content
                </h2>
                <p className="text-muted-foreground text-base max-w-md mx-auto">
                  Generate AI-written, SEO-optimized blog posts with editorial images — ready to copy and publish.
                </p>
              </div>
              <TopicForm onGenerate={handleGenerate} isGenerating={false} />
            </motion.div>
          ) : phase === "researching" ? (
            <motion.div
              key="loading-research"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-32"
            >
              <div className="w-12 h-12 rounded-full gradient-warm animate-pulse mb-4" />
              <p className="text-muted-foreground font-serif text-lg">
                Researching trends & insights...
              </p>
              <p className="text-muted-foreground/60 text-sm mt-1">
                Gathering current data to enrich your article
              </p>
            </motion.div>
          ) : phase === "writing" ? (
            <motion.div
              key="loading-text"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-32"
            >
              <div className="w-12 h-12 rounded-full gradient-warm animate-pulse mb-4" />
              <p className="text-muted-foreground font-serif text-lg">
                Writing your article with pro AI...
              </p>
              <p className="text-muted-foreground/60 text-sm mt-1">
                Using research data for richer, more informed content
              </p>
            </motion.div>
          ) : post ? (
            <motion.div
              key="post"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <div className="flex items-center justify-between mb-6">
                <button
                  onClick={() => {
                    setPost(null);
                    setPhase("idle");
                  }}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1"
                >
                  ← New Post
                </button>
                <div className="flex items-center gap-3">
                   {phase === "images" && (
                    <span className="text-sm text-muted-foreground animate-pulse flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full gradient-warm inline-block" />
                      Generating images... ({imageProgress.done}/{imageProgress.total})
                    </span>
                  )}
                  {phase === "done" && savedPostId && (
                    <Link
                      to={`/posts/${savedPostId}`}
                      className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md hover:bg-accent border border-border"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Ver Post Salvo
                    </Link>
                  )}
                </div>
              </div>
              <PostDisplay
                post={post}
                onSave={() => savePost(post)}
                isSaved={!!savedPostId}
                isSaving={saving}
              />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>

      <footer className="border-t border-border py-6">
        <p className="text-center text-xs text-muted-foreground">
          Editorial Studio — AI-powered SEO content generation for home decor publishers
        </p>
      </footer>
    </div>
  );
};

export default Index;
