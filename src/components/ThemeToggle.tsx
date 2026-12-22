"use client";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const flip = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("codelens.theme", next);
    } catch {
      /* storage blocked: the choice lasts for this page */
    }
  };
  return (
    <button type="button" onClick={flip} aria-label="Switch between light and dark" className="grid size-10 place-items-center rounded-lg text-mid hover:bg-raised hover:text-hi">
      <Sun className="hidden size-4.5 dark:block" aria-hidden="true" />
      <Moon className="size-4.5 dark:hidden" aria-hidden="true" />
    </button>
  );
}
