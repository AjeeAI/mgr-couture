"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/components/admin/SignOutButton";
import Drawer from "@/components/ui/Drawer";
import { MenuIcon } from "@/components/ui/icons";
import { IMAGES } from "@/lib/site";

const NAV = [
  { name: "Dashboard", href: "/admin/dashboard", icon: "M3 3h7v7H3z M14 3h7v7h-7z M14 14h7v7h-7z M3 14h7v7H3z" },
  { name: "Inquiries", href: "/admin/inquiries", icon: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" },
  { name: "Orders", href: "/admin/orders", icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8" },
  { name: "Catalog", href: "/admin/catalog", icon: "M4 3h16a1 1 0 0 1 1 1v6H3V4a1 1 0 0 1 1-1z M3 14h18v6a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" },
  { name: "Settings", href: "/admin/settings", icon: "M4 6h10 M18 6h2 M4 12h2 M10 12h10 M4 18h10 M18 18h2 M16 4v4 M8 10v4 M16 16v4" },
];

function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <div className="flex flex-col h-full">
      <nav aria-label="Admin" className="flex-1 py-6 px-4 space-y-1">
        {NAV.map(({ name, href, icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-4 px-4 min-h-12 rounded-lg font-body text-sm transition-colors ${
                active ? "bg-mgr-primary/15 text-mgr-primary font-semibold" : "text-mgr-text-neutral hover:bg-mgr-primary/5 hover:text-mgr-foreground"
              }`}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={icon} />
              </svg>
              {name}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-mgr-primary/10 font-body text-sm">
        <Link href="/" target="_blank" className="flex items-center px-4 min-h-11 text-mgr-text-neutral hover:text-mgr-foreground">View website ↗</Link>
        <button type="button" onClick={signOut} className="w-full flex items-center px-4 min-h-11 text-mgr-text-neutral hover:text-red-400">Sign out</button>
      </div>
    </div>
  );
}

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const logo = <Image src={IMAGES.logo} alt="MGR Couture admin" width={120} height={32} loading="eager" className="h-8 w-auto" />;

  return (
    <div className="min-h-dvh lg:flex">
      <aside className="hidden lg:flex w-60 shrink-0 bg-mgr-surface border-r border-mgr-primary/10 flex-col sticky top-0 h-dvh overflow-y-auto">
        <div className="h-20 shrink-0 flex items-center px-8 border-b border-mgr-primary/10">{logo}</div>
        <AdminNav />
      </aside>

      <header className="lg:hidden sticky top-0 z-40 h-16 px-4 flex items-center justify-between bg-mgr-surface border-b border-mgr-primary/15">
        {logo}
        <button type="button" onClick={() => setMenuOpen(true)} aria-label="Open admin menu" className="w-11 h-11 flex items-center justify-center text-mgr-primary">
          <MenuIcon />
        </button>
      </header>
      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} label="Admin menu" title="Admin" side="left" className="max-w-72">
        <AdminNav onNavigate={() => setMenuOpen(false)} />
      </Drawer>

      <main className="flex-1 min-w-0 px-4 py-8 sm:px-8 lg:p-12">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
