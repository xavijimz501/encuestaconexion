import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import SurveyPage from "./pages/SurveyPage/SurveyPage";
import StudentHome from "./pages/StudentHomePage/StudentHome";
import AdminGeneralPage from "./pages/AdminGeneralPage/AdminGeneralPage";
import ProtectedRoute from "./components/ProtectedRoute";
import DGTCInternalPage from "./pages/DGTCInternalPage/DGTCInternalPage";
import AdminDashboard from "./pages/AdminDashboard";
import ConsultaDashboard from "./pages/ConsultaDashboard/ConsultaDashboard";
import "./App.css";
import SurveyEndPage from "./pages/SurveyEndPage/SurveyEndPage";
import LoginPage from "./pages/LoginPage/LoginPage";

import { useEffect } from "react";
import { saveResponses } from "./services/survey.api";
import Swal from "sweetalert2";

function App() {
  useEffect(() => {
    const retryPending = async () => {
      const stored = localStorage.getItem("pendingSurvey");
      if (!navigator.onLine) return;
      if (!stored) return;

      const payload = JSON.parse(stored);

      try {
        console.log(payload);
        const { data } = await saveResponses(
          payload.surveyId,
          payload.answers,
          payload.estadoId,
          payload.nivel,
        );

        if (data.success) {
          localStorage.removeItem("pendingSurvey");

          if (stored) {
            Swal.fire({
              icon: "success",
              title: "Respuestas enviadas",
              text: "Se sincronizaron correctamente.",
            });
          }
        }
      } catch (error) {
        console.log("Sigue sin conexión...");
      }
    };

    // cuando vuelve el internet
    window.addEventListener("online", retryPending);

    // también al abrir la app
    retryPending();

    return () => {
      window.removeEventListener("online", retryPending);
    };
  }, []);
  return (
    <>
      <BrowserRouter basename="/encuesta">
        <Routes>
          {/* <Route path="/" element={<Navigate to="/survey/home" replace />} /> */}
          <Route
            path="/:nivel/encuesta"
            element={
              <ProtectedRoute requireSurveyStarted>
                <SurveyPage />
              </ProtectedRoute>
            }
          />
          <Route path="/:nivel" element={<StudentHome />} />
          {/* <Route path="/admin/home" element={<AdminHome />} /> */}
          <Route
            path="/admin/consulta"
            element={
              <ProtectedRoute
                requireToken
                allowedRoles={["Consulta"]}
                redirectTo="/admin/login"
              >
                <ConsultaDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/general"
            element={
              <ProtectedRoute requireToken allowedRoles={["DGMCAP", "Administrador"]} redirectTo="/admin/login">
                <AdminGeneralPage />
              </ProtectedRoute>
            }
          />
          <Route path="/survey/end" element={<SurveyEndPage />} />
          <Route path="/admin/login" element={<LoginPage />} />
          <Route
            path="/admin/dgct"
            element={
              <ProtectedRoute requireToken allowedRoles={["DGCT", "Administrador"]} redirectTo="/admin/login">
                <DGTCInternalPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute requireToken allowedRoles={["Administrador"]} redirectTo="/admin/login">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* <Route path="/host" element={<HostView />} />
          <Route path="/player" element={<PlayerView />} /> */}
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
