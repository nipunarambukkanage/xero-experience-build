import ai from "@/assets/projects/ai.webp";
import home from "@/assets/projects/home.webp";
import otaku from "@/assets/projects/otaku.webp";
import care from "@/assets/projects/care.webp";
import socks from "@/assets/projects/socks.webp";
import engineering from "@/assets/projects/engineering.webp";
import leads from "@/assets/projects/leads.webp";
import analytics from "@/assets/images/analytics.webp";
import handshake from "@/assets/images/handshake.webp";
import pricing from "@/assets/images/pricing.webp";

export const projects = [
  {
    name: "Cognexa",
    outcome: "AI systems",
    category: "AUTOMATION + CUSTOM BUILDS",
    description:
      "Our own AI company: the automation and custom AI builds behind the AI-search work that ships with every engagement here.",
    tags: ["automation", "ai-search", "custom-ai"],
    href: "https://cognexa.co.za/",
    image: ai,
  },
  {
    name: "Tiny Homes SA",
    outcome: "Online quotes",
    category: "CONFIGURATOR + PAID SEARCH",
    description: "Prefab homes specced, priced and enquired for without a showroom visit.",
    tags: ["lead-gen", "e-commerce", "paid-ads"],
    href: "https://www.positionxero.com/work#tiny-homes-sa",
    image: home,
  },
  {
    name: "Otaku Kulture",
    outcome: "Online orders",
    category: "STORE + SOCIAL DEMAND",
    description:
      "Anime and car-culture merch sold to a fandom that scrolls first and checks out fast.",
    tags: ["e-commerce", "paid-ads", "seo"],
    href: "https://www.positionxero.com/work#otaku-kulture",
    image: otaku,
  },
  {
    name: "Cajee Botes",
    outcome: "WhatsApp bookings",
    category: "LOCAL SEO + BOOKING",
    description:
      "Orthotics, prosthetics and compression care: assessments booked on WhatsApp, found locally.",
    tags: ["healthcare", "local-seo", "booking"],
    href: "https://www.positionxero.com/work#cajee-botes",
    image: care,
  },
  {
    name: "Vital Socks",
    outcome: "Online store",
    category: "CUSTOM SHOPIFY + SEO",
    description:
      "Compression socks for nurses, runners and long office days, with a fit finder that sizes every pair by the ankle.",
    tags: ["e-commerce", "web-design", "seo"],
    href: "https://www.positionxero.com/work#vital-socks",
    image: socks,
  },
  {
    name: "Austek Engineering",
    outcome: "Quote requests",
    category: "INDUSTRIAL SITE + LOCAL SEO",
    description:
      "Coded welding and stainless steel fabrication for Gauteng’s production plants, with every service set out and a quote request one click away.",
    tags: ["industrial", "web-design", "local-seo"],
    href: "https://www.positionxero.com/work#austek-engineering",
    image: engineering,
  },
  {
    name: "Peak Leads",
    outcome: "Booked calls",
    category: "3D SITE + SEO",
    description:
      "Lead generation for South African trades: a scroll-driven 3D site, a page for every service and a call booking flow.",
    tags: ["lead-gen", "web-design", "seo"],
    href: "https://www.positionxero.com/work#peak-leads",
    image: leads,
  },
];

export const services = [
  {
    title: "Web development & landing pages",
    description:
      "Websites built in code and landing pages that load fast, say what you do in the first screen, and turn visitors into calls and form fills.",
    link: "Explore Web Development",
    path: "web-design-south-africa",
    icon: "code",
  },
  {
    title: "AI & traditional SEO",
    description:
      "Search work for Google results and the answers ChatGPT, Perplexity and Gemini give, so the people searching for what you do can find you.",
    link: "Explore SEO",
    path: "seo",
    icon: "search",
  },
  {
    title: "LLM SEO",
    description:
      "Optimise your brand to appear in AI-generated answers, so it’s the one the assistant recommends.",
    link: "Explore LLM SEO",
    path: "seo",
    icon: "spark",
  },
  {
    title: "Something bigger",
    description:
      "Online stores, bigger or multi-location websites and immersive builds, priced on your brief.",
    link: "Tell us what you need",
    path: "packages#more",
    icon: "box",
  },
  {
    title: "Google Ads",
    description:
      "Search, Display, Shopping and YouTube for when you need leads sooner than SEO can bring them, sent to a page built to convert.",
    link: "Priced on your brief",
    path: "packages#more",
    icon: "arrow",
  },
  {
    title: "Meta Ads",
    description:
      "Facebook & Instagram campaigns that target your exact buyer persona and turn scrollers into qualified leads.",
    link: "Priced on your brief",
    path: "packages#more",
    icon: "target",
  },
];

export const markets = [
  [
    "SEO, South Africa",
    "Local SEO for South African service businesses, how to read an SEO quote, and how AI answers pick which businesses to name.",
    "See SA SEO",
    "seo-south-africa",
  ],
  [
    "Web developers, South Africa",
    "Every package site coded by hand from our own designs, built free, then from $49.90 a month, live in 7 days.",
    "See the South Africa page",
    "web-design-south-africa",
  ],
  [
    "Click-to-WhatsApp ads",
    "WhatsApp is how South Africa does business. Meta campaigns that open a chat instead of asking for a form fill.",
    "Priced on your brief",
    "packages#more",
  ],
  [
    "Pretoria & Centurion",
    "Websites built in code for Pretoria and Centurion businesses, built free, then from $49.90 a month.",
    "See the Pretoria page",
    "web-design-pretoria",
  ],
  [
    "Johannesburg & East Rand",
    "Websites for Johannesburg, Sandton and East Rand businesses, built free, then from $49.90 a month.",
    "See the Johannesburg page",
    "web-design-johannesburg",
  ],
  [
    "AI SEO, South Africa",
    "Getting your facts into ChatGPT, Google AI Overviews and Perplexity answers, in the packages from $99.90 a month.",
    "See AI SEO",
    "ai-seo-south-africa",
  ],
];

export const posts = [
  {
    category: "WEB DESIGN",
    title: "Visitors but No Enquiries? Where to Look",
    description:
      "Your site gets visits and the phone stays quiet. How to check who is arriving, whether they can reach you on a phone, and whether enquiries are counted.",
    image: handshake,
    alt: "Two people in business shirts shaking hands in an office",
    path: "blog/website-visitors-no-enquiries",
    link: "Read the guide",
  },
  {
    category: "GUIDE",
    title: "What a Website Costs in South Africa",
    description:
      "Once-off quotes and monthly packages side by side, with sourced rand prices and the three-year totals.",
    image: pricing,
    alt: "A calculator and South African rand notes on printed cost charts",
    path: "web-design-prices-south-africa",
    link: "Read the breakdown",
  },
  {
    category: "AI SEO",
    title: "What Is AI SEO? A Plain Guide",
    description:
      "What Google, OpenAI and Perplexity say they need, how to measure it, and what a South African business can do now.",
    image: analytics,
    alt: "A laptop on a glass desk showing an analytics dashboard with charts",
    path: "blog/what-is-ai-seo",
    link: "Read the analysis",
  },
];
