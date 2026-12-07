import { Suspense, lazy, useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { HERO_MEDIA } from "@/data/hero";
import { cn } from "@/lib/utils";

const MobileNavSheet = lazy(() =>
  import("@/components/MobileNavSheet").then((m) => ({
    default: m.MobileNavSheet,
  }))
);

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/work", label: "Work" },
  { to: "/#services", label: "Services" },
  { to: "/about", label: "About" },
] as const;

function isNavItemActive(to: string, pathname: string, hash: string): boolean {
  if (to === "/#services") return pathname === "/" && hash === "#services";
  if (to === "/") return pathname === "/" && hash !== "#services";
  if (to === "/work") return pathname.startsWith("/work");
  return pathname === to;
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const { pathname, hash } = useLocation();

  useEffect(() => {
    let frame = 0;
    const updateScroll = () => {
      frame = 0;
      const next = window.scrollY > 16;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    const onScroll = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(updateScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    setSheetOpen(false);
  }, [pathname]);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 h-[76px] transition-all duration-300",
        scrolled
          ? "aurora-nav-scrolled"
          : "border-b border-transparent bg-transparent"
      )}
    >
      <nav
        className="container flex h-full items-center justify-between gap-4"
        aria-label="Main navigation"
      >
        <Link
          to="/"
          aria-label="Dir.Zayne — Zayne Editz and Visuals"
          className="group inline-flex items-center"
        >
          <span className="relative flex h-10 w-36 items-center justify-center overflow-hidden transition-opacity duration-200 group-hover:opacity-85">
            <img
              src={HERO_MEDIA.logoUrl}
              srcSet={HERO_MEDIA.logoSrcSet}
              sizes="144px"
              width={HERO_MEDIA.logoWidth}
              height={HERO_MEDIA.logoHeight}
              decoding="async"
              alt="Zayne Editz & Visuals"
              className="h-11 w-auto max-w-none shrink-0 brightness-0 invert"
            />
          </span>
        </Link>

        <div className="aurora-nav-pill hidden items-center gap-1 rounded-full p-1.5 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item.to, pathname, hash);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => {
                  if (item.to === "/#services" && pathname === "/") {
                    document
                      .getElementById("services")
                      ?.scrollIntoView({ behavior: "smooth" });
                  }
                }}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full border border-transparent px-4 py-1.5 text-sm font-medium transition-all duration-200",
                  active
                    ? "aurora-nav-pill-active"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <Button
            asChild
            size="sm"
            className="group hidden h-10 px-5 md:inline-flex"
          >
            <Link to="/contact">
              <span>Start a project</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Button>

          <div className="md:hidden">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full"
              aria-label="Open menu"
              onClick={() => setSheetOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            {sheetOpen && (
              <Suspense fallback={null}>
                <MobileNavSheet
                  open={sheetOpen}
                  onOpenChange={setSheetOpen}
                  navItems={NAV_ITEMS}
                  pathname={pathname}
                  hash={hash}
                  isNavItemActive={isNavItemActive}
                />
              </Suspense>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
