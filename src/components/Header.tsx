import { DumbbellIcon } from "./icons";

export default function Header() {
  return (
    <header className="absolute inset-x-0 top-0 z-20 print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a
          href="/"
          className="flex items-center gap-2 rounded-md text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <DumbbellIcon className="size-6 text-indigo-400" />
          <span className="text-lg font-semibold tracking-tight">Gym Routines</span>
        </a>

        <nav aria-label="Main">
          <a
            href="https://felipepoliszuk.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md px-3 py-2 text-sm font-medium text-neutral-300 transition hover:text-white focus-visible:outline-2 focus-visible:outline-white"
          >
            Contact
          </a>
        </nav>
      </div>
    </header>
  );
}
