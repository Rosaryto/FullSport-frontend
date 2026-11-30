import { useEffect } from 'react';
import { useLocation } from 'react-router';

const Inicio = () => {
  const { hash, key } = useLocation();

  useEffect(() => {
    if (hash === '#destacados') document.getElementById('destacados')?.scrollIntoView();
  }, [hash, key]);

  return (
    <main id="destacados" className="min-h-screen scroll-mt-16 p-8">
      <h1 className="font-titulo text-5xl uppercase">Inicio</h1>
      <p className="mt-2 text-gris">P02 slider · P03 grilla · P04 categorías y publicidad</p>
    </main>
  );
};

export default Inicio;
