import { jwtDecode } from "jwt-decode";

export function decodificarToken(token) {
  const tokenFinal = token || localStorage.getItem("token");

  if (!tokenFinal) return null;

  const decoded = jwtDecode(tokenFinal);

  return decoded.user;
}