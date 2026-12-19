"use client";

import { useRef } from "react";
import { CloseIcon } from "@/components/ui/icons";
import { useDialog } from "@/components/ui/useDialog";

interface DrawerProps {
  open: boolean;
  onClose: () => void;
  label: string;
  children: React.ReactNode;
  /** Optional title bar. Without one, only a floating close button is shown. */
  eyebrow?: string;
  title?: React.ReactNode;
  footer?: React.ReactNode;
  side?: "left" | "right";
  className?: string;
}

/** Slide-over panel used across the public site and the admin. */
export default function Drawer({
  open, onClose, label, children, eyebrow, title, footer, side = "right", className = "max-w-md",
}: DrawerProps) {
  const ref = useRef<HTMLDivElement>(null);
  useDialog(open, ref, onClose);

  const closeButton = (
    <button
      type="button"
      onClick={onClose}
      aria-label="Close"
      className="w-11 h-11 shrink-0 bg-mgr-background/85 rounded-full flex items-center justify-center text-mgr-foreground hover:text-mgr-primary transition-colors border border-mgr-primary/30"
    >
      <CloseIcon />
    </button>
  );

  return (
    <div inert={!open} className={`fixed inset-0 z-[200] overflow-hidden ${open ? "" : "pointer-events-none"}`}>
      <div
        onClick={onClose}
        className={`absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        tabIndex={-1}
        className={`absolute inset-y-0 w-full ${className} bg-mgr-surface flex flex-col outline-none border-mgr-primary/20 transition-[translate] duration-400 ease-out ${
          side === "right" ? "right-0 border-l" : "left-0 border-r"
        } ${open ? "translate-x-0 shadow-2xl" : side === "right" ? "translate-x-full" : "-translate-x-full"}`}
      >
        {title ? (
          <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-mgr-primary/15">
            <div className="min-w-0">
              {eyebrow && <p className="eyebrow mb-1">{eyebrow}</p>}
              <h2 className="font-display text-2xl text-mgr-foreground break-words">{title}</h2>
            </div>
            {closeButton}
          </div>
        ) : (
          <div className="absolute top-4 right-4 z-30">{closeButton}</div>
        )}
        <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <div className="p-6 border-t border-mgr-primary/15">{footer}</div>}
      </div>
    </div>
  );
}
