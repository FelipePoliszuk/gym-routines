import { GitHubIcon } from "./icons";

const linkClass =
  "rounded-sm font-medium text-neutral-700 underline-offset-4 decoration-brand decoration-2 transition hover:text-neutral-950 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900";

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-neutral-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          © {new Date().getFullYear()} Gym Routines. Built by{" "}
          <a
            href="https://felipepoliszuk.vercel.app/"
            target="_blank"
            rel="noopener noreferrer"
            className={linkClass}
          >
            Felipe Poliszuk
          </a>
          .
        </p>
        <a
          href="https://github.com/FelipePoliszuk/gym-routines"
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-2 ${linkClass}`}
        >
          <GitHubIcon className="size-4" />
          Source code
        </a>
      </div>
    </footer>
  );
}
