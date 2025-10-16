export default function Footer() {
  return (
    <footer className="mt-16 bg-white/60 backdrop-blur border-t border-slate-300 ">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-slate-700 text-sm">
            © {new Date().getFullYear()} Gym Routines. All rights reserved.
          </div>
          <nav className="flex items-center gap-4 text-slate-700 text-sm">
            <a href="#privacy" className="hover:text-indigo-600">Privacy</a>
            <a href="#terms" className="hover:text-indigo-600">Terms</a>
            <a target="_blank" href="https://felipepoliszuk.vercel.app/" className="hover:text-indigo-600">Contact</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}


