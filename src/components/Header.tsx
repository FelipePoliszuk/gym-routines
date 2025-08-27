export default function Header() {
  return (
    <header className="fixed top-0 inset-x-0 z-30 bg-transparent backdrop-blur-sm">
      <div className="max-w-7xl mx-auto p-2">
        <div className="h-14 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2">
            <span className="font-semibold text-slate-900 text-4xl">Gym Routines</span>
          </a>
          <nav className="hidden md:flex items-center gap-6 text-slate-700">
            <a href="#mis-rutinas" className="hover:text-indigo-600">
              Mis rutinas
            </a>
            <a href="#explorar" className="hover:text-indigo-600">
              Explorar
            </a>
            <a href="#consejos" className="hover:text-indigo-600">
              Consejos
            </a>
            <a href="#contacto" className="hover:text-indigo-600">
              Contacto
            </a>
            <a
              href="#generador"
              className="ml-2 px-3 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
            >
              Crear rutina
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}
