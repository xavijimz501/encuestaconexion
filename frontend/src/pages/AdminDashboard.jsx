import { useNavigate } from "react-router-dom";

export default function AdminDashboard() {
  const navigate = useNavigate();

  return (
    <div style={{
      minHeight: "100vh",
      background: "#f1f5f9",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "20px"
    }}>
      <div style={{
        width: "100%",
        maxWidth: "1000px",
        background: "#fff",
        borderRadius: "16px",
        padding: "40px",
        boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
        border: "1px solid #e2e8f0"
      }}>

        {/* HEADER */}
        <div style={{ marginBottom: "30px" }}>
          <h1 style={{
            margin: 0,
            color: "#1e3a8a",
            fontSize: "28px"
          }}>
            Panel Administrador
          </h1>

          <p style={{
            marginTop: "5px",
            color: "#64748b",
            fontSize: "14px"
          }}>
            Acceso a módulos: Dirección de Vinculación y Formación Cívica
          </p>
        </div>

        {/* GRID */}
        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: "25px"
        }}>

          {/* PANEL GENERAL */}
          <div style={{
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: "12px",
            padding: "25px",
            display: "flex",
            flexDirection: "column",
            gap: "15px",
            transition: "0.2s"
          }}>
            <h3 style={{ margin: 0, color: "#1e3a8a" }}>
              Panel General
            </h3>

            <p style={{ color: "#475569", fontSize: "14px" }}>
              Gestión de encuestas y datos para la elaboración de informes del rally.
            </p>

            <button
              onClick={() => navigate("/admin/general")}
              style={{
                background: "#1e3a8a",
                color: "white",
                padding: "12px",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "600"
              }}
            >
              Entrar
            </button>
          </div>

          {/* PANEL DGTC */}
          <div style={{
            background: "#f8fafc",
            border: "1px solid #e2e8f0",
            borderRadius: "12px",
            padding: "25px",
            display: "flex",
            flexDirection: "column",
            gap: "15px",
            transition: "0.2s"
          }}>
            <h3 style={{ margin: 0, color: "#1e3a8a" }}>
              Panel DVFC
            </h3>

            <p style={{ color: "#475569", fontSize: "14px" }}>
              Panel interno de captura y análisis de información DVFC.
            </p>

            <button
              onClick={() => navigate("/admin/dgct")}
              style={{
                background: "#1e3a8a",
                color: "white",
                padding: "12px",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                fontWeight: "600"
              }}
            >
              Entrar
            </button>
          </div>

        </div>

        {/* FOOTER */}
        <div style={{
          marginTop: "30px",
          textAlign: "right"
        }}>
          <button
            onClick={() => {
              localStorage.removeItem("token");
              navigate("/admin/login");
            }}
            style={{
              background: "#dc2626",
              color: "white",
              padding: "10px 18px",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: "600"
            }}
          >
            Cerrar sesión
          </button>
        </div>

      </div>
    </div>
  );
}