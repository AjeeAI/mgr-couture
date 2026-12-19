"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({ error, unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6 py-20">
      <h1 className="font-display text-4xl text-mgr-foreground mb-5">Something came undone</h1>
      <p className="font-body text-mgr-text-neutral mb-10 max-w-md">The page could not be loaded. Please try again.</p>
      <div className="flex flex-wrap justify-center gap-4">
        <button type="button" onClick={() => unstable_retry()} className="btn btn-primary">Try again</button>
        <Link href="/" className="btn btn-outline">Return home</Link>
      </div>
    </main>
  );
}
