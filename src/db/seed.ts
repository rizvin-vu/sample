import { isDeepStrictEqual } from "node:util";
import { config } from "dotenv";
import type { SectionInput, TemplateDefinitionInput } from "../types/template";

config({ path: ".env.local" });
config();

/* -------------------------------------------------------------------------- */
/*                                   Helpers                                  */
/* -------------------------------------------------------------------------- */

const img = (id: string, w = 1200) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`;

const image = (id: string, alt: string, w?: number) => ({ src: img(id, w), alt });
const avatar = (id: string, alt: string) => image(id, alt, 160);

const footer = (
  id: string,
  props: Extract<SectionInput, { type: "STORE_FOOTER" }>["props"],
): SectionInput => ({ id, type: "STORE_FOOTER", props });

/* -------------------------------------------------------------------------- */
/*                               Static templates                             */
/* -------------------------------------------------------------------------- */

const bentoCreator: TemplateDefinitionInput = {
  slug: "bento-creator",
  name: "Bento Creator",
  description: "A bold bento-grid portfolio for designers, creators and freelancers.",
  category: "STATIC",
  animationPreset: "BOUNCY",
  defaultPaletteId: "midnight-studio",
  previewImage: img("1558655146-9f40138edfeb", 800),
  defaultSchema: {
    businessInfo: {
      name: "Aanya Kapoor Studio",
      tagline: "Brand identities and digital products with personality.",
      email: "hello@aanyakapoor.studio",
      whatsapp: "919876543210",
      address: "Indiranagar, Bengaluru",
    },
    sections: [
      {
        id: "hero",
        type: "HERO_CENTERED_MINIMAL",
        props: {
          eyebrow: "Independent designer · Bengaluru",
          heading: "I design brands people remember.",
          subheading:
            "Identity systems, product UI and launch campaigns for founders who care about craft. Currently booking projects for next quarter.",
          avatar: avatar("1494790108377-be9c29b29330", "Portrait of Aanya Kapoor"),
          primaryCta: { label: "Start a project", href: "#contact" },
          secondaryCta: { label: "See selected work", href: "#work" },
        },
      },
      {
        id: "bento",
        type: "BENTO_FEATURE_GRID",
        props: {
          eyebrow: "What I do",
          heading: "Small studio. Big outcomes.",
          subheading: "Every engagement is hands-on, senior-level and shipped end to end.",
          items: [
            {
              title: "Brand identity",
              description: "Logos, type systems and guidelines that scale from app icon to billboard.",
              image: image("1561070791-2526d30994b5", "Brand identity sketches on a desk", 900),
              size: "lg",
            },
            { title: "Product UI", description: "Interfaces that feel effortless.", icon: "palette", size: "sm" },
            { title: "Motion", description: "Launch films and micro-interactions.", icon: "play", size: "sm" },
            {
              title: "40+ brands launched",
              description: "From seed-stage startups to heritage labels across India and the Gulf.",
              icon: "rocket",
              size: "md",
            },
          ],
        },
      },
      {
        id: "work",
        type: "PORTFOLIO_GALLERY",
        props: {
          eyebrow: "Selected work",
          heading: "Recent projects",
          layout: "masonry",
          items: [
            { image: image("1618005182384-a83a8bd57fbe", "Abstract 3D brand render"), title: "Lumen Fintech", category: "Identity" },
            { image: image("1550684848-fac1c5b4e853", "Gradient poster series"), title: "Neon Nights Festival", category: "Campaign" },
            { image: image("1541961017774-22349e4a1262", "Colorful abstract artwork"), title: "Rasa Gallery", category: "Art direction" },
            { image: image("1557672172-298e090bd0f1", "Vibrant abstract shapes"), title: "Pulse Audio", category: "Packaging" },
            { image: image("1604871000636-074fa5117945", "Fluid abstract color study"), title: "Kintsugi Skincare", category: "Identity" },
            { image: image("1579783902614-a3fb3927b6a5", "Painted canvas detail"), title: "Studio Prints", category: "Illustration" },
          ],
        },
      },
      {
        id: "testimonials",
        type: "TESTIMONIALS_MARQUEE",
        props: {
          heading: "Kind words from clients",
          speed: "normal",
          testimonials: [
            { quote: "Aanya turned a vague brief into a brand our investors still compliment. Fast, thoughtful and a joy to work with.", author: "Rohan Mehta", role: "Founder, Lumen", avatar: avatar("1507003211169-0a1dd7228f2d", "Rohan Mehta"), rating: 5 },
            { quote: "Our conversion rate jumped 32% after the redesign. The attention to detail is unreal.", author: "Sara Ali", role: "CMO, Pulse Audio", avatar: avatar("1438761681033-6461ffad8d80", "Sara Ali"), rating: 5 },
            { quote: "She thinks like a strategist and executes like a perfectionist.", author: "Vikram Iyer", role: "Director, Rasa Gallery", avatar: avatar("1500648767791-00dcc994a43e", "Vikram Iyer"), rating: 5 },
            { quote: "The motion work for our launch got shared by thousands. Worth every rupee.", author: "Meera Nair", role: "Co-founder, Kintsugi", avatar: avatar("1544005313-94ddf0286df2", "Meera Nair"), rating: 5 },
          ],
        },
      },
      {
        id: "cta",
        type: "CTA_BANNER",
        props: {
          heading: "Have a launch coming up?",
          subheading: "Two project slots open for next quarter. Let's make something unforgettable.",
          primaryCta: { label: "Book a discovery call", href: "#contact" },
          variant: "gradient",
        },
      },
      {
        id: "contact",
        type: "CONTACT_INQUIRY_FORM",
        props: {
          eyebrow: "Contact",
          heading: "Tell me about your project",
          subheading: "Share a few details and I'll reply within one working day.",
          channel: "whatsapp",
          submitLabel: "Send via WhatsApp",
        },
      },
      footer("footer", {
        socials: [
          { platform: "instagram", href: "https://instagram.com/" },
          { platform: "linkedin", href: "https://linkedin.com/" },
        ],
      }),
    ],
  },
};

const agencyBold: TemplateDefinitionInput = {
  slug: "agency-bold",
  name: "Agency Bold",
  description: "A loud, neo-brutalist site for creative and growth agencies.",
  category: "STATIC",
  animationPreset: "BOUNCY",
  defaultPaletteId: "neo-brutalist",
  previewImage: img("1522202176988-66273c2fd55f", 800),
  defaultSchema: {
    businessInfo: {
      name: "Loudmouth Agency",
      tagline: "Growth marketing for brands that refuse to be ignored.",
      email: "hey@loudmouth.agency",
      phone: "+91 98200 11223",
      whatsapp: "919820011223",
      address: "Lower Parel, Mumbai",
    },
    sections: [
      {
        id: "hero",
        type: "HERO_SPLIT_SHOWCASE",
        props: {
          eyebrow: "Performance + creative under one roof",
          heading: "We make brands impossible to scroll past.",
          subheading:
            "Strategy, content and paid media engineered for growth. 120+ D2C brands scaled from first sale to crore-plus months.",
          primaryCta: { label: "Get a free audit", href: "#contact" },
          secondaryCta: { label: "Our work", href: "#work" },
          image: image("1522202176988-66273c2fd55f", "Agency team collaborating around laptops"),
          imagePosition: "right",
          stats: [
            { value: "120+", label: "Brands scaled" },
            { value: "₹85Cr", label: "Ad spend managed" },
            { value: "4.2x", label: "Average ROAS" },
            { value: "9 yrs", label: "In the game" },
          ],
        },
      },
      {
        id: "services",
        type: "SERVICES_CARDS",
        props: {
          eyebrow: "Services",
          heading: "Everything you need to grow",
          subheading: "Pick a single sprint or plug us in as your full growth team.",
          services: [
            { title: "Performance marketing", description: "Meta, Google and marketplace ads run by obsessive media buyers.", icon: "zap", priceLabel: "From ₹60k/mo" },
            { title: "Content studio", description: "Scroll-stopping reels, UGC and product shoots, produced in-house.", icon: "camera", priceLabel: "From ₹45k/mo" },
            { title: "Brand strategy", description: "Positioning, naming and messaging that makes you the obvious choice.", icon: "megaphone", priceLabel: "From ₹1.5L" },
            { title: "Web & CRO", description: "Landing pages and storefronts designed to convert, then tested to convert more.", icon: "code" },
            { title: "Influencer programs", description: "Creator partnerships at scale with full tracking and payouts.", icon: "users" },
            { title: "Retention & CRM", description: "Email, WhatsApp and loyalty flows that bring customers back.", icon: "refresh" },
          ],
        },
      },
      {
        id: "work",
        type: "PORTFOLIO_GALLERY",
        props: {
          eyebrow: "Case studies",
          heading: "Proof, not promises",
          layout: "grid",
          items: [
            { image: image("1460925895917-afdab827c52f", "Analytics dashboard on a laptop"), title: "3.8x ROAS for Brewco", category: "Performance" },
            { image: image("1556761175-5973dc0f32e7", "Team planning a campaign"), title: "Rebrand for Nomad Bags", category: "Strategy" },
            { image: image("1542744173-8e7e53415bb0", "Strategy workshop"), title: "Launch of Fizz Soda", category: "Go-to-market" },
            { image: image("1551434678-e076c223a692", "Creative team at work"), title: "Content engine for Kora", category: "Content" },
            { image: image("1519389950473-47ba0277781c", "People working on laptops"), title: "CRO sprint for Petal", category: "Web" },
            { image: image("1600880292203-757bb62b4baf", "Client presentation"), title: "Creator program for Hue", category: "Influencer" },
          ],
        },
      },
      {
        id: "testimonials",
        type: "TESTIMONIALS_MARQUEE",
        props: {
          heading: "Founders who stopped guessing",
          speed: "fast",
          testimonials: [
            { quote: "Loudmouth took us from ₹8L to ₹1.2Cr monthly revenue in 11 months.", author: "Kabir Singh", role: "CEO, Brewco", rating: 5 },
            { quote: "The only agency that reports on profit, not vanity metrics.", author: "Ananya Rao", role: "Founder, Petal", rating: 5 },
            { quote: "Their content team is a cheat code. Our reels finally convert.", author: "Dev Malhotra", role: "Growth lead, Kora", rating: 5 },
            { quote: "Honest, fast and wildly creative. We renewed for two more years.", author: "Isha Jain", role: "Co-founder, Nomad Bags", rating: 5 },
          ],
        },
      },
      {
        id: "cta",
        type: "CTA_BANNER",
        props: {
          heading: "Ready to get loud?",
          subheading: "Get a free 30-minute growth audit of your ads, site and funnel.",
          primaryCta: { label: "Claim my audit", href: "#contact" },
          secondaryCta: { label: "Call us", href: "tel:+919820011223" },
          variant: "solid",
        },
      },
      {
        id: "contact",
        type: "CONTACT_INQUIRY_FORM",
        props: {
          eyebrow: "Let's talk",
          heading: "Tell us where you want to be",
          subheading: "Monthly revenue, goals, timelines. We'll come back with a plan, not a pitch deck.",
          channel: "email",
          submitLabel: "Send inquiry",
          hours: [
            { day: "Mon – Fri", time: "10:00 – 19:00" },
            { day: "Saturday", time: "11:00 – 15:00" },
          ],
        },
      },
      footer("footer", {
        columns: [
          { title: "Agency", links: [{ label: "Services", href: "#services" }, { label: "Work", href: "#work" }, { label: "Contact", href: "#contact" }] },
        ],
        socials: [
          { platform: "instagram", href: "https://instagram.com/" },
          { platform: "linkedin", href: "https://linkedin.com/" },
          { platform: "youtube", href: "https://youtube.com/" },
        ],
      }),
    ],
  },
};

const localClinic: TemplateDefinitionInput = {
  slug: "local-clinic",
  name: "Local Clinic & Consultant",
  description: "A calm, trustworthy site for clinics, doctors and consultants with easy appointment booking.",
  category: "STATIC",
  animationPreset: "SUBTLE",
  defaultPaletteId: "ocean-breeze",
  previewImage: img("1576091160399-112ba8d25d1d", 800),
  defaultSchema: {
    businessInfo: {
      name: "CarePoint Family Clinic",
      tagline: "Compassionate care for every generation.",
      email: "appointments@carepointclinic.in",
      phone: "+91 80 4567 8900",
      whatsapp: "918045678900",
      address: "12, 2nd Cross, Jayanagar 4th Block, Bengaluru 560011",
    },
    sections: [
      {
        id: "hero",
        type: "HERO_SPLIT_SHOWCASE",
        props: {
          eyebrow: "Now accepting new patients",
          heading: "Healthcare that listens first.",
          subheading:
            "General medicine, paediatrics and preventive health check-ups with same-day appointments. No long queues, no rushed consults.",
          primaryCta: { label: "Book an appointment", href: "#contact" },
          secondaryCta: { label: "Call the clinic", href: "tel:+918045678900" },
          image: image("1576091160399-112ba8d25d1d", "Doctor holding a stethoscope"),
          imagePosition: "right",
          stats: [
            { value: "18 yrs", label: "Serving Jayanagar" },
            { value: "25k+", label: "Patients cared for" },
            { value: "4.9★", label: "Google rating" },
          ],
        },
      },
      {
        id: "trust",
        type: "STORE_HIGHLIGHTS",
        props: {
          variant: "bar",
          items: [
            { icon: "clock", title: "Same-day slots", description: "Book before 2 pm" },
            { icon: "shield-check", title: "Cashless insurance", description: "All major TPAs" },
            { icon: "stethoscope", title: "MBBS, MD doctors", description: "15+ years experience" },
            { icon: "heart", title: "Child-friendly", description: "Dedicated paediatric room" },
          ],
        },
      },
      {
        id: "services",
        type: "SERVICES_CARDS",
        props: {
          eyebrow: "Our services",
          heading: "Complete care under one roof",
          subheading: "From routine check-ups to chronic condition management.",
          services: [
            { title: "General consultation", description: "Fever, infections, BP, diabetes and everyday health concerns.", icon: "stethoscope", priceLabel: "₹600" },
            { title: "Paediatrics", description: "Vaccinations, growth monitoring and newborn care.", icon: "smile", priceLabel: "₹700" },
            { title: "Health check-ups", description: "Comprehensive packages with lab tests and doctor review.", icon: "badge-check", priceLabel: "From ₹2,499" },
            { title: "Women's health", description: "Gynaecology consults, PCOS care and prenatal support.", icon: "heart" },
            { title: "Teleconsultation", description: "Video consults with prescriptions sent to your phone.", icon: "phone", priceLabel: "₹500" },
            { title: "Home sample collection", description: "Lab samples collected at your doorstep, reports on WhatsApp.", icon: "truck" },
          ],
        },
      },
      {
        id: "testimonials",
        type: "TESTIMONIALS_MARQUEE",
        props: {
          heading: "What our patients say",
          speed: "slow",
          testimonials: [
            { quote: "Dr. Rao actually takes the time to explain everything. My whole family comes here now.", author: "Lakshmi Prasad", role: "Patient since 2015", rating: 5 },
            { quote: "Booked on WhatsApp in the morning, seen by noon. Super clean clinic.", author: "Arjun Shetty", role: "Patient", rating: 5 },
            { quote: "The paediatrician is wonderful with kids. My daughter isn't scared of doctors anymore!", author: "Priya Menon", role: "Parent", rating: 5 },
            { quote: "Annual health check was thorough and well-priced. Reports came the same evening.", author: "Rahul Desai", role: "Patient", rating: 5 },
          ],
        },
      },
      {
        id: "contact",
        type: "CONTACT_INQUIRY_FORM",
        props: {
          eyebrow: "Appointments",
          heading: "Book your visit",
          subheading: "Send us your preferred time and we'll confirm your slot on WhatsApp.",
          channel: "whatsapp",
          submitLabel: "Request appointment",
          hours: [
            { day: "Mon – Sat", time: "08:30 – 20:30" },
            { day: "Sunday", time: "09:00 – 13:00" },
          ],
        },
      },
      footer("footer", {
        tagline: "Compassionate care for every generation.",
        columns: [
          { title: "Clinic", links: [{ label: "Services", href: "#services" }, { label: "Book appointment", href: "#contact" }] },
        ],
        socials: [
          { platform: "whatsapp", href: "https://wa.me/918045678900" },
          { platform: "facebook", href: "https://facebook.com/" },
        ],
      }),
    ],
  },
};

const editorialMinimal: TemplateDefinitionInput = {
  slug: "editorial-minimal",
  name: "Editorial Minimal",
  description: "A refined, magazine-style site for writers, photographers and architects.",
  category: "STATIC",
  animationPreset: "CINEMATIC",
  defaultPaletteId: "monochrome-editorial",
  previewImage: img("1452587925148-ce544e77e70d", 800),
  defaultSchema: {
    businessInfo: {
      name: "Ira Sen",
      tagline: "Photographer & visual storyteller.",
      email: "studio@irasen.com",
      address: "Goa, India",
    },
    sections: [
      {
        id: "hero",
        type: "HERO_CENTERED_MINIMAL",
        props: {
          eyebrow: "Photography · Film · Essays",
          heading: "Quiet images for loud times.",
          subheading:
            "Documentary and editorial photography for magazines, hospitality brands and people who still print photographs.",
          backgroundImage: image("1470071459604-3b5ec3a7fe05", "Misty valley at dawn", 1920),
          primaryCta: { label: "View portfolio", href: "#portfolio" },
          secondaryCta: { label: "Commission a story", href: "#contact" },
        },
      },
      {
        id: "portfolio",
        type: "PORTFOLIO_GALLERY",
        props: {
          eyebrow: "Portfolio",
          heading: "Recent stories",
          subheading: "Selected commissions and personal work from the last two years.",
          layout: "masonry",
          items: [
            { image: image("1506905925346-21bda4d32df4", "Mountain range above the clouds"), title: "Above the Monsoon", category: "Travel" },
            { image: image("1441974231531-c6227db76b6e", "Sunlight through a forest"), title: "Western Ghats", category: "Landscape" },
            { image: image("1524758631624-e2822e304c36", "Bright minimal studio interior"), title: "Casa Saligao", category: "Interiors" },
            { image: image("1519681393784-d120267933ba", "Starry night over mountains"), title: "Spiti After Dark", category: "Night" },
            { image: image("1493809842364-78817add7ffb", "Sunlit living room"), title: "The Slow House", category: "Hospitality" },
            { image: image("1516035069371-29a1b244cc32", "Camera lenses on a table"), title: "Behind the Lens", category: "Essay" },
          ],
        },
      },
      {
        id: "services",
        type: "SERVICES_CARDS",
        props: {
          eyebrow: "Commissions",
          heading: "Ways to work together",
          services: [
            { title: "Editorial", description: "Long-form stories and features for print and digital publications.", icon: "book" },
            { title: "Hospitality", description: "Hotels, villas and restaurants photographed with natural light.", icon: "camera" },
            { title: "Fine-art prints", description: "Archival giclée prints in limited editions of 25.", icon: "gem", priceLabel: "From ₹8,000" },
          ],
        },
      },
      {
        id: "testimonials",
        type: "TESTIMONIALS_MARQUEE",
        props: {
          heading: "In good company",
          speed: "slow",
          testimonials: [
            { quote: "Ira sees what everyone else walks past. Her Spiti essay was our most-read story of the year.", author: "Nikhil Bose", role: "Editor, Wander Quarterly" },
            { quote: "Our bookings rose noticeably after the new photographs went live.", author: "Clara D'Souza", role: "Owner, Casa Saligao" },
            { quote: "A rare combination of patience, taste and technical mastery.", author: "Tara Chawla", role: "Creative director" },
          ],
        },
      },
      {
        id: "cta",
        type: "CTA_BANNER",
        props: {
          heading: "Have a story worth telling?",
          subheading: "Accepting a limited number of commissions each season.",
          primaryCta: { label: "Get in touch", href: "#contact" },
          variant: "outline",
        },
      },
      {
        id: "contact",
        type: "CONTACT_INQUIRY_FORM",
        props: {
          heading: "Commission a story",
          subheading: "Tell me about the place, the people and the timeline.",
          channel: "email",
          submitLabel: "Send email",
        },
      },
      footer("footer", {
        socials: [{ platform: "instagram", href: "https://instagram.com/" }],
      }),
    ],
  },
};

const linkInBioPro: TemplateDefinitionInput = {
  slug: "link-in-bio-pro",
  name: "Link-in-Bio Pro",
  description: "A rich link-in-bio page for creators: links, latest content and brand deals in one place.",
  category: "STATIC",
  animationPreset: "SUBTLE",
  defaultPaletteId: "sunset-terracotta",
  previewImage: img("1534528741775-53994a69daeb", 800),
  defaultSchema: {
    businessInfo: {
      name: "Zoya Eats",
      tagline: "Home-style recipes, food stories & honest reviews.",
      email: "collabs@zoyaeats.in",
      whatsapp: "919811122334",
    },
    sections: [
      {
        id: "hero",
        type: "HERO_CENTERED_MINIMAL",
        props: {
          eyebrow: "@zoyaeats · 480k followers",
          heading: "Cooking simple food, beautifully.",
          subheading: "New recipe every Tuesday and Friday. Grab my free 15-minute dinners e-book below.",
          avatar: avatar("1534528741775-53994a69daeb", "Zoya smiling"),
          primaryCta: { label: "Free recipe e-book", href: "#links" },
          secondaryCta: { label: "Brand collabs", href: "#contact" },
        },
      },
      {
        id: "links",
        type: "BENTO_FEATURE_GRID",
        props: {
          heading: "Find me everywhere",
          items: [
            { title: "Free e-book: 15-minute dinners", description: "30 weeknight recipes, PDF download.", icon: "download", href: "https://example.com/ebook", size: "md" },
            { title: "YouTube", description: "Full-length recipe videos.", icon: "play", href: "https://youtube.com/", size: "sm" },
            { title: "Instagram", description: "Daily reels and stories.", icon: "camera", href: "https://instagram.com/", size: "sm" },
            { title: "My kitchen essentials", description: "The pans, knives and spices I actually use.", icon: "shopping-bag", href: "https://example.com/kit", size: "sm" },
            { title: "Weekly newsletter", description: "One recipe, one story, every Sunday.", icon: "mail", href: "https://example.com/newsletter", size: "sm" },
            { title: "Cooking workshops", description: "Live classes in Delhi & online.", icon: "calendar", href: "https://example.com/workshops", size: "md" },
          ],
        },
      },
      {
        id: "latest",
        type: "PORTFOLIO_GALLERY",
        props: {
          heading: "Latest recipes",
          layout: "grid",
          items: [
            { image: image("1512621776951-a57141f2eefd", "Colorful veggie bowl"), title: "Rainbow Buddha Bowl", href: "https://instagram.com/" },
            { image: image("1490645935967-10de6ba17061", "Healthy breakfast spread"), title: "Sunday Brunch Board", href: "https://instagram.com/" },
            { image: image("1546069901-ba9599a7e63c", "Fresh salad bowl"), title: "Crunchy Thai Salad", href: "https://instagram.com/" },
          ],
        },
      },
      {
        id: "contact",
        type: "CONTACT_INQUIRY_FORM",
        props: {
          eyebrow: "Work with me",
          heading: "Brand collaborations",
          subheading: "Recipe development, sponsored reels and long-term partnerships. Media kit on request.",
          channel: "email",
          submitLabel: "Send collab request",
          showContactDetails: false,
        },
      },
      footer("footer", {
        socials: [
          { platform: "instagram", href: "https://instagram.com/" },
          { platform: "youtube", href: "https://youtube.com/" },
        ],
      }),
    ],
  },
};

/* -------------------------------------------------------------------------- */
/*                             E-commerce templates                           */
/* -------------------------------------------------------------------------- */

const d2cDrop: TemplateDefinitionInput = {
  slug: "d2c-drop",
  name: "D2C Drop",
  description: "A hype-driven storefront for limited drops, sneakers and streetwear.",
  category: "ECOMMERCE",
  animationPreset: "CINEMATIC",
  defaultPaletteId: "cyber-lime",
  previewImage: img("1542291026-7eec264c27ff", 800),
  defaultSchema: {
    businessInfo: {
      name: "VOLT Supply",
      tagline: "Limited sneakers & streetwear. Drops every Friday.",
      email: "support@voltsupply.in",
      whatsapp: "919900112233",
    },
    sections: [
      {
        id: "highlights",
        type: "STORE_HIGHLIGHTS",
        props: {
          variant: "bar",
          items: [
            { icon: "truck", title: "Free shipping", description: "On orders over ₹2,999" },
            { icon: "badge-check", title: "100% authentic", description: "Verified pairs only" },
            { icon: "refresh", title: "7-day exchange", description: "Size swaps on us" },
            { icon: "lock", title: "Secure checkout", description: "UPI, cards & COD" },
          ],
        },
      },
      {
        id: "drop",
        type: "PRODUCT_FEATURED_DROP",
        props: {
          eyebrow: "Live drop",
          heading: "VOLT Runner 01 — Acid Lime",
          subheading: "Our first in-house silhouette. Featherlight knit upper, carbon-plated midsole. Only 300 pairs, never restocked.",
          product: {
            id: "volt-runner-01",
            title: "VOLT Runner 01 — Acid Lime",
            pricePaise: 899900,
            compareAtPricePaise: 1199900,
            image: image("1606107557195-0e29a4b5b4aa", "Neon lime running sneaker"),
            badge: "Limited",
          },
          highlights: ["Numbered box & certificate", "Carbon-plated midsole", "Ships within 48 hours", "Max 2 pairs per customer"],
          dropEndsAt: "2027-01-31T18:30:00.000Z",
          ctaLabel: "Cop now",
        },
      },
      {
        id: "products",
        type: "PRODUCT_GRID_INTERACTIVE",
        props: {
          eyebrow: "The vault",
          heading: "Fresh heat",
          subheading: "Hand-picked pairs and accessories. Once they're gone, they're gone.",
          columns: 4,
          ctaLabel: "Add to bag",
          demoProducts: [
            { id: "court-low-wheat", title: "Court Low 'Wheat'", pricePaise: 1099900, image: image("1549298916-b41d501d3772", "Tan leather sneaker", 800), category: "Sneakers", badge: "Hot" },
            { id: "midnight-knit", title: "Midnight Knit Runner", pricePaise: 749900, compareAtPricePaise: 899900, image: image("1491553895911-0055eca6402d", "Black knit sneaker", 800), category: "Sneakers" },
            { id: "crimson-racer", title: "Crimson Racer", pricePaise: 1349900, image: image("1542291026-7eec264c27ff", "Red running sneaker", 800), category: "Sneakers", badge: "New" },
            { id: "pastel-shadow", title: "Pastel Shadow Low", pricePaise: 999900, image: image("1595950653106-6c9ebd614d3a", "Pastel layered sneaker", 800), category: "Sneakers" },
            { id: "studio-headphones", title: "Studio Wireless Headphones", pricePaise: 1299900, compareAtPricePaise: 1599900, image: image("1505740420928-5e560c06d30e", "Wireless headphones", 800), category: "Tech" },
            { id: "field-watch", title: "Field Watch Minimal", pricePaise: 649900, image: image("1523275335684-37898b6baf30", "Minimal wrist watch", 800), category: "Accessories" },
            { id: "smart-band", title: "Pulse Smart Band", pricePaise: 399900, image: image("1546868871-7041f2a55e12", "Smartwatch", 800), category: "Tech" },
            { id: "shade-01", title: "Shade 01 Sunglasses", pricePaise: 249900, compareAtPricePaise: 299900, image: image("1572635196237-14b3f281503f", "Sunglasses", 800), category: "Accessories" },
          ],
        },
      },
      {
        id: "testimonials",
        type: "TESTIMONIALS_MARQUEE",
        props: {
          heading: "The community has spoken",
          speed: "fast",
          testimonials: [
            { quote: "Copped the Runner 01 in 40 seconds. Packaging is insane.", author: "Aditya K.", role: "Verified buyer", rating: 5 },
            { quote: "Legit pairs, super fast shipping to Pune.", author: "Neha S.", role: "Verified buyer", rating: 5 },
            { quote: "Size exchange was painless. Customer for life.", author: "Faiz R.", role: "Verified buyer", rating: 5 },
            { quote: "Best drop experience in India, no bots, no drama.", author: "Kunal M.", role: "Verified buyer", rating: 5 },
          ],
        },
      },
      {
        id: "cta",
        type: "CTA_BANNER",
        props: {
          heading: "Never miss a drop",
          subheading: "Join the WhatsApp list for 30-minute early access before every release.",
          primaryCta: { label: "Join on WhatsApp", href: "https://wa.me/919900112233?text=Add%20me%20to%20the%20drop%20list" },
          variant: "gradient",
        },
      },
      footer("footer", {
        columns: [
          { title: "Shop", links: [{ label: "New arrivals", href: "#products" }, { label: "Live drop", href: "#drop" }] },
          { title: "Help", links: [{ label: "Shipping", href: "#" }, { label: "Exchanges", href: "#" }, { label: "Contact", href: "mailto:support@voltsupply.in" }] },
        ],
        showNewsletter: true,
        newsletterHeading: "Drop alerts in your inbox",
        socials: [
          { platform: "instagram", href: "https://instagram.com/" },
          { platform: "youtube", href: "https://youtube.com/" },
        ],
      }),
    ],
  },
};

const artisanBakery: TemplateDefinitionInput = {
  slug: "artisan-bakery",
  name: "Artisan Bakery & Cafe",
  description: "A warm, appetising storefront for bakeries, cafes and home bakers.",
  category: "ECOMMERCE",
  animationPreset: "BOUNCY",
  defaultPaletteId: "rose-bakery",
  previewImage: img("1555507036-ab1f4038808a", 800),
  defaultSchema: {
    businessInfo: {
      name: "Butter & Bloom Bakery",
      tagline: "Small-batch sourdough, viennoiserie and celebration cakes.",
      email: "orders@butterandbloom.in",
      phone: "+91 99000 45678",
      whatsapp: "919900045678",
      address: "Bandra West, Mumbai",
    },
    sections: [
      {
        id: "hero",
        type: "HERO_SPLIT_SHOWCASE",
        props: {
          eyebrow: "Baked fresh every morning",
          heading: "Real butter. Slow dough. Pure joy.",
          subheading:
            "Naturally leavened breads, flaky croissants and custom cakes baked in small batches. Order by 8 pm for next-morning delivery.",
          primaryCta: { label: "Order now", href: "#menu" },
          secondaryCta: { label: "Custom cakes", href: "#contact" },
          image: image("1555507036-ab1f4038808a", "Freshly baked croissants"),
          imagePosition: "right",
          stats: [
            { value: "48 hr", label: "Sourdough ferment" },
            { value: "0", label: "Preservatives" },
            { value: "4.9★", label: "Zomato rating" },
          ],
        },
      },
      {
        id: "menu",
        type: "PRODUCT_GRID_INTERACTIVE",
        props: {
          eyebrow: "The menu",
          heading: "Today's bake",
          subheading: "Everything is made from scratch with French butter and stone-ground flour.",
          columns: 3,
          ctaLabel: "Add to box",
          demoProducts: [
            { id: "classic-sourdough", title: "Classic Country Sourdough", pricePaise: 32000, image: image("1509440159596-0249088772ff", "Sourdough loaf", 800), category: "Breads", badge: "Bestseller" },
            { id: "butter-croissant", title: "Butter Croissant (Box of 4)", pricePaise: 48000, image: image("1555507036-ab1f4038808a", "Butter croissants", 800), category: "Viennoiserie" },
            { id: "choc-chip-cookies", title: "Brown Butter Choc Chip Cookies", pricePaise: 36000, compareAtPricePaise: 42000, image: image("1558961363-fa8fdf82db35", "Chocolate chip cookies", 800), category: "Cookies" },
            { id: "berry-celebration-cake", title: "Berry Celebration Cake (1 kg)", pricePaise: 185000, image: image("1578985545062-69928b1d9587", "Chocolate celebration cake", 800), category: "Cakes", badge: "Pre-order" },
            { id: "cold-brew", title: "House Cold Brew (500 ml)", pricePaise: 29000, image: image("1495474472287-4d71bcdd2085", "Coffee cup", 800), category: "Coffee" },
            { id: "cafe-latte-beans", title: "Cafe Blend Beans (250 g)", pricePaise: 65000, image: image("1509042239860-f550ce710b93", "Latte art", 800), category: "Coffee" },
          ],
        },
      },
      {
        id: "highlights",
        type: "STORE_HIGHLIGHTS",
        props: {
          variant: "cards",
          items: [
            { icon: "truck", title: "Morning delivery", description: "7–10 am across Bandra, Khar & Santacruz." },
            { icon: "leaf", title: "Clean ingredients", description: "No premixes, no preservatives, ever." },
            { icon: "gift", title: "Gift boxes", description: "Handwritten notes on every order." },
            { icon: "coffee", title: "Cafe open daily", description: "Drop by for coffee and a warm bake." },
          ],
        },
      },
      {
        id: "testimonials",
        type: "TESTIMONIALS_MARQUEE",
        props: {
          heading: "Crumbs of love",
          speed: "normal",
          testimonials: [
            { quote: "The best croissant in Mumbai, and I've tried them all.", author: "Sneha Kulkarni", rating: 5, avatar: avatar("1517841905240-472988babdf9", "Sneha Kulkarni") },
            { quote: "Ordered a custom cake for my mum's 60th. Everyone asked where it was from!", author: "Rehan Qureshi", rating: 5, avatar: avatar("1506794778202-cad84cf45f1d", "Rehan Qureshi") },
            { quote: "Their sourdough subscription is the highlight of my week.", author: "Anjali Gupta", rating: 5, avatar: avatar("1580489944761-15a19d654956", "Anjali Gupta") },
          ],
        },
      },
      {
        id: "contact",
        type: "CONTACT_INQUIRY_FORM",
        props: {
          eyebrow: "Custom orders",
          heading: "Planning a celebration?",
          subheading: "Tell us the date, servings and flavours you love. We'll send a quote on WhatsApp.",
          channel: "whatsapp",
          submitLabel: "Get a quote",
          hours: [
            { day: "Tue – Sun", time: "08:00 – 21:00" },
            { day: "Monday", time: "Closed" },
          ],
        },
      },
      footer("footer", {
        columns: [
          { title: "Shop", links: [{ label: "Today's bake", href: "#menu" }, { label: "Custom cakes", href: "#contact" }] },
        ],
        showNewsletter: true,
        newsletterHeading: "Weekly specials, fresh from the oven",
        socials: [{ platform: "instagram", href: "https://instagram.com/" }, { platform: "whatsapp", href: "https://wa.me/919900045678" }],
      }),
    ],
  },
};

const boutiqueFashion: TemplateDefinitionInput = {
  slug: "boutique-fashion",
  name: "Boutique Fashion",
  description: "An elegant, editorial storefront for fashion labels and boutiques.",
  category: "ECOMMERCE",
  animationPreset: "CINEMATIC",
  defaultPaletteId: "warm-sand",
  previewImage: img("1483985988355-763728e1935b", 800),
  defaultSchema: {
    businessInfo: {
      name: "Maison Saanjh",
      tagline: "Handwoven silhouettes for the modern Indian wardrobe.",
      email: "care@maisonsaanjh.com",
      whatsapp: "919811223344",
      address: "Shahpur Jat, New Delhi",
    },
    sections: [
      {
        id: "hero",
        type: "HERO_CENTERED_MINIMAL",
        props: {
          eyebrow: "The Monsoon Edit",
          heading: "Woven slowly. Worn endlessly.",
          subheading: "Handloom cottons and silks, cut in relaxed silhouettes and made in small batches by artisans in Chanderi and Varanasi.",
          backgroundImage: image("1483985988355-763728e1935b", "Woman shopping for clothes", 1920),
          primaryCta: { label: "Shop the edit", href: "#collection" },
          secondaryCta: { label: "Lookbook", href: "#lookbook" },
        },
      },
      {
        id: "collection",
        type: "PRODUCT_GRID_INTERACTIVE",
        props: {
          eyebrow: "New arrivals",
          heading: "The collection",
          columns: 3,
          ctaLabel: "Add to bag",
          demoProducts: [
            { id: "marigold-lounge-set", title: "Marigold Lounge Co-ord", pricePaise: 689000, image: image("1515886657613-9f3515b0c78f", "Model in a marigold co-ord set", 800), hoverImage: image("1539109136881-3be0616acf4b", "Model in a long overcoat", 800), category: "Co-ords", badge: "New" },
            { id: "silk-wrap-dress", title: "Handloom Silk Overcoat", pricePaise: 1249000, image: image("1539109136881-3be0616acf4b", "Model in a long overcoat", 800), category: "Outerwear" },
            { id: "crimson-tee-overshirt", title: "Crimson Tee & Overshirt", pricePaise: 549000, compareAtPricePaise: 649000, image: image("1529139574466-a303027c1d8b", "Model in a red tee and black overshirt", 800), category: "Tops" },
            { id: "handknit-pullover", title: "Handknit Cotton Pullover", pricePaise: 329000, image: image("1434389677669-e08b4cac3105", "Cream knit pullover on a hanger", 800), category: "Knitwear" },
            { id: "capsule-rail", title: "Capsule Wardrobe Edit (5 pcs)", pricePaise: 1459000, image: image("1490481651871-ab68de25d43d", "Neutral capsule wardrobe on a rail", 800), category: "Edits" },
            { id: "sage-cotton-shirt", title: "Sage Handloom Shirt", pricePaise: 389000, image: image("1523381210434-271e8be1f52b", "Sage shirts on wooden hangers", 800), category: "Tops" },
          ],
        },
      },
      {
        id: "lookbook",
        type: "PORTFOLIO_GALLERY",
        props: {
          eyebrow: "Lookbook",
          heading: "Monsoon, in motion",
          layout: "masonry",
          items: [
            { image: image("1445205170230-053b83016050", "Boutique clothing rail"), title: "The Atelier", category: "Behind the scenes" },
            { image: image("1515886657613-9f3515b0c78f", "Model portrait") },
            { image: image("1529139574466-a303027c1d8b", "Model in red against teal"), title: "Colour Theory", category: "Editorial" },
            { image: image("1483985988355-763728e1935b", "Shopping bags") },
            { image: image("1539109136881-3be0616acf4b", "Model in silk"), title: "Silk Route", category: "Campaign" },
          ],
        },
      },
      {
        id: "highlights",
        type: "STORE_HIGHLIGHTS",
        props: {
          variant: "cards",
          items: [
            { icon: "scissors", title: "Made to measure", description: "Free alterations within 30 days." },
            { icon: "leaf", title: "Natural fibres", description: "Handloom cotton, linen and silk." },
            { icon: "truck", title: "Free shipping", description: "Across India on all orders." },
            { icon: "refresh", title: "Easy returns", description: "15-day returns, no questions." },
          ],
        },
      },
      footer("footer", {
        tagline: "Handwoven silhouettes for the modern Indian wardrobe.",
        columns: [
          { title: "Shop", links: [{ label: "New arrivals", href: "#collection" }, { label: "Lookbook", href: "#lookbook" }] },
          { title: "Client care", links: [{ label: "Size guide", href: "#" }, { label: "Shipping & returns", href: "#" }, { label: "Contact", href: "mailto:care@maisonsaanjh.com" }] },
        ],
        showNewsletter: true,
        newsletterHeading: "First access to new collections",
        socials: [{ platform: "instagram", href: "https://instagram.com/" }],
      }),
    ],
  },
};

const digitalStore: TemplateDefinitionInput = {
  slug: "digital-store",
  name: "Digital & Course Store",
  description: "Sell courses, templates and digital downloads with a clean, trustworthy storefront.",
  category: "ECOMMERCE",
  animationPreset: "SUBTLE",
  defaultPaletteId: "royal-indigo",
  previewImage: img("1516321318423-f06f85e504b3", 800),
  defaultSchema: {
    businessInfo: {
      name: "Skillforge Academy",
      tagline: "Practical courses for designers and developers.",
      email: "learn@skillforge.academy",
      whatsapp: "919845012345",
    },
    sections: [
      {
        id: "hero",
        type: "HERO_SPLIT_SHOWCASE",
        props: {
          eyebrow: "12,000+ students · lifetime access",
          heading: "Learn the skills that get you hired.",
          subheading: "Project-based courses in UI design, React and freelancing, taught by working professionals. Learn at your pace, keep the content forever.",
          primaryCta: { label: "Browse courses", href: "#courses" },
          secondaryCta: { label: "Free starter kit", href: "#cta" },
          image: image("1516321318423-f06f85e504b3", "Student learning on a laptop"),
          imagePosition: "left",
          stats: [
            { value: "12k+", label: "Students" },
            { value: "4.8★", label: "Avg. rating" },
            { value: "60+", label: "Hours of video" },
          ],
        },
      },
      {
        id: "why",
        type: "BENTO_FEATURE_GRID",
        props: {
          eyebrow: "Why Skillforge",
          heading: "Built for real-world results",
          items: [
            { title: "Learn by building", description: "Every course ends with a portfolio-ready project reviewed by mentors.", image: image("1517694712202-14dd9538aa97", "Code on a laptop screen", 900), size: "lg" },
            { title: "Lifetime access", description: "Pay once, get every future update.", icon: "lock", size: "sm" },
            { title: "Community", description: "4,000-member Discord with weekly live Q&As.", icon: "users", size: "sm" },
            { title: "Certificates", description: "Shareable certificates recruiters actually recognise.", icon: "award", size: "md" },
          ],
        },
      },
      {
        id: "courses",
        type: "PRODUCT_GRID_INTERACTIVE",
        props: {
          eyebrow: "Catalog",
          heading: "Courses & resources",
          columns: 3,
          ctaLabel: "Enroll now",
          demoProducts: [
            { id: "ui-design-masterclass", title: "UI Design Masterclass", pricePaise: 499900, compareAtPricePaise: 899900, image: image("1561070791-2526d30994b5", "Designer workspace", 800), category: "Courses", badge: "Bestseller" },
            { id: "react-pro", title: "React from Zero to Pro", pricePaise: 599900, image: image("1498050108023-c5249f4df085", "Code editor on laptop", 800), category: "Courses" },
            { id: "freelance-playbook", title: "The Freelance Playbook", pricePaise: 299900, image: image("1434030216411-0b793f4b4173", "Notebook and laptop", 800), category: "Courses" },
            { id: "figma-ui-kit", title: "Figma UI Kit — 600+ components", pricePaise: 149900, image: image("1558655146-9f40138edfeb", "Designer working on a tablet", 800), category: "Templates", badge: "New" },
            { id: "notion-os", title: "Freelancer Notion OS", pricePaise: 79900, image: image("1460925895917-afdab827c52f", "Dashboard on a laptop", 800), category: "Templates" },
            { id: "design-books-bundle", title: "Design Reading List (e-books)", pricePaise: 99900, compareAtPricePaise: 149900, image: image("1481627834876-b7833e8f5570", "Library bookshelves", 800), category: "E-books" },
          ],
        },
      },
      {
        id: "testimonials",
        type: "TESTIMONIALS_MARQUEE",
        props: {
          heading: "Students who leveled up",
          speed: "normal",
          testimonials: [
            { quote: "Landed my first product design job three months after finishing the masterclass.", author: "Pooja Reddy", role: "Product Designer, Swiggy", rating: 5, avatar: avatar("1573496359142-b8d87734a5a2", "Pooja Reddy") },
            { quote: "The React course is the clearest I've ever taken. The projects are gold.", author: "Aman Verma", role: "Frontend Engineer", rating: 5, avatar: avatar("1599566150163-29194dcaad36", "Aman Verma") },
            { quote: "Doubled my freelance rates using the playbook's pricing templates.", author: "Nisha Thomas", role: "Freelance designer", rating: 5, avatar: avatar("1438761681033-6461ffad8d80", "Nisha Thomas") },
          ],
        },
      },
      {
        id: "cta",
        type: "CTA_BANNER",
        props: {
          heading: "Not sure where to start?",
          subheading: "Get our free starter kit: a 7-day roadmap, resource list and 2 sample lessons.",
          primaryCta: { label: "Send me the kit", href: "mailto:learn@skillforge.academy?subject=Starter%20kit" },
          secondaryCta: { label: "Ask on WhatsApp", href: "https://wa.me/919845012345" },
          variant: "solid",
        },
      },
      footer("footer", {
        columns: [
          { title: "Learn", links: [{ label: "All courses", href: "#courses" }, { label: "Templates", href: "#courses" }] },
          { title: "Support", links: [{ label: "Refund policy", href: "#" }, { label: "Contact", href: "mailto:learn@skillforge.academy" }] },
        ],
        showNewsletter: true,
        newsletterHeading: "Free lessons every week",
        socials: [{ platform: "youtube", href: "https://youtube.com/" }, { platform: "linkedin", href: "https://linkedin.com/" }],
      }),
    ],
  },
};

const organicWellness: TemplateDefinitionInput = {
  slug: "organic-wellness",
  name: "Organic & Wellness",
  description: "A fresh, natural storefront for skincare, wellness and organic food brands.",
  category: "ECOMMERCE",
  animationPreset: "SUBTLE",
  defaultPaletteId: "emerald-organic",
  previewImage: img("1556228578-8c89e6adf883", 800),
  defaultSchema: {
    businessInfo: {
      name: "Vana Botanicals",
      tagline: "Ayurveda-inspired skincare, made clean.",
      email: "hello@vanabotanicals.in",
      whatsapp: "919886655443",
      address: "Rishikesh, Uttarakhand",
    },
    sections: [
      {
        id: "hero",
        type: "HERO_SPLIT_SHOWCASE",
        props: {
          eyebrow: "Certified organic · cruelty-free",
          heading: "Skincare rooted in nature.",
          subheading: "Cold-pressed oils, wild-harvested herbs and zero synthetic fragrance. Formulated in the Himalayas, loved across India.",
          primaryCta: { label: "Shop bestsellers", href: "#shop" },
          secondaryCta: { label: "Our ingredients", href: "#why" },
          image: image("1556228578-8c89e6adf883", "Natural skincare bottles"),
          imagePosition: "right",
          stats: [
            { value: "100%", label: "Plant-based" },
            { value: "50k+", label: "Happy customers" },
            { value: "0", label: "Parabens or sulphates" },
          ],
        },
      },
      {
        id: "highlights",
        type: "STORE_HIGHLIGHTS",
        props: {
          variant: "bar",
          items: [
            { icon: "leaf", title: "Certified organic", description: "ECOCERT ingredients" },
            { icon: "truck", title: "Free shipping", description: "Orders over ₹999" },
            { icon: "heart", title: "Cruelty-free", description: "Never tested on animals" },
            { icon: "package", title: "Plastic-neutral", description: "Glass & recycled packaging" },
          ],
        },
      },
      {
        id: "shop",
        type: "PRODUCT_GRID_INTERACTIVE",
        props: {
          eyebrow: "Bestsellers",
          heading: "Shop the ritual",
          columns: 4,
          ctaLabel: "Add to cart",
          demoProducts: [
            { id: "kumkumadi-serum", title: "Kumkumadi Glow Serum", pricePaise: 129900, compareAtPricePaise: 159900, image: image("1608248597279-f99d160bfcbc", "Serum dropper bottle", 800), category: "Face", badge: "Bestseller" },
            { id: "neem-clay-mask", title: "Neem & Tulsi Clay Mask", pricePaise: 54900, image: image("1570172619644-dfd03ed5d881", "Woman relaxing with a face mask", 800), category: "Face" },
            { id: "rose-face-ritual", title: "Rose & Saffron Face Ritual", pricePaise: 89900, image: image("1512290923902-8a9f81dc236c", "Facial treatment with natural products", 800), category: "Face" },
            { id: "vetiver-perfume", title: "Vetiver Botanical Perfume", pricePaise: 64900, image: image("1585386959984-a4155224a1ad", "Perfume bottle", 800), category: "Body" },
            { id: "skin-kit", title: "Daily Glow Kit", pricePaise: 249900, compareAtPricePaise: 299900, image: image("1556228578-8c89e6adf883", "Skincare kit", 800), category: "Kits", badge: "Save 17%" },
            { id: "superfood-bowl-mix", title: "Superfood Breakfast Mix", pricePaise: 44900, image: image("1512621776951-a57141f2eefd", "Superfood bowl", 800), category: "Wellness" },
            { id: "green-detox", title: "Green Detox Blend", pricePaise: 39900, image: image("1610832958506-aa56368176cf", "Fresh fruits", 800), category: "Wellness" },
            { id: "yoga-calm-tea", title: "Yoga Calm Herbal Tea", pricePaise: 34900, image: image("1544367567-0f2fcb009e0b", "Yoga practice", 800), category: "Wellness" },
          ],
        },
      },
      {
        id: "why",
        type: "BENTO_FEATURE_GRID",
        props: {
          eyebrow: "Our promise",
          heading: "What goes in matters",
          items: [
            { title: "Wild-harvested in the Himalayas", description: "We partner with 40 farming families who forage herbs at peak potency.", image: image("1441974231531-c6227db76b6e", "Sunlit forest", 900), size: "lg" },
            { title: "Small-batch", description: "Made fresh every month.", icon: "flame", size: "sm" },
            { title: "Dermatologist tested", description: "Safe for sensitive skin.", icon: "shield-check", size: "sm" },
            { title: "Rooted in Ayurveda", description: "Time-tested formulations, backed by modern skin science.", icon: "leaf", size: "md" },
          ],
        },
      },
      {
        id: "testimonials",
        type: "TESTIMONIALS_MARQUEE",
        props: {
          heading: "Real skin, real results",
          speed: "slow",
          testimonials: [
            { quote: "The Kumkumadi serum cleared my pigmentation in six weeks. Obsessed.", author: "Ritika Bansal", role: "Verified buyer", rating: 5, avatar: avatar("1544005313-94ddf0286df2", "Ritika Bansal") },
            { quote: "Finally a brand that is genuinely clean and actually works.", author: "Harsh Vardhan", role: "Verified buyer", rating: 5 },
            { quote: "The packaging is beautiful and the products smell divine.", author: "Kavya Pillai", role: "Verified buyer", rating: 5, avatar: avatar("1517841905240-472988babdf9", "Kavya Pillai") },
          ],
        },
      },
      footer("footer", {
        tagline: "Ayurveda-inspired skincare, made clean.",
        columns: [
          { title: "Shop", links: [{ label: "Face", href: "#shop" }, { label: "Body", href: "#shop" }, { label: "Wellness", href: "#shop" }] },
          { title: "About", links: [{ label: "Ingredients", href: "#why" }, { label: "Contact", href: "mailto:hello@vanabotanicals.in" }] },
        ],
        showNewsletter: true,
        newsletterHeading: "Rituals, offers & skin tips",
        socials: [{ platform: "instagram", href: "https://instagram.com/" }, { platform: "whatsapp", href: "https://wa.me/919886655443" }],
      }),
    ],
  },
};

export const TEMPLATE_DEFINITIONS: TemplateDefinitionInput[] = [
  bentoCreator,
  agencyBold,
  localClinic,
  editorialMinimal,
  linkInBioPro,
  d2cDrop,
  artisanBakery,
  boutiqueFashion,
  digitalStore,
  organicWellness,
];

/* -------------------------------------------------------------------------- */
/*                                    Runner                                  */
/* -------------------------------------------------------------------------- */

async function main() {
  // Imported after dotenv so DATABASE_URL is available when the client is created.
  const { eq } = await import("drizzle-orm");
  const { db, client } = await import("./index");
  const { templates } = await import("./schema");
  const { templateDefinitionSchema } = await import("../types/template");
  const { PALETTES } = await import("../lib/palettes");
  const { logger } = await import("../lib/logger");

  const paletteIds = new Set<string>(PALETTES.map((p) => p.id));
  let created = 0;
  let updated = 0;
  let unchanged = 0;

  try {
    for (const raw of TEMPLATE_DEFINITIONS) {
      const def = templateDefinitionSchema.parse(raw);
      if (!paletteIds.has(def.defaultPaletteId)) {
        throw new Error(`Template "${def.slug}" references unknown palette "${def.defaultPaletteId}"`);
      }

      const values = {
        slug: def.slug,
        name: def.name,
        description: def.description,
        category: def.category,
        animationPreset: def.animationPreset,
        defaultPaletteId: def.defaultPaletteId,
        previewImage: def.previewImage,
        defaultSchema: def.defaultSchema,
      };

      const [existing] = await db.select().from(templates).where(eq(templates.slug, def.slug));
      if (!existing) {
        await db.insert(templates).values(values);
        created++;
        continue;
      }

      // Postgres jsonb reorders object keys, so compare the stored row after a parse round-trip.
      const stored = templateDefinitionSchema.safeParse({ ...existing, previewImage: existing.previewImage ?? "" });
      const same = stored.success && isDeepStrictEqual(stored.data, def);

      if (same) {
        unchanged++;
        continue;
      }

      await db
        .update(templates)
        .set({ ...values, version: existing.version + 1 })
        .where(eq(templates.id, existing.id));
      updated++;
    }

    logger.info({ created, updated, unchanged, total: TEMPLATE_DEFINITIONS.length }, "templates seeded");
  } finally {
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
