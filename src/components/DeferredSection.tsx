import { useEffect, useRef, useState, type ReactNode } from "react";

interface DeferredSectionProps {
  children: ReactNode;
  minHeight?: number;
  className?: string;
}

/**
 * Defers mounting offscreen below-the-fold sections until the user scrolls near them,
 * reserving height to prevent CLS while cutting initial main-thread React & layout cost.
 */
export function DeferredSection({
  children,
  minHeight = 560,
  className,
}: DeferredSectionProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const node = hostRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "450px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [visible]);

  if (visible) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={hostRef}
      style={{ minHeight: `${minHeight}px` }}
      aria-hidden="true"
      className={className}
    />
  );
}
