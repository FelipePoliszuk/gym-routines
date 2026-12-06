export default function Header() {
  return (
    <header className="fixed top-0 inset-x-0 z-30 bg-transparent backdrop-blur-sm border-b border-slate-800">
      <div className="mx-auto p-2 md:px-18">
        <div className="h-14 flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-2">
            <span className="font-semibold text-slate-900 text-3xl md:text-4xl">
              Gym Routines
            </span>
          </a>

          <nav aria-label="Main" className="flex items-center gap-6 text-slate-800">
            <a
              href="https://felipepoliszuk.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-indigo-600"
            >
              Contact
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}
