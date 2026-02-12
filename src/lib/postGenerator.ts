export interface PostInput {
  topic: string;
  style: string;
  room: string;
  focus: string;
  postType: string;
}

export interface GeneratedPost {
  title: string;
  introduction: string;
  sections: { heading: string; content: string }[];
  conclusion: string;
  seo: {
    primaryKeyword: string;
    secondaryKeywords: string[];
    metaTitle: string;
    metaDescription: string;
    slug: string;
    internalLinks: string[];
    externalLinks: string[];
  };
  imagePrompts: string[];
  images: { url: string; prompt: string; format?: string }[];
  wordCount: number;
}

const styleDescriptions: Record<string, string> = {
  minimalist: "clean lines, neutral palette, uncluttered surfaces, and intentional simplicity",
  cozy: "warm textures, layered fabrics, soft lighting, and inviting comfort",
  modern: "sleek finishes, geometric forms, bold contrasts, and contemporary elegance",
  scandinavian: "light wood tones, functional beauty, muted colors, and organic shapes",
  boho: "eclectic patterns, rich earthy tones, collected treasures, and free-spirited warmth",
  japandi: "harmonious blend of Japanese minimalism and Scandinavian warmth, natural materials, muted earth tones",
};

const roomContexts: Record<string, string> = {
  "living-room": "living room",
  bedroom: "bedroom",
  kitchen: "kitchen",
  studio: "studio apartment",
  "home-office": "home office",
  bathroom: "bathroom",
  "dining-room": "dining area",
};

const focusAngles: Record<string, string> = {
  layout: "spatial arrangement and flow",
  organization: "smart storage and decluttering",
  furniture: "furniture selection and placement",
  lighting: "lighting design and ambiance",
  storage: "creative storage solutions",
  color: "color palette and coordination",
  decor: "decorative accents and styling",
};

export function generatePost(input: PostInput): GeneratedPost {
  const styleDesc = styleDescriptions[input.style] || input.style;
  const roomContext = roomContexts[input.room] || input.room;
  const focusAngle = focusAngles[input.focus] || input.focus;

  const title = generateTitle(input.topic, roomContext, input.style);
  const introduction = generateIntroduction(input.topic, styleDesc, roomContext, focusAngle);
  const sections = generateSections(input.topic, styleDesc, roomContext, focusAngle, input.postType);
  const conclusion = generateConclusion(input.topic, roomContext);
  const seo = generateSEO(input.topic, roomContext, input.style, input.focus);
  const imagePrompts = generateImagePrompts(input.style, roomContext, focusAngle);

  const allText = introduction + sections.map(s => s.content).join(" ") + conclusion;
  const wordCount = allText.split(/\s+/).length;

  return { title, introduction, sections, conclusion, seo, imagePrompts, images: [], wordCount };
}

function generateTitle(topic: string, room: string, style: string): string {
  const titles = [
    `How to Transform Your ${capitalize(room)} with ${capitalize(style)} Design on a Budget`,
    `${capitalize(topic)}: A Complete Guide to ${capitalize(style)} ${capitalize(room)} Styling`,
    `Smart ${capitalize(style)} Ideas for Your ${capitalize(room)} That Actually Work`,
    `The Ultimate Guide to ${capitalize(topic)} in Small Spaces`,
    `${capitalize(room)} Makeover: ${capitalize(topic)} Ideas You Will Love`,
  ];
  return titles[Math.floor(Math.random() * titles.length)];
}

function generateIntroduction(topic: string, styleDesc: string, room: string, focus: string): string {
  return `There is something quietly powerful about walking into a ${room} that simply works. Every surface has purpose, every object earns its place, and the light falls just right across carefully chosen textures. That feeling — part sanctuary, part personal expression — is exactly what thoughtful ${topic.toLowerCase()} can create, even in the most compact footprint.

Whether you are starting from scratch or rethinking what you already have, the key lies in understanding how ${focus} shapes everyday living. The best spaces are never about excess. They are about clarity, warmth, and the small details that turn a house into a home.

In this guide, we will walk through practical, design-forward approaches to ${topic.toLowerCase()} that embrace ${styleDesc}. Each idea is grounded in real-world application, designed for spaces where every square foot matters, and styled to feel effortlessly intentional.`;
}

function generateSections(topic: string, styleDesc: string, room: string, focus: string, postType: string): { heading: string; content: string }[] {
  const sections = [];

  sections.push({
    heading: `Why ${capitalize(focus)} Matters More Than Square Footage`,
    content: `The most common misconception about small-space living is that size determines possibility. In reality, how you approach ${focus} has far more impact on how a ${room} feels than its actual dimensions. A well-organized 400-square-foot studio can feel more spacious and livable than a poorly planned space twice its size.

Start by assessing your daily routines. How do you move through the space in the morning? Where do items naturally accumulate? Understanding these patterns reveals opportunities for smarter ${focus} that works with your life, not against it.

Consider the vertical plane as an extension of your floor space. Wall-mounted shelving, hanging organizers, and tall narrow storage pieces draw the eye upward and create visual height. This simple shift in perspective can dramatically alter how cramped or open a ${room} feels.`
  });

  sections.push({
    heading: `Choosing the Right Foundation Pieces`,
    content: `Every successful ${room} design begins with anchor pieces that set the tone for everything that follows. In ${styleDesc.split(",")[0]} interiors, these foundation elements should balance form and function without overwhelming the space.

Look for furniture with clean silhouettes and built-in storage where possible. A bed frame with drawers underneath, a coffee table with a lower shelf, or a console with concealed compartments — these dual-purpose pieces are the backbone of smart small-space design.

Scale is everything. Before purchasing any major piece, measure not just the item but the breathing room around it. A sofa that technically fits but leaves no walkway creates visual tension that makes the entire ${room} feel smaller. Aim for at least 18 inches of clearance around primary furniture for comfortable movement.

Material choices also influence spatial perception. Light wood tones, glass surfaces, and pieces with visible legs create a sense of openness. Heavier, darker pieces can ground a room beautifully but should be balanced with lighter elements to prevent a closed-in feeling.`
  });

  sections.push({
    heading: `Lighting That Changes Everything`,
    content: `Lighting is perhaps the single most underestimated element in ${room} design. The right lighting plan can make a small space feel warm, expansive, and deeply inviting — while poor lighting flattens even the most beautifully designed interior.

Layer your lighting in three tiers. Ambient lighting provides the overall illumination — think ceiling fixtures or recessed lights that wash the room in soft, even brightness. Task lighting targets specific activities — a desk lamp for work, under-cabinet lights in a kitchen, or a reading light beside a chair. Accent lighting adds drama and depth — picture lights, LED strips tucked behind furniture, or a sculptural floor lamp that doubles as a statement piece.

In small spaces, warm white light (2700K to 3000K) tends to feel most inviting and creates that coveted sense of coziness. Avoid harsh overhead fluorescents, which can make any room feel institutional regardless of how well it is decorated.

Natural light remains your greatest asset. Keep window treatments light and minimal. Sheer curtains diffuse harsh sunlight while maintaining privacy and allowing that gorgeous, soft glow that transforms ordinary spaces into something genuinely special.`
  });

  sections.push({
    heading: `Color and Texture: The Invisible Architecture`,
    content: `Color does not just decorate a ${room} — it shapes how we perceive its boundaries, warmth, and mood. In small spaces, a thoughtful color strategy can visually expand walls, define zones without physical barriers, and create emotional resonance that makes coming home feel like a deep exhale.

For ${styleDesc.split(",")[0]} aesthetics, consider a palette built on two or three harmonious tones with one intentional accent. A warm white base with sage green accents and natural wood tones, for example, creates depth without visual noise. The accent color should appear in at least three places throughout the room to feel intentional rather than random.

Texture adds the richness that monochromatic or limited palettes need to feel alive. Mix smooth surfaces with woven elements — a linen throw over a leather chair, a jute rug beneath a sleek side table, ceramic vessels against a matte painted wall. These tactile contrasts create visual interest that keeps the eye moving without adding clutter.

Paint finishes matter more than most people realize. Eggshell and satin finishes reflect subtle light and make walls feel like they recede slightly, while flat finishes absorb light and can make small spaces feel muted. In tiny rooms, a slight sheen can be your secret weapon for borrowed space.`
  });

  if (postType === "list" || postType === "review") {
    sections.push({
      heading: `Top Picks That Deliver on Style and Function`,
      content: `Finding pieces that genuinely earn their place in a small ${room} requires a particular kind of discernment. Each item must justify itself not just aesthetically but practically. Here are thoughtfully selected options that strike that balance beautifully.

A well-designed modular shelving system offers remarkable flexibility. Look for systems that allow horizontal and vertical configuration, so the same unit adapts as your needs change. The best versions feel architectural — more like built-in cabinetry than furniture — while remaining completely rearrangeable.

For seating, consider pieces with slim profiles and exposed legs. A chair that lets light pass beneath it reads as lighter in a room than a fully upholstered piece that meets the floor. This visual transparency is a small detail that makes a meaningful difference in tight quarters.

Multi-functional accent pieces deserve special attention. A pouf that serves as extra seating, a footrest, and a side table when topped with a tray is exactly the kind of hard-working design that small-space dwellers need. Similarly, nesting tables offer surface area when needed and tuck away when you want open floor space.

Storage solutions should feel invisible when possible. Fabric bins that slide into open shelving, decorative boxes that conceal paperwork, or a beautiful basket that hides blankets — these items maintain the visual calm that makes small spaces feel intentional rather than cramped.`
    });
  }

  sections.push({
    heading: `Putting It All Together: The Art of Intentional Editing`,
    content: `The final and perhaps most critical step in creating a beautiful ${room} is editing. Every designer knows that what you remove matters as much as what you add. In small spaces, this principle becomes even more essential.

Walk through your space with fresh eyes. Does every visible item contribute to the room's function or beauty? If something fails both tests, it either needs a new home — inside a drawer, behind a cabinet door — or it needs to leave entirely.

Seasonal rotation is a powerful strategy that keeps your ${room} feeling fresh without accumulating more. Swap lightweight throws for heavier textures as temperatures drop. Rotate artwork or decorative objects quarterly. This approach satisfies the desire for change while maintaining the disciplined restraint that small-space living demands.

The spaces that stay with us — the ones we photograph, remember, and try to recreate — all share one quality: they feel complete without feeling full. That delicate balance between enough and too much is where great small-space design lives, and it is entirely within reach for anyone willing to edit with intention and choose with care.`
  });

  return sections;
}

function generateConclusion(topic: string, room: string): string {
  return `Creating a ${room} that feels both beautiful and functional does not require a large budget or expansive square footage. It requires attention — to how light enters a room, to how textures interact, to the quiet daily patterns that define how we actually live in our spaces.

The ideas explored here are starting points, not rigid formulas. The best interiors evolve over time, shaped by the people who inhabit them. Start with one change that excites you, live with it for a while, and let the space tell you what it needs next. That patient, responsive approach is what separates truly personal design from rooms that simply follow trends.

Your ${room} should feel like the best possible version of your daily life — not a showroom, not a compromise, but a space that genuinely supports and inspires the way you live.`;
}

function generateSEO(topic: string, room: string, style: string, focus: string) {
  const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  return {
    primaryKeyword: `${style} ${room} ${focus} ideas`,
    secondaryKeywords: [
      `small ${room} design`,
      `${style} decor tips`,
      `${room} organization ideas`,
      `${focus} for small spaces`,
      `budget ${room} makeover`,
      `${style} interior design`,
    ],
    metaTitle: `${capitalize(style)} ${capitalize(room)} Ideas: Smart ${capitalize(focus)} Tips`.slice(0, 60),
    metaDescription: `Discover practical ${style} ${room} ideas focused on ${focus}. Transform your small space with expert tips on layout, furniture, and styling.`.slice(0, 155),
    slug: slug,
    internalLinks: [
      `Best ${capitalize(style)} Furniture for Small Spaces`,
      `How to Maximize Storage in a Tiny ${capitalize(room)}`,
      `Color Palettes That Make Small Rooms Feel Bigger`,
      `Budget-Friendly ${capitalize(room)} Makeover Ideas`,
    ],
    externalLinks: [
      "Apartment Therapy — Small Space Living",
      "Architectural Digest — Interior Design Trends",
      "The Spruce — Home Organization Tips",
    ],
  };
}

function generateImagePrompts(style: string, room: string, focus: string): string[] {
  return [
    `A bright, airy ${style} ${room} with natural light streaming through sheer curtains, featuring clean lines and neutral tones, editorial interior photography`,
    `Close-up of textured throw pillows and a woven basket in a ${style} ${room}, warm ambient lighting, shallow depth of field`,
    `Overhead view of a well-organized small ${room} showing smart ${focus} solutions, ${style} aesthetic, soft shadows`,
    `A cozy reading corner in a ${style} ${room} with a sculptural floor lamp, linen armchair, and floating shelf with curated objects`,
    `Before and after transformation of a small ${room}, ${style} design approach, bright and inviting atmosphere`,
    `Detail shot of natural materials — wood grain, ceramic, dried botanicals — arranged on a surface in a ${style} interior`,
    `Wide-angle view of a ${style} ${room} at golden hour, emphasizing spatial flow and intentional furniture placement`,
    `Styled vignette on a console table in a ${style} ${room}, featuring books, a candle, and a small plant, soft editorial lighting`,
  ];
}

function capitalize(str: string): string {
  return str.split(/[-\s]/).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" ");
}
