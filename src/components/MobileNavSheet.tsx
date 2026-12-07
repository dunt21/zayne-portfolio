import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface MobileNavSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  navItems: ReadonlyArray<{ to: string; label: string }>;
  pathname: string;
  hash: string;
  isNavItemActive: (to: string, pathname: string, hash: string) => boolean;
}

export function MobileNavSheet({
  open,
  onOpenChange,
  navItems,
  pathname,
  hash,
  isNavItemActive,
}: MobileNavSheetProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>
            Dir.Zayne<span className="text-aurora-mint">&deg;</span>
          </SheetTitle>
        </SheetHeader>
        <div className="mt-8 flex flex-col gap-2">
          {navItems.map((item) => {
            const active = isNavItemActive(item.to, pathname, hash);
            return (
              <SheetClose asChild key={item.to}>
                <Link
                  to={item.to}
                  onClick={() => {
                    if (item.to === "/#services" && pathname === "/") {
                      document
                        .getElementById("services")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }
                  }}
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
  );
}
