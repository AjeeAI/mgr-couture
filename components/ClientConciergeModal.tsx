"use client";

import Link from "next/link";
import { useShortlist } from "@/components/providers/ShortlistContext";
import Drawer from "@/components/ui/Drawer";
import { ChatIcon } from "@/components/ui/icons";
import { whatsappLink } from "@/lib/format";
import { useContactSettings } from "@/lib/queries/settings";

const panel = "p-6 rounded-2xl border border-mgr-primary/15 bg-mgr-background/50";

export default function ClientConciergeModal() {
  const { isConciergeOpen, setIsConciergeOpen, setIsBagOpen, shortlist } = useShortlist();
  const { whatsappNumber, phoneDisplay, email } = useContactSettings();
  const close = () => setIsConciergeOpen(false);

  return (
    <Drawer
      open={isConciergeOpen}
      onClose={close}
      label="Client services"
      eyebrow="Atelier concierge"
      title="Client Services"
      footer={
        <Link href="/admin/dashboard" className="font-body text-xs text-mgr-text-neutral hover:text-mgr-primary">
          Staff sign in
        </Link>
      }
    >
      <div className="p-6 space-y-5">
        <section className={panel}>
          <h3 className="font-display text-xl text-mgr-foreground mb-2">Talk to a stylist</h3>
          <p className="font-body text-sm text-mgr-text-neutral mb-5 leading-relaxed">
            Message us directly for fabric recommendations, timeline estimates and private fittings.
          </p>
          <a
            href={whatsappLink(whatsappNumber, "Hello MGR Couture, I would like to speak with a stylist about a bespoke commission.")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp w-full"
          >
            <ChatIcon size={16} /> Chat on WhatsApp
          </a>
          <p className="mt-4 font-body text-sm text-mgr-text-neutral leading-relaxed">
            {phoneDisplay}
            <br />
            <a href={`mailto:${email}`} className="hover:text-mgr-primary underline underline-offset-4 decoration-mgr-primary/40">{email}</a>
          </p>
        </section>

        <section className={panel}>
          <h3 className="font-display text-xl text-mgr-foreground mb-2">Book a private consultation</h3>
          <p className="font-body text-sm text-mgr-text-neutral mb-5 leading-relaxed">
            Reserve a consultation at the atelier, or arrange a remote measurement session.
          </p>
          <Link href="/atelier" onClick={close} className="btn btn-outline w-full">Begin booking</Link>
        </section>

        <section className={panel}>
          <h3 className="font-display text-xl text-mgr-foreground mb-2">Your shortlist</h3>
          <p className="font-body text-sm text-mgr-text-neutral mb-5">
            {shortlist.length === 0
              ? "Save pieces you love and send them to us together."
              : `${shortlist.length} ${shortlist.length === 1 ? "piece" : "pieces"} saved, ready to send in one request.`}
          </p>
          <button type="button" onClick={() => { close(); setIsBagOpen(true); }} className="btn btn-outline w-full">
            Open shortlist
          </button>
        </section>

        <section className="px-1 pt-2">
          <h3 className="eyebrow mb-3">Our commitment</h3>
          <dl className="space-y-3 font-body text-sm text-mgr-text-neutral">
            <div><dt className="font-semibold text-mgr-foreground">Tailoring timeline</dt><dd>2 to 4 weeks, depending on intricacy.</dd></div>
            <div><dt className="font-semibold text-mgr-foreground">Worldwide delivery</dt><dd>Insured white-glove international dispatch.</dd></div>
            <div><dt className="font-semibold text-mgr-foreground">Confidentiality</dt><dd>Discretion for private and red carpet clients.</dd></div>
          </dl>
        </section>
      </div>
    </Drawer>
  );
}
