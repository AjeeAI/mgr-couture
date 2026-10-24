"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useShortlist } from "@/components/providers/ShortlistContext";
import ShortlistDrawer from "@/components/ShortlistDrawer";
import ClientConciergeModal from "@/components/ClientConciergeModal";
import { useContactSettings } from "@/lib/queries/settings";

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState("");
  const pathname = usePathname();
  const { shortlist, setIsBagOpen, setIsConciergeOpen } = useShortlist();
  const { whatsappNumber } = useContactSettings();

  const navLinks = [
    { name: "Collections", href: "/collections" },
    { name: "The Story", href: "/#story" },
    { name: "The Showcase", href: "/#showcase" },
    { name: "Atelier", href: "/atelier" },
  ];

  // Dynamic scroll listener for elevated frosted glass transition
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Scrollspy logic to detect active hash section on the homepage
  useEffect(() => {
    if (pathname !== "/") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setActiveHash("");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveHash(`/#${entry.target.id}`);
          }
        });
      },
      { rootMargin: "-30% 0px -40% 0px" }
    );

    const sections = ["story", "showcase", "contact"]
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, [pathname]);

  const isActive = (href: string) => {
    if (href.startsWith("/#")) {
      return pathname === "/" && activeHash === href;
    }
    return pathname.startsWith(href);
  };

  const handleQuickWhatsApp = () => {
    const text = "Hello MGR Couture Atelier, I would like to inquire about a bespoke commission.";
    const cleanNumber = whatsappNumber.replace(/[^0-9]/g, "");
    window.open(`https://wa.me/${cleanNumber}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <header 
        className={`fixed top-0 w-full z-50 transition-all duration-500 ${
          scrolled 
            ? "bg-mgr-background/95 backdrop-blur-xl border-b border-mgr-primary/25 shadow-2xl py-3.5" 
            : "bg-mgr-background/60 backdrop-blur-md border-b border-mgr-primary/10 py-5"
        }`}
      >
        <nav className="flex justify-between items-center px-6 lg:px-16 xl:px-20 max-w-[1440px] mx-auto h-12 md:h-14">
          
          {/* Brand Logo */}
          <div className="flex items-center shrink-0">
            <Link 
              href="/" 
              className="flex items-center transition-opacity hover:opacity-80 duration-300 group"
              aria-label="MGR Couture Home"
            >
              <Image 
                src="https://res.cloudinary.com/hewpj3ti/image/upload/v1785046551/mgr_logo_cropped_tua45d.png"
                alt="MGR Couture"
                width={170}
                height={46}
                unoptimized
                priority
                className="h-8 md:h-9 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </Link>
          </div>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6 lg:gap-10">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <Link 
                  key={link.name}
                  href={link.href} 
                  className={`font-body text-xs uppercase tracking-[0.2em] transition-all duration-300 relative py-1 ${
                    active
                      ? "text-mgr-primary font-semibold"
                      : "text-mgr-text-neutral hover:text-mgr-foreground"
                  }`}
                >
                  <span>{link.name}</span>
                  {active && (
                    <span className="absolute bottom-0 left-0 w-full h-[1.5px] bg-mgr-primary rounded-full transition-all duration-300" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Right Action Cluster: Primary CTA & Utility Buttons */}
          <div className="flex items-center gap-3 lg:gap-5">
            
            {/* Primary Atelier CTA Button (Desktop) */}
            <Link
              href="/atelier"
              className="hidden lg:inline-flex items-center justify-center px-4 xl:px-5 py-2 text-[10px] xl:text-[11px] font-body uppercase tracking-[0.2em] border border-mgr-primary/60 text-mgr-primary hover:bg-mgr-primary hover:text-mgr-background transition-all duration-300 font-semibold rounded-sm shadow-sm hover:shadow-gold"
            >
              Book Consultation
            </Link>

            {/* Shopping Bag / Bespoke Shortlist Drawer Trigger */}
            <button 
              onClick={() => setIsBagOpen(true)}
              aria-label="View Bespoke Shortlist"
              title="Bespoke Shortlist"
              className="relative p-2 text-mgr-primary hover:text-white transition-all duration-300 hover:scale-105 cursor-pointer rounded-full hover:bg-mgr-primary/10"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                <path d="M3 6h18" />
                <path d="M16 10a4 4 0 0 1-8 0" />
              </svg>
              {shortlist.length > 0 && (
                <span className="absolute top-0.5 right-0.5 bg-mgr-primary text-mgr-background text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center font-body shadow-md">
                  {shortlist.length}
                </span>
              )}
            </button>
            
            {/* Account / Client Concierge Trigger */}
            <button 
              onClick={() => setIsConciergeOpen(true)}
              aria-label="Client Services & VIP Concierge"
              title="Client Services & VIP Concierge"
              className="relative p-2 text-mgr-primary hover:text-white transition-all duration-300 hover:scale-105 cursor-pointer rounded-full hover:bg-mgr-primary/10"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-mgr-background" />
            </button>

            {/* Mobile Menu Toggle Button */}
            <button 
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open Mobile Menu"
              className="md:hidden p-2 text-mgr-primary hover:text-white transition-colors cursor-pointer rounded-full hover:bg-mgr-primary/10"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="4" x2="20" y1="12" y2="12" />
                <line x1="4" x2="20" y1="6" y2="6" />
                <line x1="4" x2="20" y1="18" y2="18" />
              </svg>
            </button>
          </div>
          
        </nav>

        {/* --- MOBILE NAVIGATION DRAWER --- */}
        
        {/* Dark Backdrop */}
        <div 
          className={`fixed inset-0 bg-black/75 backdrop-blur-sm z-[200] transition-opacity duration-500 md:hidden ${
            mobileMenuOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
          }`}
          onClick={() => setMobileMenuOpen(false)}
        />

        {/* Slide-over Drawer Panel */}
        <div 
          className={`fixed top-0 right-0 h-full w-[85%] max-w-sm bg-mgr-surface z-[201] shadow-2xl transform transition-transform duration-500 ease-out flex flex-col border-l border-mgr-primary/20 md:hidden ${
            mobileMenuOpen ? "translate-x-0" : "translate-x-full"
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
        >
          {/* Drawer Header & Close Button */}
          <div className="flex items-center justify-between px-6 py-6 border-b border-mgr-primary/10 bg-mgr-surface">
            <div>
              <p className="font-body text-[9px] text-mgr-primary uppercase tracking-[0.25em] font-semibold">
                Haute Couture
              </p>
              <span className="font-display text-lg tracking-wide uppercase text-mgr-foreground">
                MGR Atelier
              </span>
            </div>
            
            <button 
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close Mobile Menu"
              className="w-10 h-10 bg-mgr-background rounded-full flex items-center justify-center text-mgr-foreground hover:text-mgr-primary transition-colors border border-mgr-primary/20 cursor-pointer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>

          {/* Drawer Navigation Links */}
          <div className="flex flex-col px-8 py-8 space-y-6 flex-grow bg-mgr-surface overflow-y-auto">
            {navLinks.map((link) => (
              <Link 
                key={link.name}
                href={link.href} 
                onClick={() => setMobileMenuOpen(false)}
                className={`transition-colors duration-300 font-display text-2xl tracking-wide uppercase flex items-center justify-between ${
                  isActive(link.href)
                    ? "text-mgr-primary font-bold"
                    : "text-mgr-foreground hover:text-mgr-primary"
                }`}
              >
                <span>{link.name}</span>
                {isActive(link.href) && (
                  <span className="text-sm text-mgr-primary">◆</span>
                )}
              </Link>
            ))}

            {/* Mobile Actions Cluster */}
            <div className="pt-6 border-t border-mgr-primary/15 space-y-3">
              <Link
                href="/atelier"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full py-3.5 bg-mgr-primary text-mgr-background font-body text-xs uppercase tracking-widest text-center block font-bold shadow-md hover:bg-white transition-all"
              >
                Book a Consultation
              </Link>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setIsBagOpen(true);
                }}
                className="w-full py-3 bg-mgr-primary/10 border border-mgr-primary/30 text-mgr-primary font-body text-xs uppercase tracking-widest text-center flex items-center justify-center gap-2 font-semibold hover:bg-mgr-primary/20 transition-all cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
                  <path d="M3 6h18" />
                  <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
                <span>Bespoke Shortlist ({shortlist.length})</span>
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleQuickWhatsApp();
                }}
                className="w-full py-3 bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 font-body text-xs uppercase tracking-widest text-center flex items-center justify-center gap-2 font-semibold hover:bg-emerald-600/30 transition-all cursor-pointer"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
                <span>VIP WhatsApp Concierge</span>
              </button>
            </div>

            {/* Staff Portal Link */}
            <div className="pt-4 border-t border-mgr-primary/10">
              <Link
                href="/admin/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="font-body text-[11px] text-mgr-text-neutral hover:text-mgr-primary uppercase tracking-widest flex items-center justify-between"
              >
                <span>Atelier Staff Terminal</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </div>

          {/* Drawer Footer */}
          <div className="p-6 border-t border-mgr-primary/10 text-center bg-mgr-surface">
            <p className="font-body text-[10px] text-mgr-text-neutral tracking-widest uppercase">
              MGR Couture • Bespoke Atelier
            </p>
          </div>
        </div>

      </header>

      {/* Global Slide-Over Drawers (Triggered via Header Buttons) */}
      <ShortlistDrawer />
      <ClientConciergeModal />
    </>
  );
}
