import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export function Layout() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const targetId = hash.slice(1);
      requestAnimationFrame(() => {
        document
          .getElementById(targetId)
          ?.scrollIntoView({ behavior: "smooth" });
      });
      return;
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);

  return (
    <div className="page-ambient-canvas relative flex min-h-screen flex-col overflow-x-clip text-foreground">
      {/* Subtle EnDasmu-style blurred ambient spheres starting beneath the Hero */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      >
        <div className="ambient-orb absolute -left-24 top-[28%] h-72 w-72 rounded-full" />
        <div className="ambient-orb ambient-orb-alt absolute -right-20 top-[56%] h-80 w-80 rounded-full" />
        <div className="ambient-orb absolute left-[12%] top-[82%] h-64 w-64 rounded-full" />
      </div>

      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main-content" className="relative z-10 flex-1 pt-[72px]">
        <Outlet />
      </main>
      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
