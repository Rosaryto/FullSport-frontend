// P02 · Cinta lima con las categorías que se mueve debajo del slider
const palabras = [
  'Pesas',
  'Bandas elásticas',
  'Ropa técnica',
  'Colchonetas',
  'Accesorios',
  'Envíos a todo el país',
];

const CintaCategorias = () => {
  return (
    <div className="overflow-hidden bg-lima py-2 md:py-3" aria-hidden="true">
      {/* La lista va dos veces seguidas para que la vuelta no se note */}
      <div className="cinta-movimiento flex w-max">
        {[...palabras, ...palabras].map((palabra, indice) => (
          <span
            key={indice}
            className="flex items-center gap-4 whitespace-nowrap px-4 font-titulo text-xl uppercase text-negro md:text-2xl"
          >
            {palabra}
            <span>✦</span>
          </span>
        ))}
      </div>
    </div>
  );
};

export default CintaCategorias;
