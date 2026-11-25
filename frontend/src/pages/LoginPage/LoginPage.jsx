import { useState } from "react";
import { login, resetPassword } from "../../services/user.api";
import { useNavigate } from "react-router-dom";
import { decodificarToken } from "../../utils/decodificar";
import { Modal, Input, Alert } from "antd";

import "./LoginPage.css";

export default function LoginPage() {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [resetLoading, setResetLoading] = useState(false);
  const [usuario, setUsuario] = useState(null);

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await login(correo, password);

      // 🔴 ERROR DE BACK
      if (!response.data.success) {
        setError(response.data.msg || "Credenciales incorrectas");
        setLoading(false);
        return;
      }

      // 🟢 DATA CORRECTA
      const { token } = response.data.data;
      const { mustChangePassword } = response.data.data.user;

      const userDecode = decodificarToken(token || "");
      // console.log("Usuario decodificado:", userDecode);
      setUsuario(userDecode);

      localStorage.setItem("token", token);

      if (mustChangePassword == 0) {
        setShowResetPasswordModal(true);
      } else {
        navegarSegunPerfil(userDecode);
      }
    } catch (err) {
      console.error(err);

      setError(
        err.response?.data?.msg ||
          err.response?.data?.message ||
          err.message ||
          "Error al iniciar sesión",
      );
    }

    setLoading(false);
  };

  const handleResetPassword = async () => {
    if (!newPassword || !confirmPassword) {
      setError("Completa todos los campos");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    if (newPassword.length < 8) {
      setError("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    try {
      setResetLoading(true);

      await resetPassword(usuario.idusuario, newPassword);

      setShowResetPasswordModal(false);

      navegarSegunPerfil(usuario);
    } catch (err) {
      console.error(err);
      setError("No fue posible actualizar la contraseña");
    } finally {
      setResetLoading(false);
    }
  };

  const navegarSegunPerfil = (userDecode) => {
    const rutasPorPerfil = {
      Administrador: "/admin/dashboard",
      DGMCAP: "/admin/general",
      DGCT: "/admin/dgct",
      Consulta: "/admin/consulta",
    };

    const perfil = userDecode.perfilnombre;
    const rutaDestino = rutasPorPerfil[perfil];

    if (rutaDestino) {
      navigate(rutaDestino);
    } else {
      setError("No tienes acceso a ningún panel");
    }
  };

  return (
    <>
      <div className="login-container">
        <form className="login-card" onSubmit={handleSubmit}>
          <h2>Iniciar Sesión</h2>

          {error && <p className="error">{error}</p>}

          <input
            type="email"
            placeholder="Correo electrónico"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Ingresando..." : "Ingresar"}
          </button>
        </form>
      </div>

      <Modal
        title="Cambio obligatorio de contraseña"
        open={showResetPasswordModal}
        closable={false}
        maskClosable={false}
        keyboard={false}
        footer={null}
        centered
      >
        <div style={{ marginBottom: 20 }}>
          Por seguridad debes establecer una nueva contraseña antes de
          continuar.
        </div>

        <Input.Password
          placeholder="Nueva contraseña"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          style={{ marginBottom: 12 }}
        />

        <Input.Password
          placeholder="Confirmar contraseña"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          style={{ marginBottom: 16 }}
        />

        {error && (
          <Alert
            type="error"
            message={error}
            showIcon
            style={{ marginBottom: 16 }}
          />
        )}

        <button
          className="login-btn"
          onClick={handleResetPassword}
          disabled={resetLoading}
          style={{ width: "100%" }}
        >
          {resetLoading ? "Actualizando..." : "Actualizar contraseña"}
        </button>
      </Modal>
    </>
  );
}
