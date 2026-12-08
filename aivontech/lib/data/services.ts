import {
  Smartphone, Globe, Bot, Cpu, Activity, Cloud,
  Server, Code, ShieldCheck, PenTool, TrendingUp,
  Lightbulb
} from "lucide-react";

export const servicesRegistry = [
  {
    id: "mobile-app",
    title: "Mobile App Development",
    image: "/images/services/mobile-app.jpg",
    icon: Smartphone,
    offer: ["Native iOS & Android apps", "Cross-platform React Native", "High-performance architectures"],
    why: ["Capture mobile-first audiences", "Increase customer retention", "Streamline on-the-go operations"],
    deliverables: ["Production source codebase", "App Store & Play Store deployment", "Post-launch maintenance"],
    fullDescription: [
      "We engineer reliable iOS and Android applications built around real user workflows, fast load times, and responsive native ergonomics.",
      "Our team leverages React Native and native platform APIs to share business logic cleanly while preserving smooth 60FPS navigation, offline caching, and secure authentication.",
      "From customer portals and booking apps to internal field-operations tools, every mobile build is structured for long-term maintainability."
    ],
    buildingBlocks: [
      { title: "Strategic Architecture", desc: "Mapping REST/GraphQL endpoints, local persistence, and authentication flows so the app performs reliably even on unstable networks." },
      { title: "Interface Engineering", desc: "Designing accessible layouts aligned with Apple Human Interface Guidelines and Material Design." },
      { title: "Iterative Development", desc: "Building in transparent milestones with testable staging builds for direct feedback." },
      { title: "Deployment Pipeline", desc: "Preparing store assets, release signing, and crash telemetry for smooth App Store and Google Play launches." }
    ],
    technologies: [
      { name: "React Native", iconSrc: "/icons/tech/react.svg" },
      { name: "Android", iconSrc: "/icons/tech/android.svg" },
      { name: "iOS Core", iconSrc: "/icons/tech/apple.svg" },
      { name: "Firebase", iconSrc: "/icons/tech/firebase.svg" },
      { name: "Figma", iconSrc: "/icons/tech/figma.svg" },
    ]
  },
  {
    id: "web-app",
    title: "Web App Development",
    image: "/images/services/web-app.jpg",
    icon: Globe,
    offer: ["Custom web applications", "Next.js & React frontends", "FastAPI & Node.js backends"],
    why: ["Modernize manual workflows", "Serve global users smoothly", "Scale with clean architecture"],
    deliverables: ["Responsive web application", "Documented REST APIs", "Admin & user dashboards"],
    fullDescription: [
      "We architect scalable web applications powered by Next.js App Router on the frontend and typed Python (FastAPI) or Node.js services on the backend.",
      "By separating UI presentation from database transactions and background workers, we keep pages snappy while safely handling growing traffic and data.",
      "Every web build ships with responsive mobile layouts, semantic SEO foundations, clean TypeScript types, and relational PostgreSQL schemas."
    ],
    buildingBlocks: [
      { title: "System Discovery", desc: "Auditing business goals, user roles, and existing data flows to define a realistic implementation scope." },
      { title: "Backend Architecture", desc: "Designing normalized PostgreSQL schemas, Alembic migrations, and authenticated REST endpoints." },
      { title: "Full-Stack Development", desc: "Connecting interactive Next.js components to live backend APIs with proper validation and loading states." },
      { title: "CI/CD & Cloud Sync", desc: "Configuring repeatable builds, automated checks, and cloud hosting for zero-downtime updates." }
    ],
    technologies: [
      { name: "Next.js", iconSrc: "/icons/tech/nextjs.svg" },
      { name: "React", iconSrc: "/icons/tech/react.svg" },
      { name: "TypeScript", iconSrc: "/icons/tech/typescript.svg" },
      { name: "Tailwind CSS", iconSrc: "/icons/tech/tailwindcss.svg" },
      { name: "Vercel", iconSrc: "/icons/tech/vercel.svg" },
    ]
  },
  {
    id: "ai-automation",
    title: "AI & Automation Solutions",
    image: "/images/services/ai-automation.jpg",
    icon: Bot,
    offer: ["Custom LLM integrations", "Document & workflow automation", "Data extraction pipelines"],
    why: ["Reduce repetitive manual work", "Speed up internal decisions", "Ground answers in real data"],
    deliverables: ["Production AI APIs", "RAG indexing pipelines", "Evaluation & monitoring logs"],
    fullDescription: [
      "We build practical AI automation pipelines that connect modern foundation models directly to your business databases, documents, and operational tools.",
      "Instead of generic wrappers, we design grounded Retrieval-Augmented Generation (RAG) workflows, structured data extractors, and automated triage systems tailored to real company tasks.",
      "Strict input validation, cost controls, and human-in-the-loop review gates ensure every automation remains predictable and auditable."
    ],
    buildingBlocks: [
      { title: "Data Pipeline Engineering", desc: "Ingesting, cleaning, and structuring internal documents and database records for reliable retrieval." },
      { title: "Model & Retrieval Design", desc: "Combining lexical and vector search with structured prompts tuned to accuracy and low latency." },
      { title: "Guardrails & Evaluation", desc: "Adding strict schema validation, fallback handling, and output logging to prevent ungrounded responses." },
      { title: "API Integration", desc: "Exposing capabilities through rate-limited FastAPI endpoints ready for web and internal dashboards." }
    ],
    technologies: [
      { name: "Python", iconSrc: "/icons/tech/python.svg" },
      { name: "OpenAI", iconSrc: "/icons/tech/openai.svg" },
      { name: "Docker", iconSrc: "/icons/tech/docker.svg" },
      { name: "AWS", iconSrc: "/icons/tech/aws.svg" },
    ]
  },
  {
    id: "agentic-ai",
    title: "Agentic AI Systems",
    image: "/images/services/agentic-ai.jpg",
    icon: Cpu,
    offer: ["Autonomous tool-using AI agents", "Multi-agent orchestration", "Private RAG knowledge grounding"],
    why: ["Automate multi-step workflows", "Coordinate research & support tasks", "Keep human oversight in control"],
    deliverables: ["Agent orchestration service", "Verified tool integrations", "Audit logs & safety boundaries"],
    fullDescription: [
      "Move beyond static chat widgets with structured Agentic AI workflows built on the OpenAI Agents SDK and Python service layers.",
      "Our agentic systems equip specialized assistants with scoped, read-safe and write-guarded tools—querying live PostgreSQL databases, checking service catalogs, and drafting verified responses.",
      "Clear tool boundaries, deterministic fallbacks, and structured execution traces keep operators in full control at every step."
    ],
    buildingBlocks: [
      { title: "Scope & Tool Bounding", desc: "Defining the exact tools, database queries, and permissions each agent can invoke safely." },
      { title: "Hybrid RAG Context", desc: "Pairing structured company documentation with live SQL lookups so replies stay grounded in facts." },
      { title: "Multi-Step Orchestration", desc: "Coordinating planner, retriever, and responder workflows cleanly with asynchronous execution." },
      { title: "Human-in-the-Loop Controls", desc: "Routing sensitive actions for confirmation and keeping complete audit logs per session." }
    ],
    technologies: [
      { name: "Python", iconSrc: "/icons/tech/python.svg" },
      { name: "OpenAI", iconSrc: "/icons/tech/openai.svg" },
      { name: "Next.js", iconSrc: "/icons/tech/nextjs.svg" },
      { name: "Docker", iconSrc: "/icons/tech/docker.svg" },
    ]
  },
  {
    id: "iot-solutions",
    title: "IoT Solutions",
    image: "/images/services/iot-solutions.jpg",
    icon: Activity,
    offer: ["Connected device telemetry", "Real-time sensor dashboards", "MQTT & cloud ingestion"],
    why: ["Monitor hardware status live", "Automate threshold alerts", "Unify device operations"],
    deliverables: ["Device telemetry gateway", "Real-time monitoring UI", "Cloud storage pipeline"],
    fullDescription: [
      "We connect field sensors, embedded controllers, and gateway hardware to clean cloud ingestion pipelines and web monitoring dashboards.",
      "Edge filtering and structured MQTT/HTTP event queues reduce bandwidth overhead while giving operators live visibility into hardware health and metrics.",
      "Whether tracking environmental sensors, inventory scanners, or facility energy usage, we deliver reliable device-to-dashboard integration."
    ],
    buildingBlocks: [
      { title: "Device Protocol Mapping", desc: "Aligning MQTT, WebSocket, or HTTP telemetry payloads with hardware constraints." },
      { title: "Ingestion & Queueing", desc: "Structuring time-series and relational event pipelines that capture sensor streams cleanly." },
      { title: "Alerting Rules", desc: "Triggering instant notifications when device health, temperature, or connectivity thresholds drift." },
      { title: "Live Operations Dashboard", desc: "Visualizing device telemetry and controls inside a responsive web interface." }
    ],
    technologies: [
      { name: "Python", iconSrc: "/icons/tech/python.svg" },
      { name: "AWS", iconSrc: "/icons/tech/aws.svg" },
      { name: "React", iconSrc: "/icons/tech/react.svg" },
      { name: "Docker", iconSrc: "/icons/tech/docker.svg" },
    ]
  },
  {
    id: "saas",
    title: "SaaS Products",
    image: "/images/services/saas.jpg",
    icon: Cloud,
    offer: ["Multi-tenant architecture", "Subscription & Stripe billing", "Role-based access control"],
    why: ["Launch recurring SaaS revenue", "Isolate customer workspaces", "Scale reliably from MVP onward"],
    deliverables: ["Auth, billing & tenant RBAC", "Customer & admin portals", "Production cloud setup"],
    fullDescription: [
      "We help founders and teams turn software ideas into multi-tenant SaaS products equipped with secure authentication, billing workflows, and clean customer portals.",
      "We focus on the real fundamentals: PostgreSQL tenant isolation, OAuth & password auth with HttpOnly cookies, Stripe webhook reliability, and fast Next.js dashboards.",
      "Every SaaS foundation is built without unnecessary bloat so you can iterate rapidly after launch."
    ],
    buildingBlocks: [
      { title: "MVP Scope Prioritization", desc: "Focusing engineering time strictly on features that validate customer demand quickly." },
      { title: "Auth & Stripe Sync", desc: "Implementing OAuth/JWT sessions alongside subscription webhooks and plan entitlements." },
      { title: "Tenant Data Isolation", desc: "Enforcing workspace-scoped authorization on every backend API route and database query." },
      { title: "Production Readiness", desc: "Adding rate limits, structured logs, health checks, and repeatable database migrations." }
    ],
    technologies: [
      { name: "Next.js", iconSrc: "/icons/tech/nextjs.svg" },
      { name: "Stripe", iconSrc: "/icons/tech/stripe.svg" },
      { name: "Supabase", iconSrc: "/icons/tech/supabase.svg" },
      { name: "Tailwind CSS", iconSrc: "/icons/tech/tailwindcss.svg" },
    ]
  },
  {
    id: "devops",
    title: "DevOps & Cloud Solutions",
    image: "/images/services/devops.jpg",
    icon: Server,
    offer: ["CI/CD pipeline automation", "Docker & container workflows", "Cloud hosting & monitoring"],
    why: ["Ship updates safely", "Prevent environment drift", "Track uptime and logs cleanly"],
    deliverables: ["Dockerfiles & compose configs", "Automated CI/CD workflows", "Health & log monitoring"],
    fullDescription: [
      "We streamline deployments with reproducible Docker containers, clean GitHub Actions pipelines, and managed cloud environments across AWS, Vercel, and Neon Postgres.",
      "Automated checks run linting, type checks, tests, and migrations cleanly so shipping new code becomes routine instead of stressful.",
      "Structured logging and readiness endpoints give full visibility into service health across staging and production."
    ],
    buildingBlocks: [
      { title: "Environment Audit", desc: "Reviewing build pipelines, runtime secrets, database pooling, and bottlenecks." },
      { title: "Containerization", desc: "Packaging backend and worker services cleanly with multi-stage Docker builds." },
      { title: "CI/CD Automation", desc: "Running automated test and migration gates via GitHub Actions or GitLab CI." },
      { title: "Health & Telemetry", desc: "Wiring `/health` and `/ready` probes alongside structured error logs." }
    ],
    technologies: [
      { name: "Docker", iconSrc: "/icons/tech/docker.svg" },
      { name: "AWS", iconSrc: "/icons/tech/aws.svg" },
      { name: "GitHub", iconSrc: "/icons/tech/github.svg" },
      { name: "GitLab", iconSrc: "/icons/tech/gitlab.svg" },
    ]
  },
  {
    id: "custom-software",
    title: "Custom Software Solutions",
    image: "/images/services/custom-software.jpg",
    icon: Code,
    offer: ["Bespoke internal business tools", "Legacy spreadsheet replacement", "Third-party API integrations"],
    why: ["Eliminate manual copy-pasting", "Fit software to your workflow", "Maintain clean ownership"],
    deliverables: ["Full source code ownership", "Database & API architecture", "Setup & operator documentation"],
    fullDescription: [
      "When spreadsheets and disconnected off-the-shelf apps slow your team down, we build custom internal platforms tailored to your exact operations.",
      "Whether automating inventory tracking, client onboarding portals, reporting workflows, or accounting sync, you get clean code you fully own without recurring seat taxes.",
      "Each system ships with documented schemas, clear UI controls, and maintainable modular structure."
    ],
    buildingBlocks: [
      { title: "Workflow Mapping", desc: "Documenting how your team actually operates to identify high-value automation points." },
      { title: "Clean Data Model", desc: "Structuring reliable relational tables that eliminate duplicate data entry." },
      { title: "Iterative Delivery", desc: "Shipping working modules in short sprints with hands-on stakeholder testing." },
      { title: "Smooth Migration", desc: "Importing existing CSV or legacy records cleanly into the new platform." }
    ],
    technologies: [
      { name: "TypeScript", iconSrc: "/icons/tech/typescript.svg" },
      { name: "Python", iconSrc: "/icons/tech/python.svg" },
      { name: "Node.js", iconSrc: "/icons/tech/nodejs.svg" },
      { name: "Prisma", iconSrc: "/icons/tech/prisma.svg" },
    ]
  },
  {
    id: "cybersecurity",
    title: "Cybersecurity & Data Protection",
    image: "/images/services/cybersecurity.jpg",
    icon: ShieldCheck,
    offer: ["Application security hardening", "Auth, RBAC & session audits", "Rate limiting & validation reviews"],
    why: ["Protect user & business data", "Prevent injection & auth flaws", "Ship with secure defaults"],
    deliverables: ["Security findings report", "Hardened auth & API fixes", "Best-practice checklists"],
    fullDescription: [
      "We help engineering teams secure web apps, FastAPI/Node backends, and cloud configurations against common vulnerabilities before attackers find them.",
      "Our work focuses on concrete defenses: Argon2 password hashing, HttpOnly cookie sessions with rotating refresh tokens, strict CORS & rate limiting, input validation, and dependency CVE audits.",
      "Rather than security theater, we inspect actual routes, headers, permissions, and queries line by line."
    ],
    buildingBlocks: [
      { title: "Attack-Surface Review", desc: "Auditing public routes, file upload endpoints, headers, and cookie flags." },
      { title: "Auth & Access Hardening", desc: "Enforcing least-privilege role guards, token rotation, and anti-enumeration responses." },
      { title: "Input & Upload Safety", desc: "Validating payloads with Pydantic/Zod and sanitizing file MIME types and sizes." },
      { title: "Ongoing Hygiene", desc: "Removing unused packages, rotating exposed keys, and adding regression tests." }
    ],
    technologies: [
      { name: "Python", iconSrc: "/icons/tech/python.svg" },
      { name: "AWS", iconSrc: "/icons/tech/aws.svg" },
      { name: "GitHub", iconSrc: "/icons/tech/github.svg" },
      { name: "Docker", iconSrc: "/icons/tech/docker.svg" },
    ]
  },
  {
    id: "ui-ux",
    title: "UI/UX Design",
    image: "/images/services/ui-ux.jpg",
    icon: PenTool,
    offer: ["Interactive Figma prototypes", "Responsive design systems", "Usability & conversion audits"],
    why: ["Make complex tools intuitive", "Ensure mobile & desktop clarity", "Speed up frontend builds"],
    deliverables: ["Organized Figma files", "Reusable UI component specs", "Interactive user flows"],
    fullDescription: [
      "Great software feels effortless to use. We design clean, accessible interfaces in Figma and translate them directly into responsive Tailwind CSS and React components.",
      "We prioritize clear typography, readable contrast, mobile-first spacing, and intuitive navigation so users can complete tasks without confusion.",
      "Every design system bridges seamlessly into development without handoff guesswork."
    ],
    buildingBlocks: [
      { title: "User Flow Mapping", desc: "Clarifying key screens, states, and edge cases before visual polish begins." },
      { title: "Wireframing", desc: "Structuring information hierarchy and navigation layouts across desktop and mobile." },
      { title: "Visual System & Figma", desc: "Defining consistent colors, spacing scales, states, and accessible typography." },
      { title: "Component Handoff", desc: "Translating designs directly into production Next.js & Tailwind components." }
    ],
    technologies: [
      { name: "Figma", iconSrc: "/icons/tech/figma.svg" },
      { name: "Framer", iconSrc: "/icons/tech/framer.svg" },
      { name: "Tailwind CSS", iconSrc: "/icons/tech/tailwindcss.svg" },
      { name: "React", iconSrc: "/icons/tech/react.svg" },
    ]
  },
  {
    id: "digital-marketing",
    title: "Digital Marketing",
    image: "/images/services/digital-marketing.jpg",
    icon: TrendingUp,
    offer: ["Technical SEO & Core Web Vitals", "Metadata & structured data setup", "Analytics & conversion tracking"],
    why: ["Improve organic search visibility", "Eliminate slow page penalties", "Turn visits into real inquiries"],
    deliverables: ["Technical SEO & speed audit", "Schema markup & sitemaps", "Conversion funnel refinements"],
    fullDescription: [
      "We pair modern web engineering with solid technical SEO—fixing heading hierarchies, canonical URLs, JSON-LD structured data, sitemaps, and Core Web Vitals.",
      "Fast pages with clean semantic HTML rank better and convert more visitors into qualified leads than slow templates weighed down by bloat.",
      "From landing page optimization to performance tuning, we focus on measurable fundamentals."
    ],
    buildingBlocks: [
      { title: "Technical Crawl Audit", desc: "Checking metadata, canonicals, sitemaps, headings, and crawl accessibility." },
      { title: "Core Web Vitals Tuning", desc: "Reducing blocking JavaScript, optimizing images, and improving LCP and TBT." },
      { title: "Clear Conversion Copy", desc: "Aligning service pages with honest offerings and direct contact CTAs." },
      { title: "Analytics & Iteration", desc: "Measuring page performance and form conversion drop-offs cleanly." }
    ],
    technologies: [
      { name: "Next.js", iconSrc: "/icons/tech/nextjs.svg" },
      { name: "GraphQL", iconSrc: "/icons/tech/graphql.svg" },
      { name: "Vercel", iconSrc: "/icons/tech/vercel.svg" },
      { name: "Figma", iconSrc: "/icons/tech/figma.svg" },
    ]
  },
  {
    id: "emerging-tech",
    title: "Emerging Tech / R&D",
    image: "/images/services/emerging-tech.jpg",
    icon: Lightbulb,
    offer: ["Working proof-of-concept builds", "AI & WebGL experimentation", "Technical feasibility spikes"],
    why: ["Test new ideas quickly", "Validate viability before big budgets", "Stay ahead practically"],
    deliverables: ["Functional prototype repo", "Architecture & trade-off notes", "Clear next-step roadmap"],
    fullDescription: [
      "Before committing heavy engineering time to an experimental idea, our R&D track helps you validate feasibility with a focused proof-of-concept.",
      "We prototype new AI agent capabilities, browser 3D/interactive experiences, or custom API integrations in short sprints to test real performance and cost.",
      "You walk away with working code and honest technical feedback on what is production-ready."
    ],
    buildingBlocks: [
      { title: "Feasibility Review", desc: "Evaluating API limits, latency, licensing, and infrastructure costs upfront." },
      { title: "Focused Prototype", desc: "Building the core functional slice cleanly to test real-world behavior." },
      { title: "Live Evaluation", desc: "Benchmarking accuracy, speed, and usability with your team." },
      { title: "Production Roadmap", desc: "Outlining the exact steps required to harden the prototype for launch." }
    ],
    technologies: [
      { name: "Python", iconSrc: "/icons/tech/python.svg" },
      { name: "OpenAI", iconSrc: "/icons/tech/openai.svg" },
      { name: "Next.js", iconSrc: "/icons/tech/nextjs.svg" },
      { name: "React", iconSrc: "/icons/tech/react.svg" },
    ]
  }
];
