import { useEffect } from 'react';
import { useLocation } from 'react-router';
import GrillaProductos from '../products/GrillaProductos';

const Inicio = () => {
  const { hash, key } = useLocation();

  useEffect(() => {
    if (hash === '#destacados') document.getElementById('destacados')?.scrollIntoView();
  }, [hash, key]);

  return (
    <main id="destacados" className="mx-auto min-h-screen max-w-7xl scroll-mt-16 px-4 py-8 sm:px-8">
      <h1 className="sr-only">Inicio</h1>
      <GrillaProductos />
    </main>
  );
};

export default Inicio;
