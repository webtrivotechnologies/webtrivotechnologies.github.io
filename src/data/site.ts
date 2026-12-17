/**
 * Single source of truth for company details and marketing copy.
 * Only genuine business information lives here – nothing is invented.
 */

export const company = {
  name: "Webtrivo Technologies",
  email: "riteshkumar7463867570@gmail.com",
  whatsappNumber: "917463867570",
  siteUrl: "https://webtrivotechnologies.github.io",
} as const;

export const whatsappLink = (message = "Hello Webtrivo Technologies, I would like to discuss a project.") =>
  `https://wa.me/${company.whatsappNumber}?text=${encodeURIComponent(message)}`;

export const mailtoLink = (subject: string, body = "") =>
  `mailto:${company.email}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;

export type ServiceIconName =
  | "globe"
  | "layers"
  | "smartphone"
  | "rocket"
  | "cart"
  | "wordpress"
  | "workflow"
  | "bot"
  | "plug"
  | "scraper"
  | "payments"
  | "cloud"
  | "design"
  | "support"
  | "qa";

export type Service = {
  id: string;
  title: string;
  description: string;
  features: [string, string, string];
  icon: ServiceIconName;
};

export const services: Service[] = [
  {
    id: "custom-website",
    title: "Custom Website Development",
    description: "Fast, accessible, search-friendly websites designed around how your customers decide.",
    features: ["Responsive, performance-minded builds", "SEO-ready structure", "CMS or custom admin"],
    icon: "globe",
  },
  {
    id: "full-stack",
    title: "Full-Stack Development",
    description: "End-to-end web applications, from interface to database, built to be maintained.",
    features: ["React, Vue, Laravel, Symfony, Node.js", "Clean architecture & code reviews", "Documented handover"],
    icon: "layers",
  },
  {
    id: "mobile-app",
    title: "Mobile App Development",
    description: "iOS and Android apps with clear user journeys and reliable backends.",
    features: ["Native & cross-platform options", "Store submission support", "Push notifications & offline"],
    icon: "smartphone",
  },
  {
    id: "saas-mvp",
    title: "SaaS & MVP Development",
    description: "Validate your product with a focused first release, then scale what works.",
    features: ["Scope workshops & roadmap", "Multi-tenant & subscription billing", "Iterate from real feedback"],
    icon: "rocket",
  },
  {
    id: "ecommerce",
    title: "E-commerce Development",
    description: "Stores that load quickly, convert well and integrate with your operations.",
    features: ["Catalogue, cart & checkout", "Shopify, WooCommerce, Shopware, Sylius", "Inventory & shipping integrations"],
    icon: "cart",
  },
  {
    id: "wordpress",
    title: "WordPress & WooCommerce",
    description: "Maintainable WordPress builds your team can update without a developer.",
    features: ["Custom themes & plugins", "WooCommerce stores", "Speed & security hardening"],
    icon: "wordpress",
  },
  {
    id: "crm-erp",
    title: "CRM & ERP Solutions",
    description: "Business software shaped around your sales, inventory and reporting workflows.",
    features: ["Lead, customer & pipeline tracking", "Inventory, billing & reports", "Role-based access"],
    icon: "workflow",
  },
  {
    id: "ai-automation",
    title: "AI Integration & Automation",
    description: "Practical automation and AI features that remove repetitive manual work.",
    features: ["LLM & chatbot integrations", "Workflow & document automation", "Human-in-the-loop design"],
    icon: "bot",
  },
  {
    id: "rest-api",
    title: "REST API Development",
    description: "Secure, versioned APIs that power your apps and connect your systems.",
    features: ["Authentication (JWT / OAuth)", "OpenAPI documentation", "Third-party integrations"],
    icon: "plug",
  },
  {
    id: "scraping",
    title: "Web Scraping & Data Automation",
    description: "Reliable data pipelines that collect, clean and deliver the data you need.",
    features: ["Scheduled scraping jobs", "Dashboards & exports", "Proxy & error handling"],
    icon: "scraper",
  },
  {
    id: "payments",
    title: "Payment Gateway Integration",
    description: "Secure checkout and subscription flows connected to your payment provider.",
    features: ["Stripe & other gateways", "Subscriptions & invoicing", "Webhooks & reconciliation"],
    icon: "payments",
  },
  {
    id: "cloud",
    title: "Cloud Deployment & Server Management",
    description: "Dependable hosting, deployment pipelines and monitoring for production systems.",
    features: ["AWS & VPS setup", "CI/CD pipelines", "Backups & monitoring"],
    icon: "cloud",
  },
  {
    id: "ui-ux",
    title: "UI/UX Design",
    description: "Interfaces that are clear to use and consistent to build.",
    features: ["User flows & wireframes", "Design systems", "Interactive prototypes"],
    icon: "design",
  },
  {
    id: "maintenance",
    title: "Website Maintenance & Support",
    description: "Ongoing care so your product stays fast, secure and up to date.",
    features: ["Updates & bug fixes", "Performance monitoring", "Flexible monthly support"],
    icon: "support",
  },
  {
    id: "qa",
    title: "Software Testing & QA",
    description: "Systematic testing that catches problems before your users do.",
    features: ["Functional & regression testing", "Cross-browser / device checks", "Release sign-off"],
    icon: "qa",
  },
];

export const contactServiceOptions = [...services.map((service) => service.title), "Something else / not sure yet"];

export const reasons = [
  {
    title: "Remote-first collaboration",
    description: "We work with clients across time zones through shared boards, demos and scheduled calls.",
  },
  {
    title: "Transparent communication",
    description: "Written scope, visible milestones and direct access to the people building your product.",
  },
  {
    title: "Flexible engagement",
    description: "Fixed-scope projects, dedicated developers or ongoing support – whichever suits your stage.",
  },
  {
    title: "Built to be maintained",
    description: "Readable code, documentation and sensible architecture so you are never locked in.",
  },
  {
    title: "Confidentiality on request",
    description: "We are happy to sign an NDA before you share product ideas or internal processes.",
  },
  {
    title: "Support after launch",
    description: "Monitoring, fixes and new features once your product is live.",
  },
];

export type TechGroup = { title: string; icon: string; items: string[] };

export const techGroups: TechGroup[] = [
  { title: "Frontend", icon: "monitor", items: ["React", "Vue.js", "Angular", "TypeScript", "Tailwind CSS", "HTML5 / CSS3"] },
  { title: "Backend", icon: "server", items: ["Laravel", "Symfony", "Node.js", "Express", "Django", "FastAPI"] },
  { title: "Mobile", icon: "phone", items: ["Flutter", "React Native", "Android", "iOS"] },
  { title: "Databases", icon: "database", items: ["MySQL", "PostgreSQL", "MongoDB", "Firebase", "Redis"] },
  { title: "Cloud & DevOps", icon: "cloud", items: ["AWS", "Docker", "GitHub Actions", "Linux / VPS", "Nginx"] },
  { title: "AI & Automation", icon: "bot", items: ["OpenAI API", "Python", "Scrapy", "Workflow automation"] },
  { title: "CMS & E-commerce", icon: "cart", items: ["WordPress", "WooCommerce", "Shopify", "Shopware", "Sylius"] },
  { title: "Integrations", icon: "plug", items: ["Stripe", "Mailchimp", "Mautic", "Google Calendar", "REST / Webhooks"] },
];

export const industries = [
  { title: "E-commerce & Retail", text: "Online stores, product catalogues and order workflows." },
  { title: "SaaS & Startups", text: "MVPs, subscription platforms and admin dashboards." },
  { title: "Travel & Hospitality", text: "Booking sites, travel guides and tourism portals." },
  { title: "Finance & Insurance", text: "Financing, advisory and insurance-network websites." },
  { title: "Media & Publishing", text: "Journals, magazines and editorial platforms." },
  { title: "Non-profit & Education", text: "Community, learning and advocacy organisations." },
  { title: "Home & Field Services", text: "Lead-generation and online estimate tools for service businesses." },
  { title: "Logistics & Operations", text: "Fuel-pass, ERP and management applications." },
];

export const process = [
  { title: "Discovery", text: "We clarify goals, users, scope and risks in a short call and written brief." },
  { title: "Plan & estimate", text: "You receive architecture notes, milestones and a transparent estimate." },
  { title: "Design", text: "Wireframes and UI designs you can review before development begins." },
  { title: "Build", text: "Iterative development with regular demos on a staging environment." },
  { title: "Test", text: "Functional, responsive and cross-browser testing before every release." },
  { title: "Launch & support", text: "Deployment, handover and optional ongoing maintenance." },
];

export const engagementModels = [
  {
    title: "Fixed-scope project",
    tag: "Project-based",
    text: "Best when requirements are well defined – a website, MVP or integration with agreed deliverables and timeline.",
    points: ["Written scope & milestones", "Milestone-based delivery", "Clear handover"],
  },
  {
    title: "Dedicated developer or team",
    tag: "Contract-based",
    text: "Extend your team with developers who work in your tools and on your schedule for an ongoing product.",
    points: ["Monthly or hourly contract", "Works in your tools & sprints", "Scale up or down with notice"],
    featured: true,
  },
  {
    title: "Support & maintenance",
    tag: "Retainer",
    text: "Keep a live product healthy with updates, fixes, monitoring and small improvements.",
    points: ["Bug fixes & updates", "Performance & security checks", "Predictable monthly effort"],
  },
];

export const faqs = [
  {
    question: "How long does a typical project take?",
    answer:
      "A focused website can take a few weeks, while CRM, ERP, mobile app and custom software builds depend on scope, integrations and review cycles. You receive a written timeline with your estimate.",
  },
  {
    question: "Which time zones and countries do you work with?",
    answer:
      "We work remotely with clients internationally, including the USA, UK, Canada, Australia and Europe, and agree meeting windows that suit your time zone.",
  },
  {
    question: "How do you price projects?",
    answer:
      "Pricing depends on scope, integrations and support needs. We offer fixed-scope projects, dedicated-developer contracts and monthly support. Share your goals and we will suggest the most suitable model and a realistic estimate.",
  },
  {
    question: "Can you support us after launch?",
    answer:
      "Yes. We offer maintenance, performance improvements, bug fixes, hosting support and feature iteration after launch.",
  },
  {
    question: "Do you sign NDAs?",
    answer: "Yes. We can work under NDA and keep product ideas, business processes and technical details confidential.",
  },
  {
    question: "Can you work with our existing tech stack?",
    answer:
      "Yes. We can build new systems or improve existing React, Node.js, Laravel, Symfony, Shopify, Flutter, cloud, CRM and e-commerce setups.",
  },
  {
    question: "How do you communicate during projects?",
    answer:
      "Through clear milestones, regular updates, practical demos and direct messaging (email, WhatsApp or your team's chat tool) so decisions stay visible.",
  },
  {
    question: "How do we get a cost estimate?",
    answer:
      "Fill in the project enquiry form or message us on WhatsApp with your goals, timeline, must-have features and integrations. We will reply with next steps.",
  },
];

export const navItems = [
  { label: "Services", id: "services" },
  { label: "Work", id: "projects" },
  { label: "Technology", id: "technology" },
  { label: "Process", id: "process" },
  { label: "About", id: "about" },
  { label: "FAQ", id: "faq" },
] as const;
