import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { to: "/", label: "Home" },
  { to: "/work", label: "Work" },
  { to: "/work/motion", label: "Motion" },
  { to: "/about", label: "About" },
] as const;

function isNavItemActive(to: string, pathname: string): boolean {
  if (to === "/") return pathname === "/";
  if (to === "/work/motion") return pathname === "/work/motion";
  if (to === "/work") {
    return pathname.startsWith("/work") && pathname !== "/work/motion";
  }
  return pathname === to;
}

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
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
        {/* Left: Minimal Brand Wordmark */}
        <Link
          to="/"
          aria-label="Dir.Zayne — Zayne Editz and Visuals"
          className="group inline-flex items-baseline font-display text-xl font-bold tracking-tight text-foreground transition-colors hover:text-primary"
        >
          <span>Dir.Zayne</span>
          <span
            aria-hidden="true"
            className="ml-0.5 text-sm font-semibold text-primary transition-transform duration-200 group-hover:scale-125"
          >
            &deg;
          </span>
        </Link>

        {/* Center: Floating Segmented Pill Nav */}
        <div className="aurora-nav-pill hidden items-center gap-1 rounded-full p-1.5 md:flex">
          {NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item.to, pathname);
            return (
              <Link
                key={item.to}
                to={item.to}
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

        {/* Right: Primary Pill CTA + Mobile Drawer Trigger */}
        <div className="flex items-center gap-2">
          <Button asChild size="sm" className="group hidden h-10 px-5 md:inline-flex">
            <Link to="/contact">
              <span>Start a project</span>
              <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </Button>

          <div className="md:hidden">
            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-full"
                  aria-label="Open menu"
                >
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle>
                    Dir.Zayne<span className="text-aurora-mint">&deg;</span>
                  </SheetTitle>
                </SheetHeader>
                <div className="mt-8 flex flex-col gap-2">
                  {NAV_ITEMS.map((item) => {
                    const active = isNavItemActive(item.to, pathname);
                    return (
                      <SheetClose asChild key={item.to}>
                        <Link
                          to={item.to}
                          className={cn(
                            "rounded-full border border-transparent px-4 py-2.5 text-base font-medium transition-colors",
                            active
                              ? "aurora-nav-pill-active"
                              : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
                          )}
                        >
                          {item.label}
                        </Link>
                      </SheetClose>
                    );
                  })}
                  <SheetClose asChild>
                    <Button asChild className="mt-4 w-full">
                      <Link to="/contact">
                        <span>Start a project</span>
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </SheetClose>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </nav>
    </header>
  );
}
