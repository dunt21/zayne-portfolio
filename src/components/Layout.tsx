import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";

import { AmbientMotionBackdrop } from "@/components/AmbientMotionBackdrop";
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
      <AmbientMotionBackdrop />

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
