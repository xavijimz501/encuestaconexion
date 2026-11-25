import { useNavigate } from "react-router-dom";
import { decodificarToken } from "../../utils/decodificar";

import "./NavbarComponent.css";

export default function NavbarComponent() {
  const navigate = useNavigate();

  return (
    <>
      <nav className="consulta-navbar">
        <div className="consulta-navbar-left">
          <h2>Encuesta Conexión Ciudadana</h2>
        </div>

        <div className="consulta-navbar-right">
          <span>{decodificarToken()?.nombre}</span>

          <button
            onClick={() => {
              localStorage.removeItem("token");
              navigate("/admin/login");
            }}
          >
            Cerrar sesión
          </button>
        </div>
      </nav>
    </>
  );
}
