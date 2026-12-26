"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Moon, Search, Sun, X } from "lucide-react";
import CommandPalette from "./CommandPalette";
import { useTheme } from "./ThemeProvider";

const NAV_LINKS = [
  { label: "Story", href: "/#story" },
  { label: "Reels", href: "/reels" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Simulator", href: "/#simulator" },
  { label: "About", href: "/about" },
  { label: "Editorial", href: "/editorial" },
  { label: "Guestbook", href: "/guestbook" },
];

export default function StudioHeader() {
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [hash, setHash] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [navHovered, setNavHovered] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const [pillStyle, setPillStyle] = useState<{
    left: number;
    width: number;
    opacity: number;
    animate: boolean;
  }>({
    left: 0,
    width: 0,
    opacity: 0,
    animate: false,
  });

  const navRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  useEffect(() => {
    const syncHash = () => setHash(window.location.hash || "");
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isLinkActive = useCallback(
    (href: string) => {
      if (href.startsWith("/#")) {
        return pathname === "/" && hash === href.slice(1);
      }
      return pathname === href || pathname.startsWith(`${href}/`);
    },
    [hash, pathname],
  );

  const activeHref = NAV_LINKS.find((l) => isLinkActive(l.href))?.href ?? null;
  const targetHref = hoveredHref ?? activeHref;

  // Position sliding glow pill under hovered or active nav item without flying in from x=0 on reload
  useLayoutEffect(() => {
    const nav = navRef.current;
    const el = targetHref ? itemRefs.current[targetHref] : null;
    if (!nav || !el) {
      setPillStyle((prev) =>
        prev.opacity === 0 ? prev : { ...prev, opacity: 0 },
      );
      return;
    }
    const navRect = nav.getBoundingClientRect();
    const elRect = el.getBoundingClientRect();
    setPillStyle((prev) => ({
      left: elRect.left - navRect.left,
      width: elRect.width,
      opacity: 1,
      animate: prev.opacity === 1,
    }));
  }, [targetHref, pathname, hash]);

  // Keep pill aligned on window resize
  useEffect(() => {
    const onResize = () => {
      const nav = navRef.current;
      const el = targetHref ? itemRefs.current[targetHref] : null;
      if (!nav || !el) return;
      const navRect = nav.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      setPillStyle({
        left: elRect.left - navRect.left,
        width: elRect.width,
        opacity: 1,
        animate: false,
      });
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [targetHref]);

  const handleNavMove = useCallback((e: PointerEvent<HTMLElement>) => {
    if (!navRef.current) return;
    const r = navRef.current.getBoundingClientRect();
    const nx = ((e.clientX - r.left) / r.width) * 100;
    const ny = ((e.clientY - r.top) / r.height) * 100;
    navRef.current.style.setProperty("--nx", `${nx.toFixed(1)}%`);
    navRef.current.style.setProperty("--ny", `${ny.toFixed(1)}%`);
  }, []);

  const isStandaloneApp =
    pathname.startsWith("/pgx/resume") ||
    pathname.startsWith("/resume") ||
    pathname.startsWith("/divination") ||
    pathname.startsWith("/admin");

  if (isStandaloneApp) return null;

  return (
    <>
      <header className="fixed inset-x-4 top-4 z-40 mx-auto max-w-7xl rounded-2xl border border-[var(--border)] bg-[var(--surface)]/88 shadow-xl shadow-black/10 backdrop-blur-xl">
        <div className="flex h-14 items-center justify-between px-4 sm:px-5">
          <Link
            href="/"
            onClick={(e) => {
              setHash("");
              setHoveredHref(null);
              if (pathname === "/") {
                e.preventDefault();
                window.history.replaceState(null, "", "/");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }
            }}
            className="flex items-center gap-2.5"
          >
            <span className="grid size-8 place-items-center overflow-hidden rounded-full border border-[var(--border)] bg-[#111210]">
              <Image
                src="/zencloudmedia-logo.png"
                alt="ZenCloudMedia"
                width={32}
                height={32}
                priority
                className="size-full object-cover"
              />
            </span>
            <span className="text-sm font-bold tracking-tight text-[var(--ink)]">
              ZenCloudMedia
            </span>
          </Link>

          <nav
            ref={navRef}
            aria-label="Primary navigation"
            onPointerMove={handleNavMove}
            onPointerEnter={() => setNavHovered(true)}
            onPointerLeave={() => {
              setNavHovered(false);
              setHoveredHref(null);
            }}
            className="relative hidden items-center gap-1 overflow-hidden rounded-xl border border-[var(--border)]/60 bg-[var(--surface-alt)]/45 p-1 md:flex"
          >
            {/* Moving pointer-glow highlighter (matches artwork spotlight) */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                navHovered ? "opacity-100" : "opacity-0"
              }`}
              style={{
                background:
                  "radial-gradient(120px circle at var(--nx, 50%) var(--ny, 50%), rgba(246,188,83,0.30), rgba(78,184,159,0.16) 52%, transparent 80%)",
              }}
            />

            {/* Sliding glowing pill indicator */}
            <div
              aria-hidden="true"
              style={{
                transform: `translateX(${pillStyle.left}px)`,
                width: `${pillStyle.width}px`,
                opacity: pillStyle.opacity,
              }}
              className={`pointer-events-none absolute bottom-1 top-1 left-0 rounded-lg border border-[var(--amber)]/45 bg-[var(--surface)] shadow-[0_0_16px_rgba(246,188,83,0.22)] ${
                pillStyle.animate
                  ? "transition-[transform,width,opacity] duration-250 ease-out"
                  : ""
              }`}
            />

            {NAV_LINKS.map((l) => {
              const active = isLinkActive(l.href);
              return (
                <Link
                  key={l.href}
                  ref={(el) => {
                    itemRefs.current[l.href] = el;
                  }}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  onMouseEnter={() => setHoveredHref(l.href)}
                  onFocus={() => setHoveredHref(l.href)}
                  onBlur={() => setHoveredHref(null)}
                  onClick={(e) => {
                    if (l.href.startsWith("/#")) {
                      const id = l.href.slice(2);
                      setHash(`#${id}`);
                      if (pathname === "/") {
                        e.preventDefault();
                        const target = document.getElementById(id);
                        if (target) {
                          window.history.replaceState(null, "", `#${id}`);
                          target.scrollIntoView({ behavior: "smooth", block: "start" });
                        }
                      }
                    } else {
                      setHash("");
                    }
                  }}
                  className={`relative z-10 inline-flex min-h-[32px] items-center rounded-lg px-3 text-sm font-medium transition-colors ${
                    active && pillStyle.opacity === 0
                      ? "bg-[var(--surface)] text-[var(--ink)] ring-1 ring-[var(--amber)]/40"
                      : active
                        ? "text-[var(--ink)]"
                        : "text-[var(--muted)] hover:text-[var(--ink)]"
                  }`}
                >
                  {l.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0.5 left-1/2 h-[2px] w-4 -translate-x-1/2 rounded-full bg-gradient-to-r from-[var(--teal)] to-[var(--amber)]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCmdOpen(true)}
              aria-label="Open command palette"
              className="hidden min-h-[36px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] px-3 text-xs font-medium text-[var(--muted)] transition-colors hover:text-[var(--ink)] sm:inline-flex"
            >
              <Search className="size-3.5" aria-hidden="true" />
              <span>Search</span>
              <kbd className="rounded border border-[var(--border)] px-1 font-mono text-[10px]">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
              className="grid size-9 cursor-pointer place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface-alt)] text-[var(--ink)] transition-colors hover:border-[var(--amber)]"
            >
              {theme === "dark" ? (
                <Sun className="size-4" aria-hidden="true" />
              ) : (
                <Moon className="size-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="grid size-9 cursor-pointer place-items-center rounded-xl border border-[var(--border)] text-[var(--ink)] md:hidden"
            >
              {menuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-t border-[var(--border)] px-4 py-3 md:hidden">
            <div className="flex flex-col gap-1">
              {NAV_LINKS.map((l) => {
                const active = isLinkActive(l.href);
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setMenuOpen(false)}
                    className={`flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm font-medium transition-colors ${
                      active
                        ? "border border-[var(--amber)]/45 bg-[var(--surface-alt)] font-semibold text-[var(--ink)]"
                        : "text-[var(--ink)] hover:bg-[var(--surface-alt)]"
                    }`}
                  >
                    <span>{l.label}</span>
                    {active && (
                      <span className="size-2 rounded-full bg-[var(--amber)]" aria-hidden="true" />
                    )}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  setCmdOpen(true);
                }}
                className="mt-1 flex min-h-[44px] cursor-pointer items-center gap-2 rounded-xl border border-[var(--border)] px-3 text-sm font-medium text-[var(--muted)]"
              >
                <Search className="size-4" />
                Open Command Palette (Ctrl+K)
              </button>
            </div>
          </div>
        )}
      </header>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </>
  );
}
