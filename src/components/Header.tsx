import { DumbbellIcon, MoonIcon, SunIcon } from "./icons";
import { useTheme } from "../hooks/useTheme";

const itemClass =
  "flex h-10 items-center rounded-md px-3 text-sm font-medium text-neutral-300 transition hover:text-brand focus-visible:outline-2 focus-visible:outline-white";

export default function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="absolute inset-x-0 top-0 z-20 print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a
          href="/"
          className="flex items-center gap-2 rounded-md text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <DumbbellIcon className="size-6 text-brand" />
          <span className="text-lg font-semibold tracking-tight">Gym Routines</span>
        </a>

        <div className="-mr-2.5 flex items-center">
          <nav aria-label="Main">
            <a
              href="https://felipepoliszuk.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className={itemClass}
            >
              Contact
            </a>
          </nav>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
            className={`${itemClass} cursor-pointer px-2.5`}
          >
            {theme === "dark" ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
