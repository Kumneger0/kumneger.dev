import { useEffect, useState } from "react";

export default function ScrollTopAndComments() {
  const [visible, setVisible] = useState(false);

  const handleScrollToTop = () => {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
  };

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY >= 240);
    };
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!visible) return null;

  return (
    <div className="fixed bottom-6 right-6 z-20 hidden md:flex">
      <button
        type="button"
        aria-label="Scroll to top"
        onClick={handleScrollToTop}
        className="min-h-9 min-w-9 flex items-center justify-center rounded-md border border-terminal-border bg-terminal-surface/90 p-2 text-terminal-muted hover:text-terminal-accent hover:border-terminal-accent/40 transition-colors cursor-pointer"
      >
        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </div>
  );
}
