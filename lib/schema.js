// Describes every editable thing. The admin UI renders its forms from this file
// and the API uses it to validate and clean whatever is saved.

const demoOptions = [
  { value: "commerce", label: "Storefront" },
  { value: "dashboard", label: "Dashboard" },
  { value: "editorial", label: "Editorial" },
  { value: "studio", label: "Studio" },
];

export const collections = {
  projects: {
    label: "Products",
    singular: "product",
    help: "Portfolio products / projects shown in the Selected Work carousel. Upload a cover image, or leave it empty to use the animated demo artwork.",
    titleField: "title",
    subtitleField: "category",
    imageField: "image",
    fields: [
      { name: "title", label: "Title", type: "text", max: 120, required: true },
      { name: "category", label: "Category", type: "text", max: 80 },
      { name: "image", label: "Cover image", type: "image" },
      { name: "video", label: "Demo artwork (used when there is no image)", type: "select", options: demoOptions },
      { name: "description", label: "Short description (card)", type: "textarea", max: 400 },
      { name: "extended", label: "Long description (spotlight)", type: "textarea", max: 800 },
      { name: "outcome", label: "Outcome", type: "text", max: 80, placeholder: "+38% conversion rate" },
      { name: "stack", label: "Tech stack", type: "list", max: 40 },
      { name: "number", label: "Number label", type: "text", max: 6, placeholder: "01 (blank = automatic)" },
      { name: "year", label: "Year", type: "text", max: 8 },
      { name: "link", label: "Link (optional)", type: "url" },
    ],
  },
  services: {
    label: "Services",
    singular: "service",
    titleField: "title",
    subtitleField: "duration",
    imageField: "image",
    fields: [
      { name: "title", label: "Title", type: "text", max: 120, required: true },
      { name: "icon", label: "Icon (a symbol or emoji)", type: "text", max: 4 },
      { name: "duration", label: "Duration", type: "text", max: 40 },
      { name: "description", label: "Description", type: "textarea", max: 500 },
      { name: "checks", label: "Checklist", type: "list", max: 100 },
      { name: "image", label: "Image", type: "image" },
      { name: "video", label: "Demo artwork (used when there is no image)", type: "select", options: demoOptions },
    ],
  },
  steps: {
    label: "Process steps",
    singular: "step",
    titleField: "title",
    subtitleField: "output",
    fields: [
      { name: "number", label: "Number", type: "text", max: 6 },
      { name: "title", label: "Title", type: "text", max: 80, required: true },
      { name: "icon", label: "Icon", type: "text", max: 4 },
      { name: "description", label: "Description", type: "textarea", max: 300 },
      { name: "output", label: "Output", type: "text", max: 80 },
    ],
  },
  reasons: {
    label: "Why me",
    singular: "reason",
    help: "The “Why clients choose me” cards.",
    titleField: "title",
    fields: [
      { name: "title", label: "Title", type: "text", max: 80, required: true },
      { name: "text", label: "Text", type: "textarea", max: 300 },
    ],
  },
  quote: {
    label: "Quote points",
    singular: "point",
    help: "The short points under “Tell me what you need” (free call, clear quote…).",
    titleField: "title",
    subtitleField: "text",
    fields: [
      { name: "title", label: "Bold start", type: "text", max: 60, required: true },
      { name: "text", label: "Text", type: "text", max: 160 },
    ],
  },
  faqs: {
    label: "FAQ",
    singular: "question",
    titleField: "q",
    fields: [
      { name: "q", label: "Question", type: "text", max: 200, required: true },
      { name: "a", label: "Answer", type: "textarea", max: 800 },
    ],
  },
  metrics: {
    label: "Key numbers",
    singular: "number",
    titleField: "label",
    subtitleField: "value",
    fields: [
      { name: "value", label: "Value", type: "text", max: 12, required: true },
      { name: "suffix", label: "Suffix", type: "text", max: 4, placeholder: "+" },
      { name: "label", label: "Label", type: "text", max: 60 },
    ],
  },
};

export const generalFields = [
  { group: "Brand & SEO", fields: [
    { name: "brandName", label: "Brand name (wordmark)", type: "text", max: 40 },
    { name: "siteTitle", label: "Browser tab / SEO title", type: "text", max: 120 },
    { name: "metaDescription", label: "SEO description", type: "textarea", max: 300 },
  ] },
  { group: "Hero", fields: [
    { name: "heroKicker", label: "Label above headline", type: "text", max: 60 },
    { name: "heroTitleLead", label: "Headline (normal text)", type: "text", max: 120 },
    { name: "heroTitleEmphasis", label: "Headline (highlighted text)", type: "text", max: 120 },
    { name: "heroDescription", label: "Description", type: "textarea", max: 400 },
    { name: "heroPrimaryCta", label: "Primary button", type: "text", max: 40 },
    { name: "heroSecondaryCta", label: "Secondary link", type: "text", max: 40 },
    { name: "heroImage", label: "Hero image (blank = animated artwork)", type: "image" },
    { name: "trustedText", label: "Trust line", type: "text", max: 80 },
    { name: "reelName", label: "Hero caption — name", type: "text", max: 60 },
    { name: "reelStack", label: "Hero caption — tools", type: "text", max: 60 },
    { name: "stack", label: "Tools I use (tags)", type: "list", max: 30 },
  ] },
  { group: "Section headings", fields: [
    { name: "workTitle", label: "Work — heading", type: "text", max: 80 },
    { name: "workDescription", label: "Work — text", type: "textarea", max: 240 },
    { name: "servicesTitle", label: "Services — heading", type: "text", max: 80 },
    { name: "servicesDescription", label: "Services — text", type: "textarea", max: 240 },
    { name: "servicesCta", label: "Services — button", type: "text", max: 40 },
    { name: "processTitle", label: "Process — heading", type: "text", max: 80 },
    { name: "processDescription", label: "Process — text", type: "textarea", max: 300 },
    { name: "processNoteTitle", label: "Process box — title", type: "text", max: 60 },
    { name: "processNoteText", label: "Process box — text", type: "textarea", max: 300 },
    { name: "processNoteCta", label: "Process box — button", type: "text", max: 40 },
    { name: "whyTitle", label: "Why me — heading", type: "text", max: 80 },
    { name: "whyDescription", label: "Why me — text", type: "textarea", max: 240 },
    { name: "quoteTitle", label: "Quote — heading", type: "text", max: 120 },
    { name: "quoteDescription", label: "Quote — text", type: "textarea", max: 400 },
    { name: "quoteCta", label: "Quote — button", type: "text", max: 40 },
    { name: "faqTitle", label: "FAQ — heading", type: "text", max: 80 },
    { name: "faqDescription", label: "FAQ — text", type: "textarea", max: 240 },
    { name: "faqNote", label: "FAQ box — text", type: "textarea", max: 240 },
    { name: "faqCta", label: "FAQ box — button", type: "text", max: 40 },
  ] },
  { group: "Contact", fields: [
    { name: "contactTitleLead", label: "Heading (normal text)", type: "text", max: 60 },
    { name: "contactTitleEmphasis", label: "Heading (highlighted text)", type: "text", max: 60 },
    { name: "contactText", label: "Intro text", type: "textarea", max: 300 },
    { name: "contactEmail", label: "Email", type: "text", max: 120 },
    { name: "whatsappNumber", label: "WhatsApp number (as shown)", type: "text", max: 30 },
    { name: "whatsappLink", label: "WhatsApp link", type: "url" },
    { name: "whatsappMessage", label: "WhatsApp ready message", type: "text", max: 160 },
    { name: "contactLocation", label: "Location", type: "text", max: 120 },
    { name: "github", label: "GitHub URL (blank hides it)", type: "url" },
    { name: "linkedin", label: "LinkedIn URL (blank hides it)", type: "url" },
    { name: "formSubmit", label: "Form button", type: "text", max: 40 },
    { name: "whatsappCta", label: "WhatsApp button", type: "text", max: 40 },
  ] },
  { group: "Footer", fields: [
    { name: "footerHeading", label: "Big footer heading", type: "text", max: 80 },
    { name: "footerText", label: "Copyright line", type: "text", max: 160 },
  ] },
];

export const themeFields = [
  { group: "Colours", fields: [
    { name: "bg", label: "Page background", type: "color" },
    { name: "surface", label: "Cards / surface", type: "color" },
    { name: "surface2", label: "Surface (raised)", type: "color" },
    { name: "surface3", label: "Surface (highest)", type: "color" },
    { name: "text", label: "Text", type: "color" },
    { name: "muted", label: "Muted text", type: "color" },
    { name: "line", label: "Borders", type: "color" },
    { name: "accent", label: "Accent", type: "color" },
    { name: "accentHover", label: "Accent (hover)", type: "color" },
    { name: "accentLight", label: "Accent (light, for links)", type: "color" },
    { name: "onAccent", label: "Text on accent buttons", type: "color" },
    { name: "green", label: "Availability dot", type: "color" },
  ] },
  { group: "Typography & layout", fields: [
    { name: "fontDisplay", label: "Heading font", type: "font" },
    { name: "fontBody", label: "Body font", type: "font" },
    { name: "fontMono", label: "Mono / label font", type: "font" },
    { name: "fontsUrl", label: "Google Fonts stylesheet URL", type: "url" },
    { name: "maxWidth", label: "Content max width", type: "size" },
  ] },
];

export const settingKeys = ["general", "theme", "customCss"];
