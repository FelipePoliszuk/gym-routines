export default function Header() {
  return (
    <header className="fixed top-0 inset-x-0 z-30 bg-transparent backdrop-blur-sm">
      <div className="max-w-7xl mx-auto p-2">
        <div className="h-14 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2">
            <span className="font-semibold text-slate-900 text-4xl">Gym Routines</span>
          </a>
          <nav aria-label="Main" className="hidden md:flex items-center gap-6 text-slate-700">
            <a href="#my-routines" className="hover:text-indigo-600">
              My routines
            </a>
            <a href="#explore" className="hover:text-indigo-600">
              Explore
            </a>
            <a href="#tips" className="hover:text-indigo-600">
              Tips
            </a>
            <a href="#contact" className="hover:text-indigo-600">
              Contact
            </a>
            <a
              href="#generator"
              className="ml-2 px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Create routine
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}
