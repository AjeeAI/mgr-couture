import type { Metadata } from "next";
import Image from "next/image";
import ContactForm from "@/components/ContactForm";
import PublicPage from "@/components/PublicPage";
import { IMAGES } from "@/lib/site";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Book a Consultation",
  description: "Book a bespoke consultation with MGR Couture: share your vision, have your measurements taken, and receive a garment made for you.",
  alternates: { canonical: "/atelier" },
};

const STEPS = [
  ["The Vision", "Share your ideas, event details, and style preferences. We will advise on fabrics, cuts, and the perfect silhouette for your frame."],
  ["The Canvas", "Precise measurements are taken to construct your unique pattern. No two bodies are the same, and neither are our blocks."],
  ["The Masterpiece", "Following your fitting and final adjustments, your bespoke garment is delivered strictly on your timeline."],
];

export default function AtelierPage() {
  return (
    <PublicPage>
      <div className="max-w-[1440px] mx-auto px-6 md:px-20 pt-32 pb-24 md:pt-40 md:pb-32">
        <div className="mb-10 md:mb-16">
          <p className="eyebrow mb-4">The Studio</p>
          <h1 className="font-display text-4xl md:text-6xl text-mgr-foreground mb-6">Book Your Consultation</h1>
          <p className="font-body text-lg text-mgr-text-neutral leading-relaxed max-w-2xl">
            Every MGR Couture garment is a dialogue between our craftsmanship and your distinct personality. Step into the atelier and let us bring your vision to reality with uncompromising precision.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-20">
          {/* First on phones: it is what people come to this page for */}
          <div className="lg:col-span-7 lg:order-2 card p-6 md:p-12 self-start">
            <h2 className="font-display text-3xl text-mgr-foreground mb-8">Submit an Inquiry</h2>
            <ContactForm />
          </div>

          <div className="lg:col-span-5 lg:order-1">
            <h2 className="eyebrow mb-8">How it works</h2>
            <ol className="space-y-8">
              {STEPS.map(([title, text], i) => (
                <li key={title} className="flex gap-6">
                  <span className="font-display text-2xl text-mgr-primary" aria-hidden="true">0{i + 1}</span>
                  <div>
                    <h3 className="font-display text-xl text-mgr-foreground mb-2">{title}</h3>
                    <p className="font-body text-base text-mgr-text-neutral leading-relaxed">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="relative w-full aspect-[4/3] mt-14 overflow-hidden rounded-2xl hidden lg:block">
              <Image src={IMAGES.hero} alt="Model in a navy embroidered evening gown and tailored jacket" fill sizes="500px" className="object-cover object-[30%_20%]" />
            </div>
          </div>
        </div>
      </div>
    </PublicPage>
  );
}
