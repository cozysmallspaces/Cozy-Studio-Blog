import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import TopicForm from "@/components/TopicForm";
import PostDisplay from "@/components/PostDisplay";
import { generatePost, GeneratedPost, PostInput } from "@/lib/postGenerator";
import { Feather } from "lucide-react";

const Index = () => {
  const [post, setPost] = useState<GeneratedPost | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = (input: PostInput) => {
    setIsGenerating(true);
    setPost(null);

    // Simulate generation delay for polish
    setTimeout(() => {
      const generated = generatePost(input);
      setPost(generated);
      setIsGenerating(false);
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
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
              SEO Content for Home Decor & Small Spaces
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10">
        <AnimatePresence mode="wait">
          {!post && !isGenerating ? (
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
                  Generate SEO-optimized blog posts for the home decor and interior design niche, ready to copy and publish.
                </p>
              </div>

              <TopicForm onGenerate={handleGenerate} isGenerating={isGenerating} />
            </motion.div>
          ) : isGenerating ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-32"
            >
              <div className="w-12 h-12 rounded-full gradient-warm animate-pulse mb-4" />
              <p className="text-muted-foreground font-serif text-lg">
                Crafting your article...
              </p>
            </motion.div>
          ) : post ? (
            <motion.div
              key="post"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <button
                onClick={() => setPost(null)}
                className="text-sm text-muted-foreground hover:text-foreground transition-colors mb-6 flex items-center gap-1"
              >
                ← New Post
              </button>
              <PostDisplay post={post} />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>

      <footer className="border-t border-border py-6">
        <p className="text-center text-xs text-muted-foreground">
          Editorial Studio — Professional SEO content generation for home decor publishers
        </p>
      </footer>
    </div>
  );
};

export default Index;
