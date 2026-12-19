export default function PageHeader({ title, text, children }: { title: string; text: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8 md:mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
      <div>
        <h1 className="font-display text-3xl md:text-4xl text-mgr-foreground mb-2">{title}</h1>
        <p className="font-body text-sm text-mgr-text-neutral max-w-xl">{text}</p>
      </div>
      {children}
    </header>
  );
}
