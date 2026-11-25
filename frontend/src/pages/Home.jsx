// pages/Home.jsx
import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div style={{ textAlign: "center", marginTop: "40px" }}>
      <h1>Demo Ética y Honestidad</h1>

      <button onClick={() => navigate("/host")}>
        Soy Maestro
      </button>

      <br /><br />

      <button onClick={() => navigate("/player")}>
        Soy Alumno
      </button>
    </div>
  );
}