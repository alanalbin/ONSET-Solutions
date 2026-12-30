import type {
  SiteContent,
  ServiceItem,
  IndustrySolution,
  ProjectItem,
  EnquiryItem,
  NotificationLog,
} from "@/types";

export const DEFAULT_SITE_CONTENT: SiteContent = {
  brandName: "OnSet Solutions",
  brandTagline: "Digital Engineering & Business Transformation",
  heroBadge: "Complete Technology Partner",
  heroHeadline: "Technology That Moves Your Business Forward.",
  heroSubheading:
    "From websites and custom software to business automation, we build digital solutions that simplify operations, connect customers and accelerate growth.",
  primaryCtaLabel: "Explore Our Solutions",
  secondaryCtaLabel: "Start Your Project",
  industriesHeadline: "Solutions Built for Your Industry",
  industriesSubheading:
    "Purpose-built digital systems tailored around the real workflows, compliance requirements, and customer journeys of your sector.",
  projectsHeadline: "Featured Work & Case Studies",
  projectsSubheading:
    "Real platforms engineered for speed, reliability, and measurable business outcomes across web, mobile, and operations.",
  processHeadline: "How We Work",
  processSubheading:
    "A transparent, milestone-driven engineering workflow that takes your vision from first discovery call to scalable launch and ongoing support.",
  contactHeadline: "Start Your Project",
  contactSubheading:
    "Tell us about your business goals, timeline, or operational bottleneck. Our engineering team responds within one business day.",
  email: "onsetsolutions.in@gmail.com",
  phone: "+91 94960 53728",
  whatsappNumber: "919496053728",
  whatsappDefaultMessage:
    "Hello OnSet Solutions! I'd like to discuss a digital solution for my business.",
  address: "",
  officeHours: "Mon – Sat · 9:30 AM – 7:00 PM IST",
  mapEmbedUrl: "",
  footerDescription:
    "OnSet Solutions partners with ambitious businesses, institutions, and startups to design, engineer, and automate modern digital ecosystems.",
  socialLinks: {
    linkedin: "https://linkedin.com",
    github: "https://github.com",
    instagram: "https://instagram.com",
    x: "https://x.com",
  },
  stats: [
    { id: "stat-projects", value: 140, suffix: "+", label: "Digital Solutions Delivered" },
    { id: "stat-industries", value: 12, suffix: "+", label: "Industries Transformed" },
    { id: "stat-retention", value: 98, suffix: "%", label: "Client Satisfaction Rate" },
    { id: "stat-uptime", value: 99.9, suffix: "%", label: "Platform Uptime SLA" },
  ],
  processSteps: [
    {
      number: "01",
      title: "Discover",
      description: "Understand the client's business, bottlenecks, users, and core requirements through focused strategy sessions.",
      duration: "Week 1",
      icon: "compass",
    },
    {
      number: "02",
      title: "Plan",
      description: "Prepare the solution architecture, technical stack, milestones, data model, and rollout strategy.",
      duration: "Week 1–2",
      icon: "map",
    },
    {
      number: "03",
      title: "Design",
      description: "Create high-fidelity interface designs, interactive prototypes, and seamless user experience flows.",
      duration: "Week 2–3",
      icon: "palette",
    },
    {
      number: "04",
      title: "Develop",
      description: "Build, integrate, and engineer the full application with clean code, APIs, automation, and security.",
      duration: "Week 3–6",
      icon: "code",
    },
    {
      number: "05",
      title: "Launch",
      description: "Perform thorough QA, load testing, SEO verification, and deploy smoothly to production infrastructure.",
      duration: "Week 6–7",
      icon: "rocket",
    },
    {
      number: "06",
      title: "Support",
      description: "Provide proactive monitoring, feature enhancements, maintenance, and responsive technical assistance.",
      duration: "Ongoing",
      icon: "shield",
    },
  ],
  updatedAt: new Date("2026-12-30T10:00:00.000Z").toISOString(),
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: "srv-web",
    number: "01",
    slug: "website-development",
    title: "Website Development",
    shortDescription:
      "High-speed, SEO-engineered websites designed to elevate brand credibility and turn visitors into customers.",
    fullDescription:
      "We craft custom, responsive web experiences built on Next.js, React, and modern edge infrastructure. Every site is tuned for Core Web Vitals, accessibility, conversion flows, and effortless content updates.",
    icon: "globe",
    accent: "blue",
    deliverables: [
      "Business websites",
      "Corporate websites",
      "Portfolio websites",
      "E-commerce websites",
      "Landing pages",
      "Educational websites",
    ],
    timeline: "2–5 weeks",
    order: 1,
  },
  {
    id: "srv-apps",
    number: "02",
    slug: "custom-web-applications",
    title: "Custom Web Applications",
    shortDescription:
      "Tailored cloud software and operational portals engineered around how your business actually works.",
    fullDescription:
      "Replace fragmented spreadsheets and rigid off-the-shelf software with unified web applications. We architect role-based dashboards, real-time booking engines, and scalable management portals with clean APIs.",
    icon: "layers",
    accent: "emerald",
    deliverables: [
      "Clinic appointment booking systems",
      "Hospital management portals",
      "School and college management systems",
      "Business dashboards",
      "Customer management systems",
      "Online booking platforms",
    ],
    timeline: "4–10 weeks",
    order: 2,
  },
  {
    id: "srv-mobile",
    number: "03",
    slug: "mobile-app-development",
    title: "Mobile App Development",
    shortDescription:
      "Fluid, dependable Android and iOS applications built for customers on the move and field teams in action.",
    fullDescription:
      "From consumer-facing ordering apps to live delivery and workforce tracking apps, we build intuitive mobile experiences featuring offline resilience, push notifications, GPS integration, and secure payments.",
    icon: "smartphone",
    accent: "cyan",
    deliverables: [
      "Android applications",
      "iOS applications",
      "Business applications",
      "Customer-facing applications",
      "Real-time tracking applications",
    ],
    timeline: "6–12 weeks",
    order: 3,
  },
  {
    id: "srv-automation",
    number: "04",
    slug: "business-automation",
    title: "Business Automation",
    shortDescription:
      "Eliminate repetitive manual tasks with connected workflows across WhatsApp, email, billing, and CRMs.",
    fullDescription:
      "Automate every step from initial enquiry to invoice delivery and follow-up reminders. Our integrations connect your website, WhatsApp Business API, spreadsheets, email pipelines, and accounting tools seamlessly.",
    icon: "workflow",
    accent: "indigo",
    deliverables: [
      "Automated booking systems",
      "WhatsApp integrations",
      "Email automation",
      "Invoice generation",
      "Customer notifications",
      "Workflow automation",
    ],
    timeline: "1–4 weeks",
    order: 4,
  },
  {
    id: "srv-design",
    number: "05",
    slug: "ui-ux-branding",
    title: "UI/UX & Branding",
    shortDescription:
      "Distinctive visual systems, crisp product interfaces, and cohesive brand identities built for trust.",
    fullDescription:
      "Great technology deserves effortless usability. We combine user research, modern typography, structured design systems, and sharp visual storytelling to make every digital touchpoint unmistakably yours.",
    icon: "palette",
    accent: "violet",
    deliverables: [
      "Website UI/UX design",
      "Mobile application design",
      "Logo design",
      "Brand identity",
      "Digital graphics",
    ],
    timeline: "2–4 weeks",
    order: 5,
  },
  {
    id: "srv-ai",
    number: "06",
    slug: "ai-powered-solutions",
    title: "AI-Powered Solutions",
    shortDescription:
      "Practical AI systems that automate customer support, extract document insights, and surface smarter decisions.",
    fullDescription:
      "Move beyond hype with measurable AI integrations. We deploy grounded chatbots trained on your business knowledge, automated document processing pipelines, internal copilots, and executive analytics dashboards.",
    icon: "sparkles",
    accent: "teal",
    deliverables: [
      "AI chatbots",
      "Intelligent customer support",
      "Document processing",
      "AI business assistants",
      "Data analytics dashboards",
    ],
    timeline: "3–6 weeks",
    order: 6,
  },
];

export const DEFAULT_INDUSTRIES: IndustrySolution[] = [
  {
    id: "ind-healthcare",
    slug: "healthcare",
    name: "Healthcare",
    tagline: "Connected patient journeys & streamlined clinic operations",
    description:
      "Modernize clinics, diagnostic centers, and hospitals with frictionless online scheduling, automated reminders, and unified patient management dashboards.",
    icon: "heartPulse",
    accent: "emerald",
    capabilities: [
      "Clinic websites",
      "Online doctor appointment booking",
      "Patient registration",
      "Doctor availability management",
      "Appointment reminders",
      "Patient management dashboard",
    ],
    metricLabel: "Reduction in no-shows",
    metricValue: "42%",
    order: 1,
  },
  {
    id: "ind-education",
    slug: "education",
    name: "Education",
    tagline: "Digital campuses that unify students, faculty & parents",
    description:
      "Empower schools, colleges, and training institutes with seamless admissions, attendance automation, fee management, and transparent student portals.",
    icon: "graduationCap",
    accent: "blue",
    capabilities: [
      "School and college websites",
      "Student portals",
      "Online admission systems",
      "Attendance management",
      "Fee management",
    ],
    metricLabel: "Faster admission processing",
    metricValue: "3.4×",
    order: 2,
  },
  {
    id: "ind-retail",
    slug: "retail-businesses",
    name: "Retail & Businesses",
    tagline: "Turn foot traffic and browsers into loyal online buyers",
    description:
      "Give local brands, wholesalers, and retail stores full control over product catalogues, live stock sync, online orders, and customer enquiries.",
    icon: "shoppingBag",
    accent: "cyan",
    capabilities: [
      "Business websites",
      "Product catalogues",
      "Inventory management",
      "Online ordering",
      "Customer enquiry systems",
    ],
    metricLabel: "Average online order lift",
    metricValue: "+68%",
    order: 3,
  },
  {
    id: "ind-hospitality",
    slug: "hospitality",
    name: "Hospitality",
    tagline: "Commission-free bookings & memorable guest experiences",
    description:
      "Equip hotels, resorts, cafés, and restaurants with direct room booking engines, effortless table reservations, and high-converting online food ordering.",
    icon: "utensils",
    accent: "amber",
    capabilities: [
      "Hotel websites",
      "Room booking systems",
      "Restaurant websites",
      "Table reservations",
      "Online food ordering",
    ],
    metricLabel: "Direct booking share",
    metricValue: "74%",
    order: 4,
  },
  {
    id: "ind-corporate",
    slug: "corporate-startups",
    name: "Corporate & Startups",
    tagline: "Scalable digital foundations built for rapid growth",
    description:
      "From flagship marketing websites and investor-ready MVPs to internal employee portals and custom CRMs, we help leadership teams execute faster.",
    icon: "building2",
    accent: "indigo",
    capabilities: [
      "Company websites",
      "Employee portals",
      "CRM systems",
      "Custom business applications",
    ],
    metricLabel: "Time-to-market saved",
    metricValue: "45%",
    order: 5,
  },
  {
    id: "ind-logistics",
    slug: "transport-logistics",
    name: "Transport & Logistics",
    tagline: "Real-time visibility across every route, load & vehicle",
    description:
      "Eliminate blind spots with live vehicle GPS tracking, automated dispatch booking, delivery confirmation workflows, and executive fleet analytics.",
    icon: "truck",
    accent: "teal",
    capabilities: [
      "Live vehicle tracking",
      "Booking platforms",
      "Delivery management",
      "Fleet management dashboards",
    ],
    metricLabel: "On-time delivery rate",
    metricValue: "96.4%",
    order: 6,
  },
];

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: "prj-clinic",
    slug: "medicare-clinic-booking",
    title: "Clinic Appointment Booking Website",
    client: "CarePulse Multispeciality Clinic",
    industry: "Healthcare",
    category: "Healthcare",
    shortDescription:
      "Full-stack appointment scheduling platform with real-time doctor slot availability, patient self-registration, and automated WhatsApp reminders.",
    challenge:
      "Front-desk staff were overwhelmed by phone bookings, causing double-booked slots and a high no-show rate across 14 consulting doctors.",
    solution:
      "Built a responsive Next.js booking portal synced with doctor calendars, digital patient intake forms, instant WhatsApp/SMS confirmation, and an internal queue dashboard.",
    outcomes: [
      "42% drop in missed appointments within 90 days",
      "65% of bookings shifted to self-service online scheduling",
      "Average front-desk call handling reduced by 3 hours daily",
    ],
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "WhatsApp API", "Tailwind CSS"],
    imageUrl: "/images/projects/clinic-booking.jpg",
    liveUrl: "https://example.com/carepulse",
    featured: true,
    year: "2026",
    order: 1,
  },
  {
    id: "prj-ecommerce",
    slug: "aura-ecommerce-platform",
    title: "E-commerce Platform",
    client: "Aura Living & Furnishings",
    industry: "Retail & Businesses",
    category: "E-Commerce",
    shortDescription:
      "High-converting minimalist storefront featuring curated collections, instant cart drawers, Razorpay checkout, and live inventory sync.",
    challenge:
      "Their legacy template storefront suffered from slow mobile load times, poor search discoverability, and manual stock reconciliation.",
    solution:
      "Engineered a headless commerce experience with blazing-fast image optimization, smart category filtering, automated GST invoicing, and real-time stock alerts.",
    outcomes: [
      "Sub-second page transitions and 97 Lighthouse performance score",
      "+68% increase in completed mobile checkouts",
      "Zero oversold SKU incidents after live ERP sync",
    ],
    technologies: ["Next.js", "React", "Supabase", "Stripe / Razorpay", "Framer Motion"],
    imageUrl: "/images/projects/ecommerce-platform.jpg",
    liveUrl: "https://example.com/aura",
    featured: true,
    year: "2026",
    order: 2,
  },
  {
    id: "prj-school",
    slug: "brightbridge-school-portal",
    title: "School Management Portal",
    client: "BrightBridge Academy",
    industry: "Education",
    category: "Education",
    shortDescription:
      "Unified academic command center handling online admissions, daily attendance tracking, fee collection, report cards, and parent notifications.",
    challenge:
      "Teachers maintained attendance and grading in disconnected spreadsheets, while parents had no real-time visibility into fees or academic progress.",
    solution:
      "Delivered a role-based portal for administrators, teachers, students, and parents with analytics dashboards, automated fee receipts, and instant announcements.",
    outcomes: [
      "3.4× faster annual admission processing cycle",
      "94% parent portal adoption within the first semester",
      "100% digital fee reconciliation with downloadable PDF receipts",
    ],
    technologies: ["React", "TypeScript", "Node.js", "PostgreSQL", "Recharts"],
    imageUrl: "/images/projects/school-portal.jpg",
    liveUrl: "https://example.com/brightbridge",
    featured: true,
    year: "2026",
    order: 3,
  },
  {
    id: "prj-corporate",
    slug: "veridian-corporate-website",
    title: "Corporate Business Website",
    client: "Veridian Infrastructure Group",
    industry: "Corporate & Startups",
    category: "Corporate",
    shortDescription:
      "Flagship enterprise web presence with interactive project maps, investor resources, headless CMS editing, and lead routing automation.",
    challenge:
      "An outdated static website failed to reflect the company's regional scale and generated poorly qualified enquiries with slow follow-up.",
    solution:
      "Designed a crisp architectural digital experience with bespoke motion choreography, structured CMS publishing, and automated CRM lead qualification.",
    outcomes: [
      "2.7× growth in qualified enterprise project enquiries",
      "Marketing team updates pages in minutes without developer help",
      "Expanded organic search traffic across 18 core service keywords",
    ],
    technologies: ["Next.js", "Tailwind CSS", "Framer Motion", "CMS", "Resend"],
    imageUrl: "/images/projects/corporate-website.svg",
    liveUrl: "https://example.com/veridian",
    featured: true,
    year: "2026",
    order: 4,
  },
  {
    id: "prj-restaurant",
    slug: "saffron-restaurant-ordering",
    title: "Restaurant Online Ordering System",
    client: "Saffron Table Bistro",
    industry: "Hospitality",
    category: "Hospitality",
    shortDescription:
      "Commission-free digital dining platform combining QR table reservations, live menu customization, kitchen order tickets, and direct delivery tracking.",
    challenge:
      "High third-party marketplace commissions eroded margins while peak-hour phone reservations led to long wait times and lost diners.",
    solution:
      "Created a mobile-first ordering & table reservation suite with real-time kitchen display sync, loyalty promos, and automated WhatsApp order status updates.",
    outcomes: [
      "74% of repeat orders shifted to direct commission-free channels",
      "28% higher average order value via smart pairing suggestions",
      "Faster table turnover with automated reservation reminders",
    ],
    technologies: ["Next.js", "TypeScript", "PWA", "WhatsApp API", "Stripe"],
    imageUrl: "/images/projects/restaurant-ordering.jpg",
    liveUrl: "https://example.com/saffron",
    featured: true,
    year: "2025",
    order: 5,
  },
  {
    id: "prj-inventory",
    slug: "fleetgrid-inventory-dashboard",
    title: "Inventory Management Dashboard",
    client: "FleetGrid Supply Logistics",
    industry: "Transport & Logistics",
    category: "Logistics",
    shortDescription:
      "Dark-mode operational dashboard tracking warehouse stock levels, supplier reorders, live fleet telemetry, and dispatch KPIs in real time.",
    challenge:
      "Operations managers lacked unified visibility between regional warehouses and active delivery trucks, leading to costly stockouts and route delays.",
    solution:
      "Engineered a high-density command dashboard with live socket feeds, automated low-stock alerts, barcode scanning workflows, and downloadable executive reports.",
    outcomes: [
      "96.4% on-time dispatch fulfillment accuracy",
      "31% decrease in emergency replenishment shipping costs",
      "Unified multi-warehouse inventory visibility in a single screen",
    ],
    technologies: ["Next.js", "TypeScript", "Supabase Realtime", "Node.js", "Tailwind CSS"],
    imageUrl: "/images/projects/inventory-dashboard.jpg",
    liveUrl: "https://example.com/fleetgrid",
    featured: true,
    year: "2026",
    order: 6,
  },
];

export const DEFAULT_ENQUIRIES: EnquiryItem[] = [
  {
    id: "enq-seed-1",
    fullName: "Dr. Meera Nair",
    companyName: "Lotus Care Diagnostics",
    email: "meera@lotuscare.in",
    phone: "+91 98950 33120",
    industry: "Healthcare",
    solutionType: "Custom Web Applications",
    description:
      "We need an online patient appointment booking system with lab report downloads and automated WhatsApp reminders for 3 clinic branches.",
    budget: "$5,000 – $15,000",
    preferredContact: "WhatsApp",
    status: "New",
    notes: "High priority — requested architecture walkthrough this Friday.",
    createdAt: new Date("2026-12-28T09:30:00.000Z").toISOString(),
    updatedAt: new Date("2026-12-28T09:30:00.000Z").toISOString(),
  },
  {
    id: "enq-seed-2",
    fullName: "Arjun Menon",
    companyName: "Coastal Route Logistics",
    email: "arjun@coastalroute.in",
    phone: "+91 94471 88210",
    industry: "Transport & Logistics",
    solutionType: "Business Automation",
    description:
      "Looking to integrate live vehicle tracking updates into a customer dispatch portal with automatic PDF invoice generation.",
    budget: "$15,000 – $30,000",
    preferredContact: "Email",
    status: "In Progress",
    notes: "Proposal shared; discovery call completed on Dec 26.",
    createdAt: new Date("2026-12-24T14:15:00.000Z").toISOString(),
    updatedAt: new Date("2026-12-27T11:20:00.000Z").toISOString(),
  },
  {
    id: "enq-seed-3",
    fullName: "Priya Krishnan",
    companyName: "Oakwood International School",
    email: "priya.k@oakwoodedu.org",
    phone: "+91 98460 71409",
    industry: "Education",
    solutionType: "Website Development",
    description:
      "Complete website redesign plus online student admission form with document upload and payment integration before the next academic term.",
    budget: "$5,000 – $15,000",
    preferredContact: "Phone",
    status: "Contacted",
    notes: "Follow up scheduled with principal and IT coordinator.",
    createdAt: new Date("2026-12-20T16:40:00.000Z").toISOString(),
    updatedAt: new Date("2026-12-22T10:05:00.000Z").toISOString(),
  },
  {
    id: "enq-seed-4",
    fullName: "Rohan Deshmukh",
    companyName: "Spice Harbor Kitchen",
    email: "rohan@spiceharbor.in",
    phone: "+91 97452 99014",
    industry: "Hospitality",
    solutionType: "Mobile App Development",
    description:
      "Direct food ordering mobile app and table booking site to reduce marketplace commissions across our two locations.",
    budget: "$10,000 – $25,000",
    preferredContact: "WhatsApp",
    status: "Completed",
    notes: "Phase 1 launched successfully; retainer active for Phase 2.",
    createdAt: new Date("2026-12-10T11:00:00.000Z").toISOString(),
    updatedAt: new Date("2026-12-19T18:10:00.000Z").toISOString(),
  },
];

export const DEFAULT_NOTIFICATIONS: NotificationLog[] = [
  {
    id: "notif-seed-1",
    enquiryId: "enq-seed-1",
    recipient: "enquiries@onsetsolutions.in",
    subject: "New Project Enquiry: Lotus Care Diagnostics (Healthcare)",
    channel: "log",
    status: "logged",
    createdAt: new Date("2026-12-28T09:30:02.000Z").toISOString(),
  },
];
