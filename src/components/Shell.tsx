"use client";
import { clsx } from "clsx";
import { BarChart3, BookOpen, FolderGit2, GitPullRequest, LayoutGrid, ListChecks, Menu, Plus, ScrollText, Settings2, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef } from "react";
import { PROVIDERS } from "@/ai/models";
import { useSettings } from "@/lib/store";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { LinkButton } from "./ui";

const NAV = [
  { href: "/app", label: "Overview", icon: LayoutGrid },
  { href: "/app/reviews", label: "Reviews", icon: ScrollText },
  { href: "/app/repos", label: "Repositories", icon: FolderGit2 },
  { href: "/app/pulls", label: "Pull requests", icon: GitPullRequest },
  { href: "/app/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/app/rules", label: "Rules", icon: ListChecks },
  { href: "/app/settings", label: "Settings", icon: Settings2 },
];

function Nav() {
  const path = usePathname();
  const { provider, model, keys } = useSettings();
  const label = PROVIDERS[provider].models.find((m) => m.id === model)?.label;
  return (
    <div className="flex h-full flex-col gap-5 p-4">
      <Link href="/" className="px-1.5 pt-1" aria-label="CodeLens home">
        <Logo />
      </Link>
      <LinkButton href="/app/review" look="primary" className="w-full">
        <Plus aria-hidden="true" /> New review
      </LinkButton>
      <nav aria-label="Workspace" className="flex flex-col gap-0.5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const on = href === "/app" ? path === href : path.startsWith(href);
          return (
            <Link key={href} href={href} aria-current={on ? "page" : undefined} className={clsx("flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium", on ? "bg-accent-soft text-hi" : "text-mid hover:bg-raised hover:text-hi")}>
              <Icon className={clsx("size-4", on ? "text-accent" : "text-low")} aria-hidden="true" />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto space-y-3">
        <Link href="/app/settings" className="block rounded-lg border border-line px-3 py-2.5 text-[13px] hover:bg-raised">
          <span className="block text-low">Reviewing with</span>
          <span className="block font-semibold text-hi">{keys[provider] ? `Rules and ${label}` : "Rules only"}</span>
        </Link>
        <div className="flex items-center justify-between">
          <Link href="/docs" className="flex min-h-10 items-center gap-2 px-1.5 text-sm font-medium hover:text-hi">
            <BookOpen className="size-4 text-low" aria-hidden="true" /> Docs
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </div>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const drawer = useRef<HTMLDialogElement>(null);
  const path = usePathname();
  useEffect(() => drawer.current?.close(), [path]);
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[236px_minmax(0,1fr)]">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2">
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-dvh border-r border-line bg-surface lg:block">
        <Nav />
      </aside>
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
        <Link href="/" aria-label="CodeLens home">
          <Logo />
        </Link>
        <button type="button" onClick={() => drawer.current?.showModal()} aria-label="Open menu" className="grid size-10 place-items-center rounded-lg hover:bg-raised">
          <Menu className="size-5" aria-hidden="true" />
        </button>
      </header>
      <dialog ref={drawer} aria-label="Menu" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()} className="m-0 h-dvh max-h-none w-72 max-w-[85vw] border-r border-line bg-surface text-mid backdrop:bg-black/50 lg:hidden">
        <button type="button" onClick={() => drawer.current?.close()} aria-label="Close menu" className="absolute right-3 top-3.5 z-10 grid size-10 place-items-center rounded-lg hover:bg-raised">
          <X className="size-5" aria-hidden="true" />
        </button>
        <Nav />
      </dialog>
      <main id="main" className="mx-auto w-full max-w-[1180px] px-4 pb-20 pt-7 sm:px-8 lg:pt-9">
        {children}
      </main>
    </div>
  );
}
