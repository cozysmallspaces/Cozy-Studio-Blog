import { motion } from "framer-motion";
import { GeneratedPost } from "@/lib/postGenerator";
import { Copy, Check, FileText, Search, Image, Download, Save } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface PostDisplayProps {
  post: GeneratedPost;
  onSave?: () => void;
  isSaved?: boolean;
  isSaving?: boolean;
}

export default function PostDisplay({ post, onSave, isSaved, isSaving }: PostDisplayProps) {
  const [activeTab, setActiveTab] = useState<"content" | "seo" | "images">("content");

  const copyFullPost = () => {
    const fullText = [
      post.title,
      "",
      post.introduction,
      "",
      ...post.sections.flatMap((s) => [s.heading, "", s.content, ""]),
      post.conclusion,
    ].join("\n\n");

    navigator.clipboard.writeText(fullText);
    toast.success("Post copied to clipboard");
  };

  const hasImages = post.images && post.images.length > 0;

  const tabs = [
    { id: "content" as const, label: "Article", icon: FileText },
    { id: "seo" as const, label: "SEO Data", icon: Search },
    { id: "images" as const, label: hasImages ? "Images" : "Image Prompts", icon: Image },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="flex items-center gap-1 mb-6 border-b border-border pb-0">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-all border-b-2 -mb-px ${
              activeTab === tab.id
                ? "border-primary text-foreground"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
        <div className="ml-auto">
          <CopyButton onClick={copyFullPost} label="Copy All" />
        </div>
      </div>

      {activeTab === "content" && <ContentTab post={post} onSave={onSave} isSaved={isSaved} isSaving={isSaving} />}
      {activeTab === "seo" && <SEOTab post={post} />}
      {activeTab === "images" && <ImagesTab post={post} />}
    </motion.div>
  );
}

function ContentTab({ post, onSave, isSaved, isSaving }: { post: GeneratedPost; onSave?: () => void; isSaved?: boolean; isSaving?: boolean }) {
  const featureImage = post.images?.[0];
  const sectionImages = post.images?.slice(1) || [];

  return (
    <article className="prose-editorial">
      <div className="mb-2 text-sm text-muted-foreground font-sans">
        {post.wordCount.toLocaleString()} words
        {post.images?.length > 0 && ` · ${post.images.length} images`}
      </div>
      <h1 className="font-serif text-3xl md:text-4xl font-semibold text-foreground leading-tight mb-8">
        {post.title}
      </h1>

      {featureImage && (
        <div className="mb-10 rounded-lg overflow-hidden border border-border shadow-sm" style={{ aspectRatio: '16/9' }}>
          <img
            src={featureImage.url}
            alt={featureImage.prompt}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        </div>
      )}

      <div className="text-foreground/90 leading-relaxed text-base space-y-4 mb-10">
        {post.introduction.split("\n\n").map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      {post.sections.map((section, i) => (
        <motion.div
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: i * 0.1 }}
          className="mb-10"
        >
          <h2 className="font-serif text-xl md:text-2xl font-medium text-foreground mb-4 leading-snug">
            {section.heading}
          </h2>
          <div className="text-foreground/85 leading-relaxed text-base space-y-4">
            {section.content.split("\n\n").map((p, j) => (
              <p key={j}>{p}</p>
            ))}
          </div>

          {sectionImages[i] && (
            <div className="mt-6 max-w-sm mx-auto rounded-lg overflow-hidden border border-border shadow-sm" style={{ aspectRatio: '2/3' }}>
              <img
                src={sectionImages[i].url}
                alt={sectionImages[i].prompt}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          )}
        </motion.div>
      ))}

      <div className="border-t border-border pt-8 mt-10">
        <div className="text-foreground/90 leading-relaxed text-base space-y-4">
          {post.conclusion.split("\n\n").map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
      </div>

      {onSave && (
        <div className="border-t border-border pt-8 mt-10 flex justify-center">
          <button
            onClick={onSave}
            disabled={isSaving || isSaved}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-medium transition-all ${
              isSaved
                ? "bg-primary/10 text-primary border border-primary/20 cursor-default"
                : isSaving
                ? "bg-muted text-muted-foreground border border-border cursor-wait"
                : "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm hover:shadow-md"
            }`}
          >
            {isSaved ? (
              <>
                <Check className="w-4 h-4" />
                Post Salvo
              </>
            ) : isSaving ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-muted-foreground/30 border-t-muted-foreground animate-spin" />
                Salvando...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Salvar Post
              </>
            )}
          </button>
        </div>
      )}
    </article>
  );
}

function SEOTab({ post }: { post: GeneratedPost }) {
  return (
    <div className="space-y-6">
      <SEOField label="Primary Keyword" value={post.seo.primaryKeyword} />
      <SEOField label="Secondary Keywords" value={post.seo.secondaryKeywords.join(", ")} />
      <SEOField label="Meta Title" value={post.seo.metaTitle} note={`${post.seo.metaTitle.length}/60 characters`} />
      <SEOField label="Meta Description" value={post.seo.metaDescription} note={`${post.seo.metaDescription.length}/155 characters`} />
      <SEOField label="Suggested Slug" value={`/${post.seo.slug}`} />
      <SEOField label="Internal Link Suggestions" value={post.seo.internalLinks.join("\n")} multiline />
      <SEOField label="External Link Suggestions" value={post.seo.externalLinks.join("\n")} multiline />
    </div>
  );
}

function ImagesTab({ post }: { post: GeneratedPost }) {
  const hasImages = post.images && post.images.length > 0;

  const downloadImage = (url: string, index: number) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = `editorial-image-${index + 1}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Image download started");
  };

  if (hasImages) {
    return (
      <div className="space-y-6">
        <p className="text-sm text-muted-foreground mb-4">
          {post.images.length} AI-generated editorial images. Click download to save for WordPress.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {post.images.map((img, i) => (
            <div key={i} className="bg-card border border-border rounded-lg overflow-hidden">
              <div style={{ aspectRatio: img.format === '2:3' ? '2/3' : '16/9' }}>
                <img
                  src={img.url}
                  alt={img.prompt}
                  className="w-full h-full object-cover"
                  loading="lazy"
                />
              </div>
              <div className="p-4">
                <span className="text-xs font-medium text-primary bg-primary/10 rounded px-2 py-0.5 mb-2 inline-block">
                  {img.format === '2:3' ? '2:3 Pinterest' : '16:9 Blog'}
                </span>
                <p className="text-sm text-foreground/80 leading-relaxed mb-3">{img.prompt}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => downloadImage(img.url, i)}
                    className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md hover:bg-accent border border-border"
                  >
                    <Download className="w-3 h-3" />
                    Download
                  </button>
                  <CopyButton
                    onClick={() => {
                      navigator.clipboard.writeText(img.prompt);
                      toast.success("Prompt copied");
                    }}
                    label="Copy Prompt"
                    small
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {post.imagePrompts.length > post.images.length && (
          <div className="mt-8">
            <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">
              Additional Prompts (not generated)
            </h3>
            {post.imagePrompts.slice(post.images.length).map((prompt, i) => (
              <div key={i} className="bg-card border border-border rounded-lg p-4 mb-3 flex items-start gap-3">
                <span className="text-xs font-medium text-primary bg-primary/10 rounded px-2 py-1 mt-0.5 shrink-0">
                  {post.images.length + i + 1}
                </span>
                <p className="text-sm text-foreground/85 leading-relaxed flex-1">{prompt}</p>
                <CopyButton
                  onClick={() => {
                    navigator.clipboard.writeText(prompt);
                    toast.success("Prompt copied");
                  }}
                  small
                />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Fallback: show prompts only
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground mb-4">
        Use these prompts in image generation tools to create visuals for the post.
      </p>
      {post.imagePrompts.map((prompt, i) => (
        <div key={i} className="bg-card border border-border rounded-lg p-4 flex items-start gap-3">
          <span className="text-xs font-medium text-primary bg-primary/10 rounded px-2 py-1 mt-0.5 shrink-0">
            {i + 1}
          </span>
          <p className="text-sm text-foreground/85 leading-relaxed flex-1">{prompt}</p>
          <CopyButton
            onClick={() => {
              navigator.clipboard.writeText(prompt);
              toast.success("Prompt copied");
            }}
            small
          />
        </div>
      ))}
    </div>
  );
}

function SEOField({ label, value, note, multiline }: { label: string; value: string; note?: string; multiline?: boolean }) {
  return (
    <div className="bg-card border border-border rounded-lg p-4">
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</label>
        {note && <span className="text-xs text-muted-foreground">{note}</span>}
      </div>
      {multiline ? (
        <div className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line">{value}</div>
      ) : (
        <div className="flex items-center justify-between">
          <span className="text-sm text-foreground/90">{value}</span>
          <CopyButton
            onClick={() => {
              navigator.clipboard.writeText(value);
              toast.success("Copied");
            }}
            small
          />
        </div>
      )}
    </div>
  );
}

function CopyButton({ onClick, label, small }: { onClick: () => void; label?: string; small?: boolean }) {
  const [copied, setCopied] = useState(false);

  const handleClick = () => {
    onClick();
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (small) {
    return (
      <button onClick={handleClick} className="text-muted-foreground hover:text-foreground transition-colors p-1">
        {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors px-3 py-1.5 rounded-md hover:bg-accent"
    >
      {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
      {label}
    </button>
  );
}
