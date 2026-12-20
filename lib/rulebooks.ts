import type { Rulebook, WorkType } from "./types";

export const RULEBOOKS: Record<WorkType, Rulebook> = {
  "video": {
    "label": "Video",
    "tagline": "Product videos, ads and social cuts",
    "decisions": [
      {
        "id": "v_deliverable",
        "label": "Deliverable",
        "category": "deliverable",
        "priority": "high",
        "keywords": [
          "product video",
          "promo video",
          "video ads",
          "ad video",
          "brand film",
          "video"
        ],
        "vagueTerms": [],
        "question": "What exactly should the finished deliverable be — one video, or cuts for several platforms?",
        "riskReason": "Without a clear deliverable, the client may expect more videos than were agreed."
      },
      {
        "id": "v_length",
        "label": "Length",
        "category": "constraint",
        "priority": "high",
        "keywords": [
          "30 seconds",
          "15 seconds",
          "60 seconds",
          "seconds long",
          "30-second",
          "15-second",
          "60-second",
          "60s",
          "30s",
          "15s",
          "2 min",
          "one minute",
          "duration"
        ],
        "vagueTerms": [
          "short"
        ],
        "question": "How long should the video be — e.g. 15, 30 or 60 seconds?",
        "riskReason": "Length changes editing, cost and where the video can run."
      },
      {
        "id": "v_platform",
        "label": "Platform / aspect ratio",
        "category": "constraint",
        "priority": "high",
        "keywords": [
          "instagram",
          "youtube",
          "tiktok",
          "9:16",
          "16:9",
          "1:1",
          "4:5",
          "vertical",
          "square",
          "reels",
          "shorts"
        ],
        "vagueTerms": [],
        "question": "Where will this run — Instagram, YouTube, TikTok — and in what aspect ratio (9:16, 16:9, square)?",
        "riskReason": "Each platform needs a different aspect ratio; reshooting or reframing later is expensive."
      },
      {
        "id": "v_deadline",
        "label": "Deadline",
        "category": "date",
        "priority": "high",
        "keywords": [
          "this weekend",
          "this week",
          "friday",
          "tomorrow",
          "monday",
          "tuesday",
          "wednesday",
          "thursday",
          "saturday",
          "sunday",
          "march",
          "april",
          "may",
          "june",
          "deadline",
          "by the end of"
        ],
        "vagueTerms": [
          "asap",
          "soon",
          "urgent",
          "today",
          "quickly"
        ],
        "question": "What is the exact deadline date?",
        "riskReason": "A vague deadline can turn into a rush job or a missed launch."
      },
      {
        "id": "v_footage",
        "label": "Footage supplier",
        "category": "responsibility",
        "priority": "high",
        "keywords": [
          "i'll send footage",
          "i will send the footage",
          "we'll send footage",
          "we have the footage",
          "send footage",
          "we shoot",
          "you shoot",
          "we film",
          "raw footage",
          "b-roll"
        ],
        "vagueTerms": [],
        "question": "Who supplies the footage — will you send it, or should I shoot it?",
        "riskReason": "If footage arrives late or never arrives, the whole edit stalls."
      },
      {
        "id": "v_music",
        "label": "Music licensing",
        "category": "constraint",
        "priority": "medium",
        "keywords": [
          "music",
          "soundtrack",
          "royalty-free",
          "licensed track",
          "background music"
        ],
        "vagueTerms": [],
        "question": "What music should be used, and is it licensed for commercial use?",
        "riskReason": "Unlicensed music can get the video taken down or the client fined."
      },
      {
        "id": "v_captions",
        "label": "Subtitles / captions",
        "category": "constraint",
        "priority": "medium",
        "keywords": [
          "subtitles",
          "captions",
          "subtitled",
          "captioned"
        ],
        "vagueTerms": [],
        "question": "Should the video include subtitles or captions?",
        "riskReason": "Most social video is watched muted; missing captions lose the message."
      },
      {
        "id": "v_format",
        "label": "Delivery format",
        "category": "constraint",
        "priority": "medium",
        "keywords": [
          "mp4",
          "mov",
          "h.264",
          "h264",
          "delivery format"
        ],
        "vagueTerms": [],
        "question": "What delivery format do you need — MP4, MOV, or something else?",
        "riskReason": "The wrong format can fail to upload or look degraded on the platform."
      },
      {
        "id": "v_resolution",
        "label": "Resolution",
        "category": "constraint",
        "priority": "medium",
        "keywords": [
          "4k",
          "1080p",
          "720p",
          "8k",
          "ultra hd"
        ],
        "vagueTerms": [],
        "question": "What resolution do you need — 1080p, 4K, or another?",
        "riskReason": "Higher resolution means bigger files and longer render/upload times."
      },
      {
        "id": "v_revisions",
        "label": "Revisions",
        "category": "constraint",
        "priority": "medium",
        "keywords": [
          "revisions",
          "revision rounds",
          "rounds of revisions",
          "two rounds",
          "2 rounds",
          "one round",
          "1 round",
          "unlimited revisions"
        ],
        "vagueTerms": [],
        "question": "How many revision rounds are included?",
        "riskReason": "Without a revision limit, feedback loops can run indefinitely."
      },
      {
        "id": "v_usage",
        "label": "Usage rights",
        "category": "constraint",
        "priority": "high",
        "keywords": [
          "paid ads",
          "advertising",
          "tv",
          "buyout",
          "usage rights",
          "commercial use",
          "full rights",
          "paid media"
        ],
        "vagueTerms": [],
        "question": "Where will this be used — organic posts only, paid ads, TV? That changes usage rights.",
        "riskReason": "Paid-media or TV use usually costs more; assuming organic-only can mean relicensing later."
      },
      {
        "id": "v_style",
        "label": "Style / look",
        "category": "constraint",
        "priority": "low",
        "keywords": [
          "cinematic",
          "documentary style",
          "product demo",
          "brand film",
          "testimonial"
        ],
        "vagueTerms": [
          "snappy",
          "cool",
          "premium",
          "professional-looking",
          "modern"
        ],
        "question": "What should the style look like — e.g. cinematic, simple product demo, testimonial?",
        "riskReason": "Style words mean different things to different people, so the first cut can miss expectations."
      }
    ],
    "vagueTerms": [
      {
        "term": "snappy",
        "meaning": "fast cuts or a short length",
        "question": "By '{term}' do you mean fast cuts, a short length, or both?"
      },
      {
        "term": "cool",
        "meaning": "stylish, but in what visual way?",
        "question": "What makes it feel '{term}' to you — colours, music, pace?"
      },
      {
        "term": "premium",
        "meaning": "high-end look, which usually takes longer to produce",
        "question": "What does '{term}' look like for you — e.g. cinematic, minimal studio look?"
      },
      {
        "term": "asap",
        "meaning": "as soon as possible, but with no actual date",
        "question": "What date does '{term}' mean — is there a launch or event driving it?"
      },
      {
        "term": "soon",
        "meaning": "sometime soon, with no date attached",
        "question": "By what date do you need this '{term}'?"
      },
      {
        "term": "short",
        "meaning": "short compared to what — 15, 30 or 60 seconds?",
        "question": "How short is '{term}' — 15, 30 or 60 seconds?"
      },
      {
        "term": "professional-looking",
        "meaning": "polished, but no reference given",
        "question": "Can you share a video you like so '{term}' means the same thing to both of us?"
      },
      {
        "term": "modern",
        "meaning": "current-looking, but in what way?",
        "question": "Which recent video feels '{term}' in the way you mean?"
      }
    ]
  },
  "graphic": {
    "label": "Graphic design",
    "tagline": "Logos, posters, print and social graphics",
    "decisions": [
      {
        "id": "g_deliverables",
        "label": "Deliverables",
        "category": "deliverable",
        "priority": "high",
        "keywords": [
          "logo",
          "poster",
          "brochure",
          "menu",
          "business card",
          "business cards",
          "social posts",
          "social media posts",
          "flyer",
          "packaging",
          "banner"
        ],
        "vagueTerms": [],
        "question": "Exactly which items do you need — e.g. logo only, or logo plus posters and social posts?",
        "riskReason": "Each extra deliverable adds design time; 'a few graphics' can quietly become ten."
      },
      {
        "id": "g_concepts",
        "label": "Concepts count",
        "category": "constraint",
        "priority": "medium",
        "keywords": [
          "3 concepts",
          "three concepts",
          "2 concepts",
          "two concepts",
          "concepts to choose",
          "options to choose"
        ],
        "vagueTerms": [
          "few options"
        ],
        "question": "How many concepts should I show — one direction, or 2–3 to choose from?",
        "riskReason": "More concepts means more upfront design work before anything is chosen."
      },
      {
        "id": "g_formats",
        "label": "File formats",
        "category": "constraint",
        "priority": "high",
        "keywords": [
          "print-ready",
          "print ready",
          "vector",
          "eps",
          "svg",
          "pdf",
          "png",
          "jpeg",
          "file formats",
          "ai file"
        ],
        "vagueTerms": [],
        "question": "Which file formats do you need — print-ready PDF, PNG for web, editable source files?",
        "riskReason": "A printer asking for CMYK print-ready files when only PNGs exist causes delays and rework."
      },
      {
        "id": "g_usage",
        "label": "Usage",
        "category": "constraint",
        "priority": "high",
        "keywords": [
          "print",
          "web only",
          "merch",
          "merchandise",
          "packaging",
          "signage",
          "social media only"
        ],
        "vagueTerms": [],
        "question": "Where will this be used — print, web only, merchandise? Usage affects licensing and price.",
        "riskReason": "Merchandise or print licences cost more than web-only use."
      },
      {
        "id": "g_brand",
        "label": "Brand guidelines",
        "category": "constraint",
        "priority": "medium",
        "keywords": [
          "brand guidelines",
          "style guide",
          "brand guide",
          "we have a logo",
          "brand assets",
          "existing logo"
        ],
        "vagueTerms": [],
        "question": "Do you have brand guidelines or an existing logo I should follow?",
        "riskReason": "Designing against unknown brand rules usually means a rejected first round."
      },
      {
        "id": "g_fonts",
        "label": "Fonts & colours ownership",
        "category": "responsibility",
        "priority": "low",
        "keywords": [
          "fonts",
          "font files",
          "colours",
          "colors",
          "colour palette",
          "color palette"
        ],
        "vagueTerms": [],
        "question": "Are fonts and colours already decided, and do you own licences for the fonts?",
        "riskReason": "Unlicensed fonts used in a commercial logo can create legal costs later."
      },
      {
        "id": "g_dimensions",
        "label": "Dimensions / size",
        "category": "constraint",
        "priority": "medium",
        "keywords": [
          "a4",
          "a3",
          "a5",
          "1080x1080",
          "1920x1080",
          "dimensions",
          "size in",
          "millimetres",
          "inches"
        ],
        "vagueTerms": [],
        "question": "What size does each item need to be — A4 for print, 1080×1080 for social, or another?",
        "riskReason": "Designing at the wrong size means blurry print or awkward crops on social feeds."
      },
      {
        "id": "g_source",
        "label": "Source files",
        "category": "constraint",
        "priority": "high",
        "keywords": [
          "source files",
          "source file",
          "editable files",
          "editable",
          "native files",
          "working files"
        ],
        "vagueTerms": [],
        "question": "Do you need the editable source files (e.g. AI/Figma), or only final exports?",
        "riskReason": "Source files let the client edit later — and are usually priced separately."
      },
      {
        "id": "g_revisions",
        "label": "Revisions",
        "category": "constraint",
        "priority": "medium",
        "keywords": [
          "revisions",
          "revision rounds",
          "rounds of revisions",
          "two rounds",
          "2 rounds",
          "one round",
          "1 round"
        ],
        "vagueTerms": [],
        "question": "How many revision rounds are included?",
        "riskReason": "Without a revision limit, feedback loops can run indefinitely."
      },
      {
        "id": "g_deadline",
        "label": "Deadline",
        "category": "date",
        "priority": "high",
        "keywords": [
          "this weekend",
          "this week",
          "friday",
          "tomorrow",
          "monday",
          "tuesday",
          "wednesday",
          "thursday",
          "saturday",
          "march",
          "april",
          "may",
          "june",
          "deadline"
        ],
        "vagueTerms": [
          "asap",
          "soon",
          "urgent"
        ],
        "question": "What is the exact deadline date?",
        "riskReason": "A vague deadline can turn into a rush job or a missed print slot."
      }
    ],
    "vagueTerms": [
      {
        "term": "premium",
        "meaning": "high-end feel, but no reference given",
        "question": "What does '{term}' look like for your brand — e.g. minimal, luxe typography?"
      },
      {
        "term": "minimal",
        "meaning": "few elements, but how sparse?",
        "question": "How '{term}' should it be — lots of white space, or just uncluttered?"
      },
      {
        "term": "modern",
        "meaning": "current-looking, but in what way?",
        "question": "Which design feels '{term}' in the way you mean?"
      },
      {
        "term": "asap",
        "meaning": "as soon as possible, but with no actual date",
        "question": "What date does '{term}' mean — is there a print or launch deadline?"
      },
      {
        "term": "clean",
        "meaning": "uncluttered, but no style reference given",
        "question": "Can you share an example of the '{term}' look you want?"
      },
      {
        "term": "bold",
        "meaning": "strong colours/type, or a bold message?",
        "question": "By '{term}' do you mean strong colours and type, or a strong message?"
      }
    ]
  },
  "web": {
    "label": "Website",
    "tagline": "New sites, landing pages and redesigns",
    "decisions": [
      {
        "id": "w_deliverable",
        "label": "Site type / deliverable",
        "category": "deliverable",
        "priority": "high",
        "keywords": [
          "website",
          "web site",
          "landing page",
          "one-pager",
          "online store"
        ],
        "vagueTerms": [
          "modern",
          "fast",
          "clean",
          "simple"
        ],
        "question": "Is this a full website, a single landing page, or a redesign of an existing site?",
        "riskReason": "A landing page and a multi-page site are very different amounts of work."
      },
      {
        "id": "w_pages",
        "label": "Page count",
        "category": "deliverable",
        "priority": "high",
        "keywords": [
          "landing page",
          "one page",
          "one-page",
          "single page",
          "pages",
          "page website"
        ],
        "vagueTerms": [],
        "question": "How many pages — one landing page, or around five (home, about, services, contact)?",
        "riskReason": "Page count drives design, build and content effort directly."
      },
      {
        "id": "w_features",
        "label": "Features",
        "category": "feature",
        "priority": "high",
        "keywords": [
          "booking",
          "contact form",
          "login",
          "e-commerce",
          "ecommerce",
          "payment",
          "shop",
          "blog",
          "gallery",
          "newsletter signup",
          "enquiry form"
        ],
        "vagueTerms": [],
        "question": "Which features must the site have — contact form, booking, payments, blog?",
        "riskReason": "Bookings and payments add integrations, testing and security work."
      },
      {
        "id": "w_cms",
        "label": "CMS / platform",
        "category": "feature",
        "priority": "medium",
        "keywords": [
          "wordpress",
          "webflow",
          "no cms",
          "shopify",
          "wix",
          "custom build",
          "html"
        ],
        "vagueTerms": [],
        "question": "Should the site be editable by you afterwards (WordPress/Webflow), or a fixed custom build?",
        "riskReason": "A CMS the client can't use leads to constant small-update requests."
      },
      {
        "id": "w_hosting",
        "label": "Hosting & domain",
        "category": "responsibility",
        "priority": "medium",
        "keywords": [
          "hosting",
          "domain",
          "our host",
          "your host",
          "we have hosting",
          "server"
        ],
        "vagueTerms": [],
        "question": "Who handles hosting and the domain name — you, or should I set them up?",
        "riskReason": "Launching on a server nobody owns stalls go-live."
      },
      {
        "id": "w_content",
        "label": "Content owner",
        "category": "responsibility",
        "priority": "high",
        "keywords": [
          "we'll provide copy",
          "we will provide copy",
          "content ready",
          "copy ready",
          "you write",
          "we have the content",
          "content provided",
          "we'll write"
        ],
        "vagueTerms": [],
        "question": "Who writes the text and supplies photos — is the content ready, or should I write it?",
        "riskReason": "Sites rarely launch on time because content arrives last minute or never."
      },
      {
        "id": "w_integrations",
        "label": "Integrations",
        "category": "feature",
        "priority": "medium",
        "keywords": [
          "instagram feed",
          "google maps",
          "crm",
          "stripe",
          "paypal",
          "mailchimp",
          "google analytics",
          "maps"
        ],
        "vagueTerms": [],
        "question": "Does the site need integrations — Instagram feed, Google Maps, payments, a CRM?",
        "riskReason": "Each integration needs accounts, keys and testing."
      },
      {
        "id": "w_devices",
        "label": "Devices / responsive",
        "category": "feature",
        "priority": "medium",
        "keywords": [
          "mobile-first",
          "mobile first",
          "responsive",
          "mobile-friendly",
          "works on phones",
          "phone-friendly"
        ],
        "vagueTerms": [],
        "question": "Should the site be mobile-first / fully responsive?",
        "riskReason": "Most visitors arrive on phones; a desktop-only layout loses them."
      },
      {
        "id": "w_accessibility",
        "label": "Accessibility",
        "category": "constraint",
        "priority": "medium",
        "keywords": [
          "wcag",
          "accessible",
          "accessibility",
          "screen reader",
          "contrast"
        ],
        "vagueTerms": [],
        "question": "Does the site need to meet accessibility standards (e.g. WCAG AA)?",
        "riskReason": "Retrofitting accessibility is far slower than building it in."
      },
      {
        "id": "w_revisions",
        "label": "Revisions",
        "category": "constraint",
        "priority": "medium",
        "keywords": [
          "revisions",
          "revision rounds",
          "rounds of revisions",
          "two rounds",
          "2 rounds",
          "one round"
        ],
        "vagueTerms": [],
        "question": "How many revision rounds are included?",
        "riskReason": "Without a revision limit, feedback loops can run indefinitely."
      },
      {
        "id": "w_deadline",
        "label": "Deadline",
        "category": "date",
        "priority": "high",
        "keywords": [
          "this week",
          "friday",
          "tomorrow",
          "monday",
          "tuesday",
          "wednesday",
          "thursday",
          "march",
          "april",
          "may",
          "june",
          "deadline",
          "launch on"
        ],
        "vagueTerms": [
          "asap",
          "soon",
          "ready soon"
        ],
        "question": "What is the exact deadline or launch date?",
        "riskReason": "A vague deadline can turn into a rush build or a missed launch."
      },
      {
        "id": "w_ownership",
        "label": "Ownership / handover",
        "category": "constraint",
        "priority": "medium",
        "keywords": [
          "you own the code",
          "client owns",
          "we own the site",
          "own the code",
          "source code",
          "handover",
          "full ownership"
        ],
        "vagueTerms": [],
        "question": "Who owns the site and code at handover — you outright, or hosted/maintained by me?",
        "riskReason": "Ownership disputes tend to surface at handover, when leverage is gone."
      }
    ],
    "vagueTerms": [
      {
        "term": "modern",
        "meaning": "current-looking, but no reference site given",
        "question": "Which site feels '{term}' in the way you mean?"
      },
      {
        "term": "fast",
        "meaning": "fast to build, or fast to load?",
        "question": "By '{term}' do you mean quick to launch, or quick-loading pages?"
      },
      {
        "term": "clean",
        "meaning": "uncluttered, but no style reference given",
        "question": "Can you share a site whose '{term}' layout you like?"
      },
      {
        "term": "simple",
        "meaning": "few pages, or visually simple?",
        "question": "By '{term}' do you mean few pages, or a visually simple design?"
      },
      {
        "term": "asap",
        "meaning": "as soon as possible, but with no actual date",
        "question": "What date does '{term}' mean — is there a launch driving it?"
      },
      {
        "term": "soon",
        "meaning": "sometime soon, with no date attached",
        "question": "By what date do you need the site '{term}'?"
      }
    ]
  },
  "other": {
    "label": "Something else",
    "tagline": "Not sure yet — we'll classify from your message",
    "decisions": [],
    "vagueTerms": []
  }
};
