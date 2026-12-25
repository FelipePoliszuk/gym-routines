import { GitHubIcon } from "./icons";
import { useLanguage } from "../hooks/useLanguage";

const linkClass =
  "rounded-sm font-medium text-ink-soft underline-offset-4 decoration-brand decoration-2 transition hover:text-ink hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-outline";

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-line print:hidden">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          © {new Date().getFullYear()} Gym Routines. {t.footer.builtBy}{" "}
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
          {t.footer.sourceCode}
        </a>
      </div>
    </footer>
  );
}
