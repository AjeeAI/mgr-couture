import { ViewTransition } from "react";

/** Gives a garment's photo one identity across pages, so it travels between card and garment page. */
export default function GarmentMorph({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <ViewTransition name={`garment-${id}`} share="garment-photo" default="none">
      {children}
    </ViewTransition>
  );
}
