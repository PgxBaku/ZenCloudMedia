"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Bot,
  Compass,
  FileText,
  Film,
  Home,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { useTheme } from "./ThemeProvider";

type PaletteItem = {
  id: string;
  label: string;
  group: "Pages" | "Actions" | "Channels";
  href?: string;
  external?: boolean;
  action?: () => void;
  Icon: typeof Home;
};

export default function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      const raf = window.requestAnimationFrame(() => {
        setQuery("");
        inputRef.current?.focus();
      });
      return () => window.cancelAnimationFrame(raf);
    }
  }, [open]);

  const items: PaletteItem[] = useMemo(
    () => [
      { id: "home", label: "Home — Featured videos", group: "Pages", href: "/", Icon: Home },
      { id: "reels", label: "Videos and channels", group: "Pages", href: "/reels", Icon: Film },
      { id: "dashboard", label: "Dashboard — Studio demo", group: "Pages", href: "/dashboard", Icon: ArrowRight },
      { id: "about", label: "About — How we make videos", group: "Pages", href: "/about", Icon: Compass },
      { id: "editorial", label: "Editorial Policy — Source checks", group: "Pages", href: "/editorial", Icon: FileText },
      { id: "guestbook", label: "AI & Human Guestbook", group: "Pages", href: "/guestbook", Icon: Bot },
      { id: "sim", label: "Jump to Eight-Stage Demo", group: "Pages", href: "/#simulator", Icon: ArrowRight },
      {
        id: "theme",
        label: `Switch to ${theme === "dark" ? "Light Archival Paper" : "Dark Obsidian Studio"} theme`,
        group: "Actions",
        action: () => {
          toggleTheme();
          onClose();
        },
        Icon: theme === "dark" ? Sun : Moon,
      },
      { id: "yt", label: "YouTube Shorts (@ZenCloud1Media)", group: "Channels", href: "https://www.youtube.com/@ZenCloud1Media/shorts", external: true, Icon: ArrowRight },
      { id: "tt", label: "TikTok (@baku_retsu)", group: "Channels", href: "https://www.tiktok.com/@baku_retsu", external: true, Icon: ArrowRight },
      { id: "fb", label: "Facebook Reels", group: "Channels", href: "https://www.facebook.com/61573241866709", external: true, Icon: ArrowRight },
    ],
    [theme, toggleTheme, onClose],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  const runItem = (item: PaletteItem) => {
    if (item.action) {
      item.action();
      return;
    }
    if (item.href) {
      if (item.external) {
        window.open(item.href, "_blank", "noopener,noreferrer");
      } else {
        router.push(item.href);
      }
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-24 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
          >
            <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-3.5">
              <Search className="size-4 text-[var(--muted)]" aria-hidden="true" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") onClose();
                  if (e.key === "Enter" && filtered[0]) runItem(filtered[0]);
                }}
                placeholder="Jump to page, reel channel, or toggle theme..."
                aria-label="Search commands"
                className="w-full bg-transparent text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close command palette"
                className="grid size-8 cursor-pointer place-items-center rounded-full border border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)]"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-[var(--muted)]">
                  No matches for &quot;{query}&quot;
                </p>
              ) : (
                filtered.map((item) => {
                  const Icon = item.Icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => runItem(item)}
                      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-2xl px-3.5 py-2.5 text-left text-sm transition-colors hover:bg-[var(--surface-alt)]"
                    >
                      <span className="flex items-center gap-3 text-[var(--ink)]">
                        <Icon className="size-4 text-[var(--teal)]" aria-hidden="true" />
                        <span>{item.label}</span>
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--muted)]">
                        {item.group}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
