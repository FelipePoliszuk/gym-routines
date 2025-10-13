interface HeroProps {
  imageSrc: string;
  onCtaClick: () => void;
}

export default function Hero({ imageSrc, onCtaClick }: HeroProps) {
  const handleClick: React.MouseEventHandler<HTMLAnchorElement> = (e) => {
    e.preventDefault();
    onCtaClick();
  };

  return (
    <section className="min-h-screen flex items-center px-4 pt-24 md:pt-28 pb-16 overflow-hidden relative">
      <img
        src={imageSrc}
        alt="Gym background"
        className="absolute inset-0 w-full h-full object-cover object-center opacity-70"
      />
      <div className="relative z-10 max-w-6xl md:ml-[25px] flex justify-center">
        <div className="backdrop-blur-sm rounded-2xl p-6 md:p-8 shadow-2xl">
          <h1 className="mt-2 text-3xl md:text-6xl font-extrabold leading-tight text-slate-900 max-w-2xl">
            Don't stop until you make it
          </h1>
          <p className="mt-6 text-slate-800">
            Design a simple routine to start today. Take the first step and improve each week.
          </p>
          <div className="mt-6">
            <a
              href="#generator"
              onClick={handleClick}
              className="inline-block px-6 py-3 rounded-xl bg-indigo-600 text-white font-semibold hover:bg-indigo-700 shadow"
            >
              Create your routine
            </a>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 md:h-40 bg-gradient-to-b from-transparent to-white z-10" />

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20">
        <a
          href="#generator"
          onClick={handleClick}
          aria-label="Scroll down"
          className="bg-white/70 backdrop-blur shadow-lg hover:bg-white transition animate-pulse text-slate-900 "
        >
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-slate-900">
            <path d="M6 9l6 6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="animate-bounce" />
          </svg>
        </a>
      </div>
    </section>
  );
}


