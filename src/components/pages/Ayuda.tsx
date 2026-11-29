import { Link, useSearchParams } from 'react-router';

const temas = new Map([
  ['envios', 'Envíos'],
  ['cambios-y-devoluciones', 'Cambios y devoluciones'],
  ['preguntas-frecuentes', 'Preguntas frecuentes'],
]);

const Ayuda = () => {
  const [parametros] = useSearchParams();
  const tema = temas.get(parametros.get('tema') ?? '');

  return (
    <main className="min-h-screen p-8">
      <h1 className="font-titulo text-5xl uppercase">{tema ?? 'Ayuda'}</h1>
      {tema ? (
        <Link to="/contacto" className="mt-4 inline-block underline">Contactar a FullSport</Link>
      ) : (
        <ul className="mt-4 space-y-2">
          {Array.from(temas, ([clave, titulo]) => (
            <li key={clave}><Link to={`?tema=${clave}`} className="underline">{titulo}</Link></li>
          ))}
        </ul>
      )}
    </main>
  );
};

export default Ayuda;
