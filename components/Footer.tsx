"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Drawer from "@/components/ui/Drawer";
import { InstagramIcon } from "@/components/ui/icons";
import { IMAGES, INSTAGRAM } from "@/lib/site";

const POLICIES = {
  privacy: {
    title: "Privacy & Client Discretion",
    intro: "At MGR Couture, discretion is paramount. We treat client information, measurements, fitting photographs and event dates with complete confidentiality.",
    sections: [
      ["What we collect", "Details you share through our inquiry forms are used only to schedule consultations, source fabric and speak with you by WhatsApp and email."],
      ["Who sees it", "We do not sell or disclose client identities or requests to third parties. Fitting images stay within our private atelier archives."],
    ],
  },
  terms: {
    title: "Commission Terms",
    intro: "Every MGR Couture garment is handcrafted to your personality and individual specifications.",
    sections: [
      ["Fittings and measurements", "Garments are cut from custom pattern blocks, so please make sure measurements are accurate at consultation. Milestones and fittings are agreed with you before construction begins."],
      ["Our guarantee", "We take pride in our 100% timely delivery record. No sudden style changes and no unannounced delays: your piece arrives as envisioned, on your timeline."],
    ],
  },
};

const linkClass = "text-mgr-text-neutral hover:text-mgr-primary transition-colors font-body text-sm py-2";

export default function Footer() {
  const [open, setOpen] = useState(false);
  const [policy, setPolicy] = useState<keyof typeof POLICIES>("privacy");
  const show = (next: keyof typeof POLICIES) => {
    setPolicy(next);
    setOpen(true);
  };
  const { title, intro, sections } = POLICIES[policy];

  return (
    <footer className="bg-mgr-surface pt-16 pb-10 border-t border-mgr-primary/10">
      <div className="flex flex-col md:flex-row justify-between items-center px-6 md:px-20 max-w-[1440px] mx-auto gap-10">
        <div className="text-center md:text-left flex flex-col items-center md:items-start gap-4">
          <Link href="/" aria-label="MGR Couture home" className="transition-opacity hover:opacity-80">
            <Image src={IMAGES.logo} alt="MGR Couture" width={180} height={50} className="h-10 w-auto" />
          </Link>
          <p className="font-body text-sm text-mgr-text-neutral">Bespoke elegance, delivered worldwide.</p>
          <a
            href={INSTAGRAM.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`MGR Couture on Instagram, ${INSTAGRAM.handle}`}
            className="inline-flex items-center gap-2.5 min-h-11 font-body text-sm text-mgr-primary hover:text-white transition-colors"
          >
            <InstagramIcon /> {INSTAGRAM.handle}
          </a>
        </div>
        <div className="flex flex-wrap justify-center md:justify-end gap-x-8 gap-y-2">
          <Link href="/collections" className={linkClass}>Collections</Link>
          <Link href="/atelier" className={linkClass}>Book a consultation</Link>
          <button type="button" onClick={() => show("privacy")} className={linkClass}>Privacy</button>
          <button type="button" onClick={() => show("terms")} className={linkClass}>Terms</button>
          <Link href="/admin/dashboard" className={linkClass}>Staff</Link>
        </div>
      </div>

      <p className="mt-12 pt-8 mx-6 text-center border-t border-mgr-primary/10 text-mgr-text-neutral font-body text-xs">
        © {new Date().getFullYear()} MGR Couture. All rights reserved.
      </p>

      <Drawer open={open} onClose={() => setOpen(false)} label={title} eyebrow="MGR Couture" title={title}>
        <div className="p-6 space-y-6 font-body text-base text-mgr-text-neutral leading-relaxed">
          <p>{intro}</p>
          {sections.map(([heading, text]) => (
            <section key={heading}>
              <h3 className="font-semibold text-mgr-primary mb-1">{heading}</h3>
              <p>{text}</p>
            </section>
          ))}
        </div>
      </Drawer>
    </footer>
  );
}
