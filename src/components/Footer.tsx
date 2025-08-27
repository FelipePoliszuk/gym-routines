export default function Footer() {
  return (
    <footer className="mt-16 bg-white/60 backdrop-blur border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-slate-700 text-sm">
            © {new Date().getFullYear()} Gym Routines. Todos los derechos reservados.
          </div>
          <nav className="flex items-center gap-4 text-slate-700 text-sm">
            <a href="#privacidad" className="hover:text-indigo-600">Privacidad</a>
            <a href="#terminos" className="hover:text-indigo-600">Términos</a>
            <a href="#contacto" className="hover:text-indigo-600">Contacto</a>
          </nav>
        </div>
      </div>
    </footer>
  );
}


