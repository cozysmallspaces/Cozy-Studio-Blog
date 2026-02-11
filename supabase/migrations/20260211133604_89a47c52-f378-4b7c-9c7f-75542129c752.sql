
-- Storage bucket for post images
INSERT INTO storage.buckets (id, name, public) VALUES ('post-images', 'post-images', true);

-- Allow anyone to read images
CREATE POLICY "Public read access for post images"
ON storage.objects FOR SELECT
USING (bucket_id = 'post-images');

-- Allow anyone to upload images  
CREATE POLICY "Public upload for post images"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'post-images');

-- Table for saved posts (public, no auth)
CREATE TABLE public.saved_posts (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  introduction TEXT NOT NULL,
  sections JSONB NOT NULL DEFAULT '[]',
  conclusion TEXT NOT NULL,
  seo JSONB NOT NULL DEFAULT '{}',
  image_prompts TEXT[] NOT NULL DEFAULT '{}',
  image_urls TEXT[] NOT NULL DEFAULT '{}',
  word_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.saved_posts ENABLE ROW LEVEL SECURITY;

-- Public access (no auth)
CREATE POLICY "Anyone can read saved posts"
ON public.saved_posts FOR SELECT USING (true);

CREATE POLICY "Anyone can insert saved posts"
ON public.saved_posts FOR INSERT WITH CHECK (true);

CREATE POLICY "Anyone can delete saved posts"
ON public.saved_posts FOR DELETE USING (true);
