"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useShortlist } from "@/components/providers/ShortlistContext";
import Drawer from "@/components/ui/Drawer";
import { BagIcon, ChatIcon, MenuIcon, UserIcon } from "@/components/ui/icons";
import { whatsappLink } from "@/lib/format";
import { useContactSettings } from "@/lib/queries/settings";
import { IMAGES } from "@/lib/site";

const NAV_LINKS = [
  { name: "Collections", href: "/collections" },
  { name: "The Story", href: "/#story" },
  { name: "The Showcase", href: "/#showcase" },
  { name: "Atelier", href: "/atelier" },
];

const iconButton =
  "relative w-11 h-11 flex items-center justify-center text-mgr-primary hover:text-white transition-colors rounded-full hover:bg-mgr-primary/10";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const pathname = usePathname();
  const { shortlist, setIsBagOpen, setIsConciergeOpen } = useShortlist();
  const { whatsappNumber } = useContactSettings();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the homepage section currently in view
  useEffect(() => {
    if (pathname !== "/") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(`/#${entry.target.id}`);
          else setActiveSection((current) => (current === `/#${entry.target.id}` ? "" : current));
        }
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    ["story", "showcase", "contact"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [pathname]);

  const isActive = (href: string) =>
    href.startsWith("/#") ? pathname === "/" && activeSection === href : pathname.startsWith(href);

  return (
    <>
      <header
        style={{ viewTransitionName: "site-header" }}
        className={`fixed top-0 w-full z-50 border-b transition-[background-color,border-color,box-shadow] duration-500 ${
          scrolled
            ? "bg-mgr-background/95 backdrop-blur-xl border-mgr-primary/25 shadow-2xl"
            : "bg-transparent border-transparent"
        }`}
      >
        <nav
          aria-label="Main"
          className={`flex justify-between items-center px-5 md:px-10 xl:px-20 max-w-[1440px] mx-auto transition-[height] duration-500 ${
            scrolled ? "h-16 md:h-18" : "h-18 md:h-22"
          }`}
        >
          <Link href="/" aria-label="MGR Couture home" className="shrink-0 transition-opacity hover:opacity-80">
            <Image src={IMAGES.logo} alt="MGR Couture" width={170} height={46} loading="eager" className="h-9 w-auto object-contain" />
          </Link>

          <div className="hidden lg:flex items-center gap-10">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                aria-current={isActive(link.href) ? "page" : undefined}
                className={`font-body text-xs uppercase tracking-[0.18em] py-2 border-b transition-colors duration-300 ${
                  isActive(link.href)
                    ? "text-mgr-primary font-semibold border-mgr-primary"
                    : `${scrolled ? "text-mgr-text-neutral" : "text-mgr-foreground"} hover:text-mgr-primary border-transparent`
                }`}
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <span className="hidden md:block mr-3"><Link href="/atelier" className="btn btn-outline">Book consultation</Link></span>

            <button
              type="button"
              onClick={() => setIsBagOpen(true)}
              aria-label={`Open your shortlist, ${shortlist.length} ${shortlist.length === 1 ? "piece" : "pieces"}`}
              className={iconButton}
            >
              <BagIcon />
              {shortlist.length > 0 && (
                <span className="absolute top-1 right-1 bg-mgr-primary text-mgr-background text-[11px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center">
                  {shortlist.length}
                </span>
              )}
            </button>

            <button type="button" onClick={() => setIsConciergeOpen(true)} aria-label="Open client services" className={iconButton}>
              <UserIcon />
            </button>

            <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open menu" className={`${iconButton} lg:hidden`}>
              <MenuIcon size={22} />
            </button>
          </div>
        </nav>
      </header>

      {/* Outside <header>: its backdrop blur would otherwise trap this full-screen drawer inside the bar. */}
      <Drawer
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        label="Menu"
        eyebrow="MGR Couture"
        title="Menu"
        className="max-w-sm"
        footer={
          <Link href="/admin/dashboard" className="font-body text-xs text-mgr-text-neutral hover:text-mgr-primary">
            Staff sign in
          </Link>
        }
      >
        <nav aria-label="Mobile" className="px-6 py-4 flex flex-col">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.name}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              aria-current={isActive(link.href) ? "page" : undefined}
              className={`font-display text-2xl py-4 border-b border-mgr-primary/10 transition-colors ${
                isActive(link.href) ? "text-mgr-primary" : "text-mgr-foreground hover:text-mgr-primary"
              }`}
            >
              {link.name}
            </Link>
          ))}
        </nav>
        <div className="px-6 pb-8 pt-4 flex flex-col gap-3">
          <Link href="/atelier" onClick={() => setMenuOpen(false)} className="btn btn-primary">Book a consultation</Link>
          <button type="button" onClick={() => { setMenuOpen(false); setIsBagOpen(true); }} className="btn btn-outline">
            <BagIcon size={16} /> Your shortlist ({shortlist.length})
          </button>
          <a
            href={whatsappLink(whatsappNumber, "Hello MGR Couture, I would like to ask about a bespoke commission.")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-whatsapp"
          >
            <ChatIcon size={16} /> Chat on WhatsApp
          </a>
        </div>
      </Drawer>
    </>
  );
}
