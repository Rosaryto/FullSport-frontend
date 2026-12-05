import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { FiMinus, FiPlus } from 'react-icons/fi';
import { listarCategorias } from '../../../helpers/queries';
import type { Categoria } from '../../../interfaces/Categoria';
import { ENVIO_GRATIS_DESDE } from '../../../datosProductosCarrito/ProductoCarrito';

// P04 · Lista de categorías del inicio y publicidad de envío gratis

// Se usan si el backend todavía no tiene categorías cargadas
const categoriasPrueba: Categoria[] = [
  {
    _id: '1',
    nombre: 'Pesas y mancuernas',
    descripcion: 'Mancuernas, discos, barras y pesas rusas.',
  },
  {
    _id: '2',
    nombre: 'Elásticos y bandas',
    descripcion: 'Bandas de distintas resistencias para entrenar en casa.',
  },
  { _id: '3', nombre: 'Entrenamiento', descripcion: 'Colchonetas, sogas y todo para tu rutina.' },
  { _id: '4', nombre: 'Ropa deportiva', descripcion: 'Remeras, calzas y shorts de secado rápido.' },
  { _id: '5', nombre: 'Accesorios', descripcion: 'Botellas, guantes y bolsos.' },
];

const CategoriasInicio = () => {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [abierta, setAbierta] = useState(0);

  const cargarCategorias = async () => {
    let lista: Categoria[] = [];
    try {
      const respuesta = await listarCategorias();
      if (respuesta && respuesta.status === 200) {
        lista = await respuesta.json();
      }
    } catch (error) {
      console.error(error);
    }
    setCategorias(lista.length > 0 ? lista : categoriasPrueba);
  };

  useEffect(() => {
    cargarCategorias();
  }, []);

  // Si tocás la que ya está abierta, se cierra
  const cambiarAbierta = (indice: number) => {
    setAbierta(abierta === indice ? -1 : indice);
  };

  return (
    <section className="bg-hueso text-negro">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 pb-16 md:px-6 lg:grid-cols-[1fr_380px] lg:px-16">
        {/* Categorías */}
        <div>
          <p className="text-xs font-extrabold uppercase tracking-widest text-gris">Explorá</p>
          <h2 className="font-titulo text-5xl uppercase md:text-6xl">Categorías</h2>

          <ul className="mt-6 border-t border-negro/15">
            {categorias.map((categoria, indice) => (
              <li key={categoria._id} className="border-b border-negro/15">
                <button
                  type="button"
                  onClick={() => cambiarAbierta(indice)}
                  className="flex w-full items-center gap-4 py-5 text-left md:gap-8"
                >
                  <span className="font-titulo text-lg text-gris">
                    {String(indice + 1).padStart(2, '0')}
                  </span>
                  <span className="flex-1 font-titulo text-2xl uppercase md:text-4xl">
                    {categoria.nombre}
                  </span>
                  <span
                    className={`flex size-8 items-center justify-center rounded-full ${
                      abierta === indice ? 'bg-negro text-lima' : 'text-negro'
                    }`}
                  >
                    {abierta === indice ? <FiMinus /> : <FiPlus />}
                  </span>
                </button>

                {abierta === indice && (
                  <div className="flex flex-col gap-3 pb-5 pl-10 md:flex-row md:items-center md:justify-between md:pl-16">
                    <p className="text-sm text-negro/70">
                      {categoria.descripcion || 'Mirá todos los productos de esta categoría.'}
                    </p>
                    <Link
                      to={`/busqueda?categoria=${categoria._id}`}
                      className="w-fit whitespace-nowrap rounded-full border border-negro px-4 py-1.5 text-sm font-semibold hover:bg-negro hover:text-white"
                    >
                      Ver productos
                    </Link>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Publicidad de envío gratis (en celular no se muestra) */}
        <div className="relative hidden min-h-72 flex-col md:flex justify-end overflow-hidden rounded-[2rem] bg-lima p-7 lg:min-h-[28rem]">
          <span
            className="absolute -right-10 -top-10 size-36 rounded-full border-[1.75rem] border-negro md:-right-12 md:-top-12 md:size-72 md:border-[2.5rem]"
            aria-hidden="true"
          ></span>
          <p className="absolute left-7 top-7 text-xs font-extrabold uppercase tracking-widest">
            Publicidad
          </p>
          <h3 className="relative font-titulo text-5xl uppercase leading-none">
            Envío
            <br />
            gratis
          </h3>
          <p className="relative mt-2 text-sm font-semibold">
            En compras desde $ {ENVIO_GRATIS_DESDE.toLocaleString('es-AR')}
          </p>
          <Link
            to="/ayuda"
            className="relative mt-4 w-fit rounded-full bg-negro px-5 py-2.5 text-sm font-semibold text-white"
          >
            Ver condiciones
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CategoriasInicio;