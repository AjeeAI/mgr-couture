import Link from "next/link";
import SilkHeroContainer from "@/components/SilkHeroContainer";

export default function Hero() {
  return (
    <SilkHeroContainer>
      <div className="relative z-10 px-6 md:px-20 max-w-[1440px] mx-auto w-full pt-28 pb-24">
        <div className="max-w-2xl">
          <p className="eyebrow mb-6 animate-rise">Bespoke Artistry</p>
          <h1 className="font-display text-[2.75rem] sm:text-5xl md:text-7xl text-mgr-foreground mb-8 leading-[1.1]">
            <span className="block animate-rise [animation-delay:120ms]">Own Your Style.</span>{" "}
            <span className="block italic font-normal text-slate-300 animate-rise [animation-delay:260ms]">On Your Terms.</span>
          </h1>
          <p className="font-body text-lg text-slate-300 mb-10 max-w-lg leading-relaxed animate-rise [animation-delay:420ms]">
            Bespoke elegance, precise tailoring, and timely delivery. Let your style speak before you do in garments crafted to mirror your distinct character.
          </p>
          <div className="flex flex-wrap gap-4 animate-rise [animation-delay:560ms]">
            <Link href="/collections" className="btn btn-primary">View collections</Link>
            <Link href="#contact" className="btn btn-outline backdrop-blur-sm">Book a consultation</Link>
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="absolute z-10 pointer-events-none bottom-0 left-1/2 w-px h-14 bg-gradient-to-b from-transparent to-mgr-primary/60" />
    </SilkHeroContainer>
  );
}
