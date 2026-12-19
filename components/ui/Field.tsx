"use client";

import { createElement, useId } from "react";
import { AlertIcon } from "@/components/ui/icons";

type Shared = { label: string; error?: string; hint?: React.ReactNode; required?: boolean };
type InputProps = Shared & { as?: "input" } & React.InputHTMLAttributes<HTMLInputElement>;
type TextareaProps = Shared & { as: "textarea" } & React.TextareaHTMLAttributes<HTMLTextAreaElement>;
type SelectProps = Shared & { as: "select" } & React.SelectHTMLAttributes<HTMLSelectElement>;

/** Labelled form control with its hint and error announced to screen readers. */
export default function Field({ label, error, hint, required, ...props }: InputProps | TextareaProps | SelectProps) {
  const id = useId();
  const noteId = `${id}-note`;
  const shared = {
    id,
    "aria-invalid": error ? true : undefined,
    "aria-required": required || undefined,
    "aria-describedby": error || hint ? noteId : undefined,
    className: "field",
  };

  const { as = "input", ...rest } = props;

  return (
    <div>
      <label htmlFor={id} className="label">
        {label} {required && <span className="text-mgr-primary" aria-hidden="true">*</span>}
      </label>
      {createElement(as, { ...rest, ...shared })}
      {error ? (
        <p id={noteId} className="mt-2 text-rose-400 font-body text-xs flex items-center gap-1.5 animate-fade-in">
          <AlertIcon size={14} className="shrink-0" /> {error}
        </p>
      ) : hint ? (
        <div id={noteId} className="mt-2 font-body text-xs text-mgr-text-neutral">{hint}</div>
      ) : null}
    </div>
  );
}
