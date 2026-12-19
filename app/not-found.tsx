import type { Metadata } from "next";
import Link from "next/link";
import PublicPage from "@/components/PublicPage";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <PublicPage>
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-6 pt-32 pb-20">
        <p className="eyebrow mb-4">Page not found</p>
        <h1 className="font-display text-4xl md:text-6xl text-mgr-foreground mb-5">This thread leads nowhere</h1>
        <p className="font-body text-mgr-text-neutral mb-10 max-w-md">The page may have moved, or the link may be mistyped.</p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/collections" className="btn btn-primary">View collections</Link>
          <Link href="/" className="btn btn-outline">Return home</Link>
        </div>
      </div>
    </PublicPage>
  );
}
