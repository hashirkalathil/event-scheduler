/** Public facts about the site, shared by the home page, metadata, robots and sitemap. */
export const site = {
  name: "Event Scheduler",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  tagline: "One shared diary for a busy schedule",
  description:
    "A private, shared diary for one person's programmes, to-dos and notes, kept up to date by their team. Repeating events, priorities, print-ready exports, Malayalam support and offline reading.",
  whatsapp: "+91 96454 44607",
  whatsappUrl: `https://wa.me/919645444607?text=${encodeURIComponent("Hi, I'd like access to Event Scheduler.")}`,
};
