import { Link } from 'react-router';
import { FiArrowRight } from 'react-icons/fi';

// P04 · Cartel de publicidad del inicio
const BannerPublicidad = () => {
  return (
    <section className="bg-hueso">
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6 lg:px-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-negro px-6 py-10 text-white md:px-12 md:py-14">
          {/* El "%" gigante de fondo */}
          <span
            className="pointer-events-none absolute -bottom-10 right-4 font-titulo text-[9rem] leading-none text-lima/30 md:text-[12rem] lg:right-72 lg:text-[15rem] lg:text-lima"
            aria-hidden="true"
          >
            %
          </span>

          <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-widest text-lima">
                Publicidad · Solo esta semana
              </p>
              <h2 className="mt-2 font-titulo text-5xl uppercase leading-none md:text-7xl">
                Hasta 30% off
              </h2>
              <p className="mt-3 text-sm text-gris md:text-base">
                En pesas, mancuernas y pesas rusas.
              </p>
            </div>

            <Link
              to="/#productos"
              className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-7 py-3 font-extrabold uppercase text-negro transition hover:-translate-y-0.5"
            >
              Ver ofertas <FiArrowRight />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default BannerPublicidad;