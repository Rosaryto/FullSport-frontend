import { FiLogOut } from "react-icons/fi";
import logo from "../../assets/logo-fullsport-animado.svg";
import { useAuth } from "../../context/AuthContext.tsx";

// P01 · Header, navegación y menú móvil · Rosario
const Menu = () => {
  const { isAuthenticated, user, logout } = useAuth();

  return (
    <header className="bg-negro p-4">
      <div className="flex items-center justify-between gap-4">
        <img src={logo} alt="FullSport" className="h-10" />

        {/* SESIÓN: solo aparece con un usuario autenticado */}
        {isAuthenticated && (
          <div className="flex items-center gap-3">
            <div className="hidden text-right leading-tight sm:block">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F4F4F1]">
                {user?.nombre} {user?.apellido}
              </p>
              <p
                className={`text-[10px] font-bold uppercase tracking-[0.2em] ${
                  user?.rol === "admin"
                    ? "text-[#D4FF3A]"
                    : "text-[#A1A1A6]"
                }`}
              >
                {user?.rol === "admin" ? "Administrador" : "Cliente"}
              </p>
            </div>

            <button
              type="button"
              onClick={() => void logout()}
              title="Cerrar sesión"
              aria-label="Cerrar sesión"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-[#303030] bg-[#171717] text-[#D4FF3A] transition duration-300 hover:border-[#D4FF3A] hover:bg-[#D4FF3A] hover:text-[#0B0B0C]"
            >
              <FiLogOut size={18} />
            </button>
          </div>
        )}
      </div>
    </header>
  );
};

export default Menu;
