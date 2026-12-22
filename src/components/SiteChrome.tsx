import Link from "next/link";
import type { ReactNode } from "react";
import { REPO_URL } from "@/lib/site";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { LinkButton } from "./ui";

export function SiteChrome({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1180px] items-center gap-6 px-4 sm:px-8">
          <Link href="/" aria-label="CodeLens home">
            <Logo />
          </Link>
          <nav aria-label="Site" className="ml-auto hidden items-center gap-6 text-sm font-medium sm:flex">
            <Link href="/docs" className="py-2 hover:text-hi">Docs</Link>
            <Link href="/benchmark" className="py-2 hover:text-hi">Benchmark</Link>
            <a href={REPO_URL} className="py-2 hover:text-hi">GitHub</a>
          </nav>
          <div className="flex items-center gap-1.5 max-sm:ml-auto">
            <ThemeToggle />
            <LinkButton href="/app" look="secondary">Open app</LinkButton>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1180px] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-8 text-sm sm:px-8">
          <p className="mr-auto">
            Product idea inspired by{" "}
            <a href="https://github.com/ashutoshsharma1309/veriforge" className="font-medium text-hi hover:text-accent">VeriForge</a>. The code is its own.
          </p>
          <Link href="/docs" className="py-1 hover:text-hi">Docs</Link>
          <Link href="/benchmark" className="py-1 hover:text-hi">Benchmark</Link>
          <a href={REPO_URL} className="py-1 hover:text-hi">Source code</a>
        </div>
      </footer>
    </div>
  );
}
