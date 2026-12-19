import type { Metadata } from "next";
import ContactDetails from "@/components/ContactDetails";
import ContactForm from "@/components/ContactForm";
import Hero from "@/components/Hero";
import PublicPage from "@/components/PublicPage";
import ScrollReveal from "@/components/ScrollReveal";
import Showcase from "@/components/Showcase";
import Story from "@/components/Story";
import { FOUNDER, IMAGES, INSTAGRAM, SITE_URL } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = { alternates: { canonical: "/" } };

// Tells search engines the site and the Instagram account are the same business
const organization = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "MGR Couture",
  url: SITE_URL,
  logo: IMAGES.logo,
  founder: { "@type": "Person", name: FOUNDER, jobTitle: "Fashion designer" },
  sameAs: [INSTAGRAM.url],
});

export default function Home() {
  return (
    <PublicPage>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: organization }} />
      <Hero />
      <Story />
      <Showcase />
      <section id="contact" className="py-20 md:py-28 px-6 md:px-20 bg-mgr-surface scroll-mt-16">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-14">
          <div data-reveal className="lg:col-span-5">
            <p className="eyebrow mb-6">Let&apos;s Create</p>
            <h2 className="font-display text-4xl md:text-5xl text-mgr-foreground mb-8">Begin Your Consultation</h2>
            <p className="font-body text-lg text-mgr-text-neutral mb-10 leading-[1.8]">
              From red carpet events to corporate signature pieces, we are ready to bring your vision to life. Share your requirements and let our atelier guide you.
            </p>
            <ContactDetails />
          </div>
          <div data-reveal className="lg:col-span-6 lg:col-start-7">
            <ContactForm />
          </div>
        </div>
      </section>
      <ScrollReveal />
    </PublicPage>
  );
}
