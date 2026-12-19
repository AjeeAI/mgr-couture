"use client";

import { useRef } from "react";
import { AlertIcon, CheckIcon } from "@/components/ui/icons";
import { useDialog } from "@/components/ui/useDialog";

export type ActionModalState = {
  type: "confirm" | "success" | "error" | "loading";
  title: string;
  message: string;
  confirmText?: string;
  onConfirm?: () => void;
};

const TONES = {
  confirm: "bg-amber-500/10 border-amber-500/30 text-amber-400",
  success: "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
  error: "bg-red-500/10 border-red-500/30 text-red-400",
  loading: "bg-mgr-primary/10 border-mgr-primary/30 border-t-mgr-primary animate-spin",
};

/** Confirmation and result dialog. Pass `null` to hide it. */
export default function ActionModal({ state, onClose }: { state: ActionModalState | null; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const dismiss = () => {
    if (state?.type !== "loading") onClose();
  };
  useDialog(!!state, ref, dismiss);
  if (!state) return null;
  const { type, title, message, confirmText = "Confirm", onConfirm } = state;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[400] flex items-center justify-center p-6 animate-fade-in">
      <div
        ref={ref}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="action-title"
        aria-describedby="action-message"
        tabIndex={-1}
        className="card w-full max-w-md p-8 shadow-2xl text-center outline-none"
      >
        <div className={`w-12 h-12 mx-auto mb-6 rounded-full border flex items-center justify-center ${TONES[type]}`}>
          {type === "success" ? <CheckIcon /> : type !== "loading" && <AlertIcon />}
        </div>
        <h3 id="action-title" className="font-display text-2xl text-mgr-foreground mb-3">{title}</h3>
        <p id="action-message" className="font-body text-sm text-mgr-text-neutral leading-relaxed mb-8 break-words">{message}</p>
        {type === "confirm" && (
          <div className="flex gap-4">
            <button type="button" onClick={onClose} className="btn btn-outline flex-1">Cancel</button>
            <button
              type="button"
              onClick={() => {
                // Close first: the action may open its own result dialog.
                onClose();
                onConfirm?.();
              }}
              className="btn btn-danger flex-1"
            >
              {confirmText}
            </button>
          </div>
        )}
        {(type === "success" || type === "error") && (
          <button type="button" onClick={onClose} className="btn btn-outline w-full">Done</button>
        )}
      </div>
    </div>
  );
}
