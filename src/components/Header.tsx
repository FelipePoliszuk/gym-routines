import { useState } from "react";

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <header className="fixed top-0 inset-x-0 z-30 bg-transparent backdrop-blur-sm border-b border-slate-800 ">
      <div className="max-w mx-auto p-2 md:px-18">
        <div className="h-14 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2">
            <span className="font-semibold text-slate-900 text-4xl">
              Gym Routines
            </span>
          </a>

          {/* Desktop Navigation */}
          <nav
            aria-label="Main"
            className="hidden md:flex items-center gap-6 text-slate-800"
          >
            <a href="#my-routines" className="hover:text-indigo-600">
              My routines
            </a>
            <a href="#explore" className="hover:text-indigo-600">
              Explore
            </a>
            <a href="#tips" className="hover:text-indigo-600">
              Tips
            </a>
            <a target="_blank" href="https://felipepoliszuk.vercel.app/" className="hover:text-indigo-600">
              Contact
            </a>
            {/* <a
              href="#generator"
              className="ml-2 px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Login
            </a> */}
          </nav>

          {/* Mobile Hamburger Button */}
          <button
            onClick={toggleMenu}
            className="md:hidden flex flex-col gap-1.5 p-2 hover:bg-slate-100 rounded-lg transition-colors"
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            <span
              className={`block w-6 h-0.5 bg-slate-900 transition-all duration-300 ${
                isMenuOpen ? "rotate-45 translate-y-2" : ""
              }`}
            ></span>
            <span
              className={`block w-6 h-0.5 bg-slate-900 transition-all duration-300 ${
                isMenuOpen ? "opacity-0" : ""
              }`}
            ></span>
            <span
              className={`block w-6 h-0.5 bg-slate-900 transition-all duration-300 ${
                isMenuOpen ? "-rotate-45 -translate-y-2" : ""
              }`}
            ></span>
          </button>
        </div>

        {/* Mobile Navigation Menu */}
        {isMenuOpen && (
          <nav className="md:hidden py-4 border-t border-slate-700 mt-2">
            <div className="flex flex-col gap-4">
              <a
                href="#my-routines"
                className="text-slate-800 hover:text-indigo-600 px-2 py-2 hover:bg-slate-50 rounded-lg transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                My routines
              </a>
              <a
                href="#explore"
                className="text-slate-800 hover:text-indigo-600 px-2 py-2 hover:bg-slate-50 rounded-lg transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Explore
              </a>
              <a
                href="#tips"
                className="text-slate-800 hover:text-indigo-600 px-2 py-2 hover:bg-slate-50 rounded-lg transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Tips
              </a>
              <a
                href="#contact"
                className="text-slate-700 hover:text-indigo-600 px-2 py-2 hover:bg-slate-50 rounded-lg transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Contact
              </a>
              {/* <a
                href="#generator"
                className="px-3 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 text-center transition-colors"
                onClick={() => setIsMenuOpen(false)}
              >
                Create routine
              </a> */}
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
