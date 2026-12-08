import { useEffect } from "react";
import { useLocation } from "react-router";

const VolverArriba = () => {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    // Si el link lleva a una sección (#destacados, #productos), lo maneja Inicio
    if (hash) return;
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return null;
};

export default VolverArriba;
