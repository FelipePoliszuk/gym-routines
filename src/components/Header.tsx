import { BookmarkIcon, DumbbellIcon, MoonIcon, SunIcon } from "./icons";
import { useLanguage } from "../hooks/useLanguage";
import { useTheme } from "../hooks/useTheme";

const itemClass =
  "flex h-10 items-center rounded-md px-2.5 text-sm font-medium text-neutral-300 max-[22rem]:px-1.5 transition hover:text-brand focus-visible:outline-2 focus-visible:outline-white";

interface HeaderProps {
  /** Shows the link to the saved routines. */
  hasSavedRoutines: boolean;
}

export default function Header({ hasSavedRoutines }: HeaderProps) {
  const { language, setLanguage, t } = useLanguage();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="absolute inset-x-0 top-0 z-20 print:hidden">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <a
          href="/"
          className="flex shrink-0 items-center gap-2 rounded-md text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          <DumbbellIcon className="size-6 text-brand" />
          <span className="text-lg font-semibold tracking-tight">Gym Routines</span>
        </a>

        <div className="-mr-2.5 flex items-center">
          <nav aria-label={t.header.navigation} className="flex">
            {/* Only an icon on phones. On the narrowest ones it takes the place of
                the contact link, which is also in the footer. */}
            {hasSavedRoutines && (
              <a href="#saved" className={itemClass}>
                <BookmarkIcon className="size-5 sm:hidden" />
                <span className="max-sm:sr-only">{t.header.saved}</span>
              </a>
            )}
            <a
              href="https://felipepoliszuk.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className={`${itemClass} ${hasSavedRoutines ? "max-[25rem]:hidden" : ""}`}
            >
              {t.header.contact}
            </a>
          </nav>
          {/* Named in the other language, for whoever needs to switch to it. */}
          {language === "en" ? (
            <button
              type="button"
              lang="es"
              onClick={() => setLanguage("es")}
              aria-label="ES, cambiar a español"
              className={`${itemClass} cursor-pointer`}
            >
              ES
            </button>
          ) : (
            <button
              type="button"
              lang="en"
              onClick={() => setLanguage("en")}
              aria-label="EN, switch to English"
              className={`${itemClass} cursor-pointer`}
            >
              EN
            </button>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? t.header.lightTheme : t.header.darkTheme}
            className={`${itemClass} cursor-pointer`}
          >
            {theme === "dark" ? <SunIcon className="size-5" /> : <MoonIcon className="size-5" />}
          </button>
        </div>
      </div>
    </header>
  );
}
