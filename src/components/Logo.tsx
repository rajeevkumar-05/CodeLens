/** Two rings and a focus point, with a gap where light enters. */
export const Mark = ({ className = "size-7" }: { className?: string }) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true" fill="none">
    <path d="M27.3 9.5A13 13 0 1 0 29 16" stroke="var(--accent)" strokeWidth="2.6" strokeLinecap="round" />
    <circle cx="16" cy="16" r="7" stroke="var(--hi)" strokeWidth="2.2" />
    <circle cx="16" cy="16" r="2.4" fill="var(--hi)" />
  </svg>
);
export const Logo = () => (
  <span className="inline-flex items-center gap-2 text-[17px] font-bold tracking-tight text-hi">
    <Mark />
    CodeLens
  </span>
);
