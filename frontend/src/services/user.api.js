import axios from "axios";
import { APIurl } from "../utils/conexion";

export const login = (correo, password) => 
    axios.post(`${APIurl}/login`,{correo, password});

export const resetPassword = (idusuario, newPassword) =>
    axios.post(`${APIurl}/reset-password`, { idusuario, newPassword });
