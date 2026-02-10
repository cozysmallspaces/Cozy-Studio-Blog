import { useState } from "react";
import { motion } from "framer-motion";
import { PostInput } from "@/lib/postGenerator";
import { PenLine } from "lucide-react";

const styles = [
  { value: "minimalist", label: "Minimalist" },
  { value: "cozy", label: "Cozy" },
  { value: "modern", label: "Modern" },
  { value: "scandinavian", label: "Scandinavian" },
  { value: "boho", label: "Boho" },
  { value: "japandi", label: "Japandi" },
];

const rooms = [
  { value: "living-room", label: "Living Room" },
  { value: "bedroom", label: "Bedroom" },
  { value: "kitchen", label: "Kitchen" },
  { value: "studio", label: "Studio" },
  { value: "home-office", label: "Home Office" },
  { value: "bathroom", label: "Bathroom" },
  { value: "dining-room", label: "Dining Room" },
];

const focuses = [
  { value: "layout", label: "Layout" },
  { value: "organization", label: "Organization" },
  { value: "furniture", label: "Furniture" },
  { value: "lighting", label: "Lighting" },
  { value: "storage", label: "Storage" },
  { value: "color", label: "Color" },
  { value: "decor", label: "Decor" },
];

const postTypes = [
  { value: "guide", label: "How-To Guide" },
  { value: "inspirational", label: "Inspirational" },
  { value: "list", label: "Best-Of List" },
  { value: "review", label: "Product Review" },
  { value: "mixed", label: "Mixed (Inspo + Products)" },
];

interface TopicFormProps {
  onGenerate: (input: PostInput) => void;
  isGenerating: boolean;
}

export default function TopicForm({ onGenerate, isGenerating }: TopicFormProps) {
  const [topic, setTopic] = useState("");
  const [style, setStyle] = useState("minimalist");
  const [room, setRoom] = useState("living-room");
  const [focus, setFocus] = useState("layout");
  const [postType, setPostType] = useState("guide");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;
    onGenerate({ topic, style, room, focus, postType });
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      <div>
        <label className="block text-sm font-medium text-muted-foreground mb-2 uppercase tracking-wider">
          Topic or Theme
        </label>
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="e.g. Maximizing storage in a tiny bedroom..."
          className="w-full bg-card border border-border rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all font-sans text-base"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <SelectGroup label="Design Style" value={style} onChange={setStyle} options={styles} />
        <SelectGroup label="Room / Space" value={room} onChange={setRoom} options={rooms} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <SelectGroup label="Primary Focus" value={focus} onChange={setFocus} options={focuses} />
        <SelectGroup label="Post Type" value={postType} onChange={setPostType} options={postTypes} />
      </div>

      <motion.button
        type="submit"
        disabled={!topic.trim() || isGenerating}
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        className="w-full gradient-warm text-primary-foreground font-medium py-3.5 rounded-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity text-base tracking-wide"
      >
        <PenLine className="w-4 h-4" />
        {isGenerating ? "Generating..." : "Generate Post"}
      </motion.button>
    </motion.form>
  );
}

function SelectGroup({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-muted-foreground mb-2 uppercase tracking-wider">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full bg-card border border-border rounded-lg px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all font-sans text-sm appearance-none cursor-pointer"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
