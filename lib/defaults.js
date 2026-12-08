// Single source of truth for the site's default content and design.
// The API copies this into the database (see CONTENT_VERSION in server/store.js),
// and the public site falls back to it if the API cannot be reached.

export const CONTENT_VERSION = 4;
// Raise this to push new default fonts to an existing database (colours and content are left alone).
export const FONT_VERSION = 4;

export const defaultGeneral = {
  siteTitle: "Ravindra Kumar — Freelance Web Developer",
  metaDescription:
    "Freelance web developer building Shopify stores, WordPress websites and custom React / Next.js sites that load fast, look great on every phone and bring in more customers.",
  brandName: "ravindraOS",
  heroKicker: "Freelance Web Developer · Available for Projects",
  heroTitleLead: "I build websites that bring you",
  heroTitleEmphasis: "more customers.",
  heroDescription:
    "Hi, I'm Ravindra. I build Shopify stores, WordPress websites, and custom sites with React and Next.js. They load fast, look great on every phone, and are easy to manage.",
  heroPrimaryCta: "Get started - free call",
  heroSecondaryCta: "Explore projects",
  heroImage: "",
  trustedText: "Trusted by 50+ happy clients",
  reelName: "Ravindra Kumar",
  reelStack: "Shopify · WordPress · Next.js · Express",
  stack: [
    "Shopify",
    "WordPress",
    "WooCommerce",
    "React",
    "Next.js",
    "TypeScript",
    "Express.js",
    "Tailwind CSS",
  ],
  workTitle: "Projects Explorer",
  workDescription: "Click any project below to open it in its own desktop window.",
  servicesTitle: "Services & Capabilities",
  servicesDescription: "Starting a new business or fixing an old website, I can help.",
  servicesCta: "Talk about your project",
  processTitle: "How we work together",
  processDescription: "Simple steps, so you always know what is happening.",
  processNoteTitle: "No guessing",
  processNoteText:
    "You can message me anytime. You'll see your website while it's being built, not just at the end.",
  processNoteCta: "Book a free call",
  whyTitle: "Why clients choose me",
  whyDescription: "I work with 50+ clients, and these are the things they like most.",
  quoteTitle: "Tell me what you need. I'll tell you the price.",
  quoteDescription:
    "Every business is different, so I don't use fixed packages. After a short free call, I'll send you a clear quote with the price, the time needed, and exactly what you'll get.",
  quoteCta: "Get a free quote",
  faqTitle: "Questions & Docs",
  faqDescription: "Quick answers to what most clients ask.",
  faqNote: "Have a question that's not here? Send me a message and I'll reply directly.",
  faqCta: "Ask directly",
  contactTitleLead: "Let's build",
  contactTitleEmphasis: "something good.",
  contactText:
    "Tell me about your project, your timeline, and your goals. I reply to every message within 24 hours.",
  contactEmail: "ravindrawebwork@gmail.com",
  whatsappNumber: "+91 94620 76924",
  whatsappLink: "https://wa.me/919462076924",
  whatsappMessage: "Hi Ravindra, I want to talk about a website project.",
  contactLocation: "Remote, working with clients worldwide",
  github: "",
  linkedin: "",
  formSubmit: "Send message",
  whatsappCta: "Chat on WhatsApp",
  footerHeading: "Let's build it together.",
  footerText: "© 2026 Ravindra Kumar",
};

export const defaultTheme = {
  bg: "#6C9334",
  surface: "#E5E7DC",
  surface2: "#F4F5EF",
  surface3: "#D6D9CC",
  text: "#1D1F27",
  muted: "#535763",
  line: "#BFC3B4",
  accent: "#F59E0B",
  accentHover: "#D97706",
  accentLight: "#B45309",
  onAccent: "#1D1F27",
  green: "#10B981",
  fontDisplay: "Manrope",
  fontBody: "IBM Plex Sans",
  fontMono: "JetBrains Mono",
  fontsUrl:
    "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Manrope:wght@600;700;800&display=swap",
  maxWidth: "1280px",
};

export const defaultSettings = {
  general: defaultGeneral,
  theme: defaultTheme,
  customCss: "",
};

export const defaultCollections = {
  projects: [
    {
      number: "01",
      year: "2026",
      category: "Shopify store",
      title: "Shopify store project",
      description: "An online store with a clean design, easy checkout, and fast loading speed.",
      extended:
        "Built a high-converting Shopify storefront with custom Liquid sections, streamlined cart drawer, and optimized Core Web Vitals.",
      outcome: "+38% conversion rate",
      stack: ["Shopify", "Liquid", "JavaScript"],
      video: "commerce",
      image: "",
      link: "",
    },
    {
      number: "02",
      year: "2025",
      category: "WordPress website",
      title: "WordPress business website",
      description: "A business website that the owner can update without any help.",
      extended:
        "Custom WordPress theme with modular Gutenberg blocks, technical SEO foundation, and sub-second page loads.",
      outcome: "98/100 PageSpeed score",
      stack: ["WordPress", "PHP", "SEO"],
      video: "editorial",
      image: "",
      link: "",
    },
    {
      number: "03",
      year: "2026",
      category: "Custom web app",
      title: "Custom web app",
      description: "A custom-built web app with a dashboard and user login.",
      extended:
        "Full-stack Next.js TypeScript and Express.js application featuring real-time analytics, role-based auth, and responsive workflows.",
      outcome: "3x faster team workflows",
      stack: ["React", "Next.js", "TypeScript", "Express.js"],
      video: "dashboard",
      image: "",
      link: "",
    },
  ],
  services: [
    {
      title: "Shopify Stores",
      icon: "🛍️",
      duration: "2–4 weeks",
      description:
        "I set up and customize your online store. This includes theme changes, product pages, payments, and shipping. Your customers will find it simple to buy from you.",
      checks: ["Custom theme work", "Product and collection setup", "Payment and shipping setup"],
      video: "commerce",
      image: "",
    },
    {
      title: "WordPress Websites",
      icon: "📝",
      duration: "1–3 weeks",
      description:
        "A website that you can update yourself, without calling a developer every time. Good for business sites, blogs, and service pages.",
      checks: ["Custom design", "Easy to edit", "Basic SEO and speed setup"],
      video: "editorial",
      image: "",
    },
    {
      title: "Custom Websites and Web Apps",
      icon: "⚡",
      duration: "3–6 weeks",
      description:
        "When a template is not enough, I build from scratch with React, Next.js, and Express. Good for dashboards, booking systems, and special features.",
      checks: ["Next.js & TypeScript", "Login and user accounts", "API and database work"],
      video: "dashboard",
      image: "",
    },
    {
      title: "Fixes, Speed and Redesign",
      icon: "🔧",
      duration: "3–7 days",
      description:
        "Is your website slow, broken, or old-looking? I'll find the problem and fix it.",
      checks: ["Speed improvement", "Bug fixes", "Redesign of existing site"],
      video: "studio",
      image: "",
    },
  ],
  steps: [
    {
      number: "01",
      title: "Talk",
      icon: "💬",
      description: "We have a free call. You tell me your goal, and I tell you what's possible.",
      output: "Clear plan and quote",
    },
    {
      number: "02",
      title: "Design",
      icon: "🎨",
      description: "I show you how the site will look before I start coding. You approve it first.",
      output: "Design preview",
    },
    {
      number: "03",
      title: "Build",
      icon: "💻",
      description: "I build your site and share a test link, so you can check the progress.",
      output: "Test link to review",
    },
    {
      number: "04",
      title: "Launch",
      icon: "🚀",
      description: "I take your site live, test everything, and show you how to use it.",
      output: "Live website",
    },
  ],
  reasons: [
    { title: "Simple and clear talk", text: "I explain everything in easy words. No confusing tech talk." },
    { title: "On-time work", text: "I tell you the timeline before we start, and I work to keep it." },
    { title: "Fast websites", text: "Your site will load quickly, because slow websites lose customers." },
    { title: "Easy to manage", text: "You'll be able to update your own website, and I'll show you how." },
  ],
  quote: [
    { title: "Free call.", text: "No cost and no pressure." },
    { title: "Clear quote.", text: "You'll know the full price before we start." },
    { title: "No hidden fees.", text: "The price in the quote is the price you pay." },
  ],
  faqs: [
    {
      q: "How long will my project take?",
      a: "A simple website takes 1-2 weeks. A Shopify store or bigger site takes 3-5 weeks. Custom apps take longer. After our first call, I'll give you a clear date.",
    },
    {
      q: "How much will it cost?",
      a: "It depends on what you need. Send me your idea and I'll send a clear quote after a short free call.",
    },
    {
      q: "How does payment work?",
      a: "I take part of the payment before I start and the rest when the work is done. For bigger projects, we can split it into steps. I'll write it all in your quote.",
    },
    {
      q: "Will you help after the website is live?",
      a: "Yes. I'm available after launch for fixes, questions, and updates.",
    },
    {
      q: "Can you work on my existing website?",
      a: "Yes. I can fix, speed up, or redesign a Shopify, WordPress, or custom site you already have.",
    },
    {
      q: "Will I be able to update the website myself?",
      a: "Yes. For Shopify and WordPress, I'll show you how to edit pages, products, and posts.",
    },
  ],
  metrics: [
    { value: "50", suffix: "+", label: "Happy clients" },
    { value: "99", suffix: "%", label: "On-time delivery" },
    { value: "24", suffix: "h", label: "Reply time" },
    { value: "100", suffix: "%", label: "Mobile ready" },
  ],
};
