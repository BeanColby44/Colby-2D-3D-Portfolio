// Shared portfolio content lives here. Career facts and skills follow the résumé PDF (Dec 2026).

export const PROFILE = {
  name: "COLBY BEAN",
  displayName: "Colby Bean",
  title: "Senior Full Stack Engineer",
  tagline: "7+ years leading full-stack web, backend, mobile, and AI platforms from architecture through launch.",
  location: "Winter Park, FL",
  email: "colbybean321@gmail.com",
  phone: "+1 689-260-2573",
  linkedin: "https://linkedin.com/in/colby-bean-922179449/",
  github: "https://github.com/BeanColby44",
  resume: "Colby-Bean-Resume.pdf",
  summary: [
    "Senior full-stack software engineer with 7+ years leading the design, setup, and launch of reliable web platforms, backend services, and iOS and Android apps.",
    "I lead system architecture and core services across C#/.NET, React, Angular, JavaScript and TypeScript, Java, and Python. I use AI coding tools daily to move faster while keeping quality high.",
    "My work helps customers find products faster, automates manual operations, and keeps high-traffic apps running smoothly. I also build practical AI assistants that connect securely to company data across Azure, AWS, and Google Cloud.",
  ],
  education: {
    degree: "Bachelor of Science in Computer Science",
    school: "University of Florida",
    years: "2015 – 2019",
  },
};

export interface StackGroup {
  group: string;
  color: string;
  items: string[];
}

export interface Job {
  start: string;
  end: string;
  title: string;
  company: string;
  type: string;
  place: string;
  summary: string;
  points: string[];
  /** Skills from the résumé, grouped by area. */
  groups: StackGroup[];
  /** flat list (derived) */
  stack: string[];
}

const G = {
  fe: { group: "Frontend", color: "#22d3ee" },
  be: { group: "Backend", color: "#a78bfa" },
  db: { group: "Data", color: "#60a5fa" },
  mo: { group: "Mobile", color: "#c4b5fd" },
  cl: { group: "Cloud & DevOps", color: "#38bdf8" },
  ai: { group: "AI & LLM", color: "#e879f9" },
  pr: { group: "Practices", color: "#f472b6" },
};

const job = (j: Omit<Job, "stack" | "groups"> & { groups: [keyof typeof G, string[]][] }): Job => {
  const groups = j.groups.map(([k, items]) => ({ ...G[k], items }));
  return { ...j, groups, stack: groups.flatMap((g) => g.items) };
};

// Career copy and skills follow the résumé (Dec 2026).
export const EXPERIENCE: Job[] = [
  job({
    start: "11/2024", end: "10/2026", title: "Senior Full Stack Engineer", company: "ZCO Corporation", type: "Contract · Nashua", place: "Nashua",
    summary: "Led architecture, code reviews, and technical mentorship for enterprise web portals and mobile apps supporting about 200,000 active users, with a focus on .NET, React, Angular, mobile, and generative AI on Azure.",
    points: [
      "Led architectural design, code reviews, and team mentorship for enterprise web portals and mobile applications built with C#, ASP.NET Core, React, Angular, and TypeScript, supporting about 200,000 active users.",
      "Built reusable React and TypeScript component libraries with Redux and Context API, delivering accessible, responsive interfaces with product and design teams.",
      "Designed AI conversational assistants and intelligent product search with Python, FastAPI, and Azure OpenAI, using RAG, document chunking, vector embeddings, and grounded retrieval over .NET services.",
      "Engineered real-time notifications and synchronization with SignalR and WebSockets, alongside .NET MAUI, Blazor Hybrid, and React Native apps.",
      "Standardized OAuth 2.0 and JWT authentication, optimized SQL Server and PostgreSQL schemas, and expanded xUnit, Jest, and Playwright coverage, improving team delivery efficiency by 32%.",
    ],
    groups: [
      ["fe", ["React", "Angular", "TypeScript", "Redux", "Context API", "WCAG"]],
      ["mo", [".NET MAUI", "Blazor Hybrid", "React Native", "iOS", "Android"]],
      ["be", ["C#", ".NET", "ASP.NET Core", "Python", "FastAPI", "SignalR", "WebSockets", "OAuth 2.0", "JWT"]],
      ["db", ["SQL Server", "PostgreSQL"]],
      ["ai", ["Azure OpenAI", "RAG", "Vector Embeddings", "Conversational AI"]],
      ["pr", ["xUnit", "Jest", "Playwright", "Code Reviews", "Technical Mentorship"]],
    ],
  }),
  job({
    start: "10/2021", end: "10/2024", title: "Full Stack & Backend Engineer", company: "Arbisoft", type: "Contract · Plano", place: "Plano",
    summary: "Built distributed .NET and Python healthcare systems, React and Next.js portals, and data and AI automation for a research platform serving over 100,000 participants.",
    points: [
      "Built responsive participant onboarding and researcher study-management portals with React, Next.js, and TypeScript, improving SSR and client-state flows for a platform serving 100,000+ participants.",
      "Built partner data integrations and REST services in C#/.NET and connected Python Django and Django REST Framework services to data science and AI pipelines.",
      "Engineered OCR and document-processing workflows, later adding LLM-assisted clinical record extraction with Redis and Celery workers to cut manual study screening by 70%.",
      "Designed partitioned PostgreSQL tables and GIN-indexed JSONB storage for cohort queries, deploying Docker services on Google Cloud and Kubernetes.",
    ],
    groups: [
      ["fe", ["React", "Next.js", "TypeScript", "SSR"]],
      ["be", ["C#", ".NET", "Python", "Django", "Django REST Framework", "REST APIs"]],
      ["ai", ["LLM Integration", "OCR", "Clinical Document Processing"]],
      ["db", ["PostgreSQL", "JSONB", "Redis"]],
      ["cl", ["Celery", "Docker", "Kubernetes", "Google Cloud"]],
      ["pr", ["Data Pipelines", "Healthcare Data Privacy"]],
    ],
  }),
  job({
    start: "07/2019", end: "09/2021", title: "Software Engineer", company: "Designli", type: "Greenville", place: "Greenville",
    summary: "Built about five SaaS and e-commerce applications with .NET and Java backends, responsive React frontends, SQL optimization, and AWS delivery.",
    points: [
      "Built and launched about five client SaaS and e-commerce applications, primarily with C#/.NET and ASP.NET Core, plus Java and Spring Boot for select projects.",
      "Developed responsive React, TypeScript, HTML, and CSS frontends in close collaboration with product managers and designers.",
      "Designed normalized SQL Server and PostgreSQL schemas, tuned slow queries, and optimized asset delivery, improving app load speed by 50%.",
      "Integrated payment gateways and REST APIs, wrote automated unit and integration tests, and supported AWS deployments and GitHub Actions CI/CD.",
    ],
    groups: [
      ["fe", ["React", "TypeScript", "HTML5", "CSS3"]],
      ["be", ["C#", ".NET", "ASP.NET Core", "Java", "Spring Boot", "REST APIs"]],
      ["db", ["SQL Server", "PostgreSQL"]],
      ["cl", ["AWS", "GitHub Actions", "CI/CD"]],
      ["pr", ["Automated Testing", "Payment Gateways", "Performance Optimization"]],
    ],
  }),
];

export const ACHIEVEMENTS = [
  { title: "Supported ~200K Active Users", text: "Led architecture and delivery of enterprise web portals and mobile applications used by about 200,000 active users." },
  { title: "Cut Study Screening Time by 70%", text: "Automated clinical document extraction and study screening with OCR, LLMs, Redis, and Celery workers." },
  { title: "Improved Team Delivery Efficiency by 32%", text: "Standardized authentication, improved database schemas, and expanded automated test coverage across the team." },
  { title: "Improved App Load Speeds by 50%", text: "Tuned SQL Server and PostgreSQL query plans and optimized frontend asset delivery." },
  { title: "Launched ~5 SaaS and Commerce Apps", text: "Built client-facing platforms with C#/.NET, Java, React, and TypeScript at Designli." },
];

export interface SkillGroup {
  name: string;
  short: string;
  color: string;
  items: string[];
}

export const CERTIFICATIONS = [
  "Software Engineer Certificate — HackerRank",
  "Frontend Developer (React) Certificate — HackerRank",
  "Angular (Intermediate) Certificate — HackerRank",
  "Go (Intermediate) Certificate — HackerRank",
  "Node.js (Intermediate) Certificate — HackerRank",
  "AWS Knowledge",
];

export const SKILLS: SkillGroup[] = [
  {
    name: "Frontend Development", short: "Frontend", color: "#22d3ee",
    items: ["Angular", "TypeScript", "JavaScript", "React", "Next.js", "Redux", "Context API", "Tailwind CSS", "HTML5", "CSS3", "WCAG"],
  },
  {
    name: "Backend Development", short: "Backend", color: "#8b5cf6",
    items: ["Java 8+", "Spring Boot", "Spring Framework", "Hibernate / JPA", "QueryDSL", "Python", "FastAPI", "Django", "Flask", "C#", ".NET", "ASP.NET Core", "REST APIs"],
  },
  {
    name: "Databases & Caching", short: "Data", color: "#3b82f6",
    items: ["SQL Server", "PostgreSQL", "MySQL", "Redis", "SQLite"],
  },
  {
    name: "AI & Generative AI", short: "AI", color: "#e879f9",
    items: ["LLM Integration", "Azure OpenAI", "RAG", "Conversational AI", "AI Assistants", "OCR", "Document Processing", "Claude Code", "Cursor"],
  },
  {
    name: "DevSecOps, CI/CD & Testing", short: "DevSecOps", color: "#f472b6",
    items: ["Jenkins", "GitHub Actions", "SonarQube", "Artifactory / Nexus", "Git", "Test-Driven Development", "JUnit", "Pytest", "Jest", "Playwright", "xUnit", "Code Coverage"],
  },
  {
    name: "Cloud, Containers & Linux", short: "Cloud", color: "#38bdf8",
    items: ["AWS", "Kubernetes", "OpenShift", "Docker", "Linux", "Bash", "Azure", "Google Cloud", "Terraform"],
  },
  {
    name: "Mobile Development", short: "Mobile", color: "#a78bfa",
    items: [".NET MAUI", "React Native", "Blazor Hybrid", "iOS", "Android", "Offline Synchronization"],
  },
];

export const CATEGORIES: Record<string, string> = {
  platform: "SaaS Platform",
  mobile: "Mobile App",
  shopify: "Shopify E-commerce",
  wordpress: "WordPress",
};

export interface Project {
  slug: string;
  name: string;
  sub: string;
  cat: keyof typeof CATEGORIES;
  featured?: boolean;
  summary: string;
  role: string;
  tags: string[];
  url: string;
  linkLabel: string;
}

// Order follows Colby_Lee_Bean_Professional_Project_Portfolio.docx.
export const PROJECTS: Project[] = [
  {
    slug: "joinedbio", name: "JoinedBio", sub: "AI-Powered Health Research Marketplace", cat: "platform", featured: true,
    summary: "A health research marketplace that matches prospective participants to clinical studies. Responsive onboarding and researcher portals connect to OCR and AI-assisted screening workflows while protecting sensitive health data.",
    role: "Built participant onboarding and researcher study-management portals with React, Next.js, and TypeScript. Engineered Python/Django and C#/.NET REST APIs with Redis and Celery workers for OCR and LLM-assisted record extraction and partner health-data syncs. Designed indexed PostgreSQL JSONB schemas for multi-criteria study matching and deployed containerized services on Google Cloud and Kubernetes.",
    tags: ["React", "Next.js", "TypeScript", "Python", "Django", "C#", ".NET", "PostgreSQL", "Redis", "Celery", "LLM Integration", "OCR", "Google Cloud", "Kubernetes"],
    url: "https://joined.bio/", linkLabel: "Visit website",
  },
  {
    slug: "carwash-app", name: "CarWash App", sub: "Car Wash Management & Customer Loyalty", cat: "mobile",
    summary: "A web and mobile-connected car wash platform where customers buy individual washes, manage monthly memberships, and use promotions and referrals. Business tools cover customers, subscriptions, payments, marketing campaigns, and day-to-day operations.",
    role: "Developed web and mobile features for customer and business management, including registration, single-wash purchases, and recurring memberships. Built promotions, referrals, and SMS and email engagement, plus an administrative dashboard for customers, memberships, payments, and car wash operations.",
    tags: ["C#", ".NET", ".NET MAUI", "Blazor Hybrid", "REST APIs", "Firebase Analytics", "OneSignal", "iOS", "Android"],
    url: "https://carwashapp.com/", linkLabel: "Visit website",
  },
  {
    slug: "tdj-golf", name: "TDJ Golf", sub: "Social Golf, Stats & Fantasy", cat: "platform", featured: true,
    summary: "A social golf platform for private group play, round-stat tracking, live Pro Tour leaderboards, and fantasy contests, with real-time scoring and tiered memberships.",
    role: "Built modular, mobile-friendly Angular and TypeScript dashboards for private golf groups, round statistics, and Early Access onboarding. Engineered Java and Spring Boot REST APIs and scheduled ingestion services for live leaderboards, tournament odds, and scoring. Designed indexed relational schemas for golfer profiles, group rosters, multi-round stats, and fantasy standings.",
    tags: ["Angular", "TypeScript", "Java", "Spring Boot", "MySQL", "REST APIs", "Scheduled Data Ingestion", "Live Scoring", "Fantasy Standings"],
    url: "https://tdjgolf.com/", linkLabel: "Visit website",
  },
  {
    slug: "burndy", name: "Burndy Intelli Tools", sub: "Mobile Product Information App", cat: "mobile",
    summary: "A mobile product-reference app for electrical professionals who need product details in the field. It supports product lookup, technical specifications, documentation, and a usable reference when a job site has no signal.",
    role: "Built React Native screens for iOS and Android so field electricians can search connectors, read specifications, and open installation guides. Engineered C# and .NET APIs for the catalog, compatibility rules, inspection guides, and sales-rep lookup, modeled the SQL catalog, and added on-device caching so specs stay available offline.",
    tags: ["React Native", "C#", ".NET", "SQL", "REST APIs", "iOS", "Android", "Mobile Application Development"],
    url: "https://apps.apple.com/us/app/burndy-connect/id1294811019", linkLabel: "View on App Store",
  },
  {
    slug: "best-ride", name: "Best Ride", sub: "Rideshare & Taxi Price Comparison", cat: "mobile",
    summary: "A mobility comparison app that gathers live fare estimates from rideshare and taxi providers. Passengers compare prices side by side on iOS and Android, then open their chosen service to finish the booking.",
    role: "Built React Native screens where riders enter a destination and compare live fares across Uber, DiDi, Ola, and local taxis. Engineered aggregation services that query provider pricing APIs together and normalize estimates, ETAs, and vehicle tiers. Added address autocomplete, GPS origin detection, deep links into the chosen booking flow, and subscription and referral handling.",
    tags: ["React Native", "Node.js", "RESTful APIs", "Third-Party Rideshare & Maps APIs", "Geolocation", "Deep Linking", "In-App Subscriptions", "iOS", "Android"],
    url: "https://www.bestride.com.au/", linkLabel: "Visit website",
  },
  {
    slug: "pattern", name: "Pattern", sub: "Online Ordering & Loyalty Platform", cat: "mobile",
    summary: "A food-tech platform for online ordering, digital loyalty, and promotions at restaurants and grocers. Consumer iOS and Android apps sit beside a merchant order app and a Python and Django backend that has processed more than 100,000 orders.",
    role: "Built branded React Native apps so customers can browse deals, place orders, and redeem rewards, plus a merchant app for receiving and fulfilling orders. Engineered the Python and Django server and admin portal for menus, offers, and high-volume orders, and built the loyalty and discount module that connected to the restaurants' existing systems.",
    tags: ["React Native", "Python", "Django", "REST APIs", "iOS", "Android", "Loyalty & Offers Engine", "Order Management Systems", "Mobile Application Development"],
    url: "https://thepattern.app/", linkLabel: "Visit website",
  },
  {
    slug: "freightmate", name: "Freightmate", sub: "Fleet Management & Logistics SaaS", cat: "platform", featured: true,
    summary: "A logistics billing and financial-reconciliation platform that replaced fragmented spreadsheets with real-time dispatch, fleet visibility, trip updates, and automated invoicing.",
    role: "Built dispatch and fleet-tracking dashboards with React, Angular, and TypeScript. Developed C#/.NET and Java REST services connected to SQL Server to process live trip logs and automate customer invoicing. Provisioned cloud infrastructure and CI/CD pipelines across Azure and AWS using Terraform and GitHub Actions.",
    tags: ["React", "Angular", "TypeScript", "C#", ".NET", "Java", "SQL Server", "REST APIs", "Azure", "AWS", "Terraform", "GitHub Actions"],
    url: "https://www.freightmateapp.com/", linkLabel: "Visit website",
  },
  {
    slug: "elastic-path", name: "Elastic Path", sub: "Composable & Headless Commerce", cat: "platform",
    summary: "An API-first commerce platform for multi-brand B2B and B2C storefronts, product catalogs, and custom checkout. The work covered storefront delivery and the backend connections those storefronts depend on.",
    role: "Built headless storefront components in Next.js, React, and TypeScript on Elastic Path commerce APIs. Connected REST and GraphQL for multi-catalog merchandising, price books, bundles, and cart and checkout flows, and synced orders, inventory, and customer accounts with ERP, CRM, and payment systems. Cleared integration bottlenecks so production milestones landed on schedule.",
    tags: ["React", "Next.js", "TypeScript", "Node.js", "Java", "RESTful APIs", "GraphQL", "Headless E-Commerce", "ERP/CRM Integration", "Microservices"],
    url: "https://www.elasticpath.com/", linkLabel: "Visit website",
  },
  {
    slug: "lex-mundi", name: "Lex Mundi", sub: "Global Legal Network Directory", cat: "mobile",
    summary: "Native iOS and Android directory apps for a network of 150 independent law firms across more than 125 countries. Attorneys and corporate counsel can reach member profiles, jurisdictions, and practice areas without a printed directory.",
    role: "Built the native iOS and Android apps from concept through the App Store and Google Play, replacing the annual printed directories. Added search and filtering by jurisdiction, country, practice area, and firm, and designed the data model and sync so firm listings, contacts, and regional hub details stay current on each device.",
    tags: ["React Native", "iOS", "Android", "Native Mobile Application Development", "RESTful APIs", "Search & Filtering Architecture", "Offline Data Sync", "UI/UX Design", "Agile/Basecamp"],
    url: "https://lexmundi.com/", linkLabel: "Visit website",
  },
  {
    slug: "cloudeoc", name: "CloudEOC", sub: "Emergency & Firefighting Mobilization", cat: "platform", featured: true,
    summary: "A statewide firefighting mobilization web platform for emergency agencies. It coordinates personnel, vehicles, and equipment across neighboring counties while a response is underway.",
    role: "Designed and built the emergency response application with React, TypeScript, Node.js, and Express.js on AWS. Automated email offers so county fire chiefs can submit personnel and equipment, and built coordinator screens to accept part of a tender, accept all of it, or decline it. Kept the public-safety systems current with mapping and later feature work.",
    tags: ["React", "TypeScript", "Node.js", "Express.js", "AWS", "RESTful APIs", "Geospatial & Mapping Integration", "Automated Email Notifications", "UI/UX Design"],
    url: "https://www.earthtechint.com/", linkLabel: "Visit website",
  },
  {
    slug: "goodtwice", name: "GoodTwice", sub: "Goodwill SC E-Commerce Platform", cat: "platform",
    summary: "A curated resale shop for high-end clothing donations sold at fixed prices. Native iOS and Android apps sat on a Magento backend, with store credit and merchandising tools that supported a reported threefold rise in online sales.",
    role: "Built native iOS and Android shopping apps with product sliders, cart reminders, and mobile browsing. Re-architected the Magento backend, database, and AWS environments so pages that took about 20 seconds loaded in under 2. Added store-credit accounts and a banner manager for scheduled and animated promotions, and stabilized checkout and uptime through the relaunch.",
    tags: ["Magento", "PHP", "MySQL", "AWS", "iOS", "Android", "Native Mobile Development", "E-Commerce Performance Optimization", "Store Credit & Checkout Workflows"],
    url: "https://www.goodwillsc.org/", linkLabel: "Visit website",
  },
  {
    slug: "weather-routing", name: "Weather-Aware Truck Routing", sub: "Logistics Planning Platform", cat: "platform",
    summary: "A logistics planning application that helps truck drivers compare routes based on forecast weather and vehicle load. Maps, routing, and weather data highlight wind, rain, and snow risk along a journey.",
    role: "Architected the logistics platform and Django REST Framework APIs for routing, vehicle load, and weather. Built React, TypeScript, and Leaflet dashboards for route comparison and weather overlays, connected OpenStreetMap with Open-Meteo forecasts, and owned Docker packaging and the Railway deployment.",
    tags: ["React", "TypeScript", "Vite", "Python", "Django REST Framework", "Leaflet", "OpenStreetMap", "Open-Meteo", "Docker", "Gunicorn", "WhiteNoise", "Railway"],
    url: "https://weather-aware-truck-routing.up.railway.app/", linkLabel: "Visit website",
  },
];

export const METRICS = [
  { value: 7, suffix: "+", label: "Years of experience" },
  { value: EXPERIENCE.length, suffix: "", label: "Companies" },
  { value: SKILLS.reduce((n, g) => n + g.items.length, 0), suffix: "", label: "Technologies & practices" },
];


/* ------------------------------------------------------------------ */
/* Section content (edit freely)                                      */
/* ------------------------------------------------------------------ */

/** 03 · Experience snapshot: professional strengths */
export const STRENGTHS = [
  { title: "Enterprise architecture", text: "Led design and delivery of web portals and mobile applications supporting about 200,000 active users." },
  { title: "Full-stack platforms", text: "C#/.NET and Java services with React, Angular, TypeScript, and responsive product interfaces." },
  { title: "AI and healthcare workflows", text: "Built Azure OpenAI assistants, RAG search, and OCR workflows for clinical data and study screening." },
  { title: "Real-time mobile systems", text: "Connected iOS and Android apps with .NET MAUI, Blazor Hybrid, React Native, SignalR, and WebSockets." },
  { title: "Secure, reliable delivery", text: "Improved OAuth/JWT security, automated testing, and cloud delivery across Azure, AWS, and Google Cloud." },
];

/** 07 · How I build: workflow from idea to launch */
export const WORKFLOW = [
  { step: "Discover", text: "Clarify goals, users and constraints; map the data, integrations and edge cases." },
  { step: "Architect", text: "Design APIs, data models and services, and choose a stack that will scale." },
  { step: "Build", text: "Reusable React and Angular interfaces with C#/.NET, Java, and Python services." },
  { step: "Test", text: "Automated tests, API validation and code reviews before anything ships." },
  { step: "Ship", text: "Docker images, CI/CD pipelines and Terraform-managed cloud environments." },
  { step: "Operate", text: "Monitor, debug production issues and keep improving performance." },
];

/** 08 · How I solve problems */
export const PROBLEMS = [
  { problem: "Manual clinical study screening", solution: "Automated record extraction and eligibility workflows with OCR, LLMs, Redis, and Celery.", stack: ["OCR", "LLM Integration", "Redis", "Celery"] },
  { problem: "AI search without grounded answers", solution: "Added RAG with document chunking and vector embeddings over existing .NET services.", stack: ["Azure OpenAI", "RAG", "Vector Embeddings"] },
  { problem: "Web and mobile data falling out of sync", solution: "Built real-time notifications and data synchronization with SignalR and WebSockets.", stack: ["SignalR", "WebSockets", ".NET MAUI"] },
  { problem: "Slow application experiences", solution: "Tuned SQL query plans and frontend asset delivery, improving application load speeds by 50%.", stack: ["SQL Server", "PostgreSQL", "Performance"] },
];

/** 09 · Engineering impact: places the shipped projects serve (for the globe) */
export const REACH = [
  { name: "Winter Park, FL", lat: 28.6, lon: -81.34, home: true },
  { name: "Australia · Angel Extensions", lat: -33.87, lon: 151.21 },
  { name: "Nashua · ZCO Corporation", lat: 42.77, lon: -71.47 },
  { name: "Plano · Arbisoft", lat: 33.02, lon: -96.7 },
  { name: "Greenville · Designli", lat: 34.85, lon: -82.39 },
];

/** 10 · Currently exploring */
export const EXPLORING = [
  { title: "AI agents & orchestration", text: "Multi-step agents that plan, call tools and hand work to each other." },
  { title: "Model Context Protocol", text: "Connecting models to real systems and data through MCP servers." },
  { title: "RAG & context engineering", text: "Retrieval pipelines and context design that keep answers grounded." },
  { title: "Azure serverless", text: "Azure Functions, App Service and Azure DevOps pipelines." },
];
