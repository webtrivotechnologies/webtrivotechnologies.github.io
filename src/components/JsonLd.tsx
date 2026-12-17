import { company, faqs, services } from "../data/site";

/** Structured data generated from the same source as the visible content. */
export default function JsonLd() {
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfessionalService",
        "@id": `${company.siteUrl}/#organization`,
        name: company.name,
        url: `${company.siteUrl}/`,
        logo: `${company.siteUrl}/icon-512.png`,
        image: `${company.siteUrl}/og-image.png`,
        email: company.email,
        description: "Remote software development company: custom websites, full-stack and mobile apps, SaaS, e-commerce, CRM/ERP and AI automation for international clients.",
        areaServed: ["United States", "United Kingdom", "Canada", "Australia", "Europe", "United Arab Emirates"],
        contactPoint: { "@type": "ContactPoint", contactType: "sales", email: company.email, availableLanguage: "English", url: `https://wa.me/${company.whatsappNumber}` },
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: "Software development services",
          itemListElement: services.map((service) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: service.title, description: service.description },
          })),
        },
      },
      {
        "@type": "FAQPage",
        mainEntity: faqs.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
      },
    ],
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
