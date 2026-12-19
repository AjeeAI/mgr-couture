import { ViewTransition } from "react";
import { HydrationBoundary } from "@tanstack/react-query";
import ClientConciergeModal from "@/components/ClientConciergeModal";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ShortlistDrawer from "@/components/ShortlistDrawer";
import { prefetchPublicData } from "@/lib/prefetch";

/** Frame for every public page: live data, navigation, drawers and footer. */
export default async function PublicPage({ children }: { children: React.ReactNode }) {
  return (
    <HydrationBoundary state={await prefetchPublicData()}>
      <a href="#main" className="btn btn-primary fixed top-3 left-3 z-[300] -translate-y-24 focus:translate-y-0">
        Skip to content
      </a>
      {/* Fades between pages. React only runs enter and exit when this is outside the first element. */}
      <ViewTransition enter="page" exit="page" default="none">
        <div className="min-h-dvh flex flex-col">
          <Header />
          <main id="main" tabIndex={-1} className="flex-grow outline-none">{children}</main>
          <Footer />
        </div>
      </ViewTransition>
      <ShortlistDrawer />
      <ClientConciergeModal />
    </HydrationBoundary>
  );
}
