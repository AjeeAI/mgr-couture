"use client";

import { ChatIcon, InstagramIcon, MailIcon, PinIcon } from "@/components/ui/icons";
import { whatsappLink } from "@/lib/format";
import { useContactSettings } from "@/lib/queries/settings";
import { INSTAGRAM } from "@/lib/site";

/** Contact lines on the homepage. WhatsApp and email are managed from Admin > Settings. */
export default function ContactDetails() {
  const { whatsappNumber, phoneDisplay, email } = useContactSettings();
  const row = "flex items-center gap-4 text-mgr-foreground font-body text-base";
  return (
    <div className="space-y-5">
      <a href={whatsappLink(whatsappNumber)} target="_blank" rel="noopener noreferrer" className={`${row} hover:text-mgr-primary transition-colors`}>
        <ChatIcon className="text-mgr-primary shrink-0" /> {phoneDisplay}
      </a>
      <a href={`mailto:${email}`} className={`${row} hover:text-mgr-primary transition-colors break-all`}>
        <MailIcon className="text-mgr-primary shrink-0" /> {email}
      </a>
      <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer" aria-label={`Instagram, ${INSTAGRAM.handle}`} className={`${row} hover:text-mgr-primary transition-colors`}>
        <InstagramIcon className="text-mgr-primary shrink-0" /> {INSTAGRAM.handle}
      </a>
      <p className={row}><PinIcon className="text-mgr-primary shrink-0" /> Bespoke service, delivered worldwide</p>
    </div>
  );
}
