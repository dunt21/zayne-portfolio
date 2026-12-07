import { Link } from "react-router-dom";
import { Instagram } from "lucide-react";

import { HERO_MEDIA } from "@/data/hero";
import { STUDIO_CONTACT } from "@/data/contact";

const FOOTER_DISCIPLINES = [
  "ANIMATIONS & MOTION",
  "SHORT FORM & VIDEO",
  "GRAPHIC & FLYER CREATIVES",
] as const;

const FOOTER_LINKS = [
  { to: "/work", label: "Works" },
  { to: "/#services", label: "Services" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact us" },
] as const;

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
    </svg>
  );
}

function BehanceIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 7h5.2a2.4 2.4 0 0 1 0 4.8H3V7Z" />
      <path d="M3 11.8h5.7a2.6 2.6 0 0 1 0 5.2H3v-5.2Z" />
      <path d="M14.5 9h5" />
      <path d="M21 14.5a3.5 3.5 0 1 0-1 2.5" />
      <path d="M14 14h7" />
    </svg>
  );
}

const SOCIAL_ICONS = {
  Instagram,
  TikTok: TikTokIcon,
  Behance: BehanceIcon,
} as const;

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-white/10 pt-14">
      {/* Top Centered Brand & Discipline Strip */}
      <div className="container flex flex-col items-center text-center">
        <Link
          to="/"
          aria-label="Zayne Editz & Visuals"
          className="inline-flex items-center justify-center transition-opacity hover:opacity-85"
        >
          <span className="relative flex h-12 w-44 items-center justify-center overflow-hidden">
            <img
              src={HERO_MEDIA.logoUrl}
              srcSet={HERO_MEDIA.logoSrcSet}
              sizes="176px"
              width={HERO_MEDIA.logoWidth}
              height={HERO_MEDIA.logoHeight}
              loading="lazy"
              decoding="async"
              alt="Zayne Editz & Visuals"
              className="h-14 w-auto max-w-none shrink-0 brightness-0 invert"
            />
          </span>
        </Link>

        <ul className="mt-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-[11px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
          {FOOTER_DISCIPLINES.map((item) => (
            <li key={item} className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              {item}
            </li>
          ))}
        </ul>
      </div>

      {/* Horizontal Divider */}
      <div className="mt-10 border-t border-white/10" />

      {/* Middle Centered Navigation + Social Icon Squares */}
      <div className="container flex flex-col items-center py-10 text-center">
        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3 text-sm text-muted-foreground"
        >
          {FOOTER_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className="transition-colors hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="mt-8 flex items-center justify-center gap-3.5">
          {STUDIO_CONTACT.socials.map((social) => {
            const Icon =
              SOCIAL_ICONS[social.label as keyof typeof SOCIAL_ICONS] ??
              Instagram;
            return (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-secondary text-foreground transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:text-primary"
              >
                <Icon className="h-4 w-4" />
              </a>
            );
          })}
        </div>

        <p className="mt-6 text-xs text-muted-foreground/80">
          &copy; {year} Dir.Zayne &mdash; Zayne Editz &amp; Visuals
        </p>
      </div>

      {/* Oversized Soft-Glowing Wordmark Banner Below Footer */}
      <div className="footer-wordmark-backdrop relative flex w-full items-end justify-center overflow-hidden pt-2">
        <p
          aria-hidden="true"
          className="footer-wordmark-text select-none whitespace-nowrap font-display text-[clamp(4.25rem,17.5vw,15rem)] font-bold uppercase leading-[0.82] tracking-[-0.03em]"
        >
          DIR.ZAYNE
        </p>
      </div>
    </footer>
  );
}
