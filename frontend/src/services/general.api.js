import axios from "axios";
import { APIurl } from "../utils/conexion.js";

export const getCatPalabras = () =>
  axios.get(`${APIurl}/cat-palabras`);

export const saveCatPalabra = (palabra) =>
  axios.post(`${APIurl}/cat-palabras`, { palabra });

export const updateVideo = (id, data) =>
  axios.put(`${APIurl}/update-video/${id}`, data);

export const deleteVideo = (id) =>
  axios.delete(`${APIurl}/delete-video/${id}`);

export const updateWord = (id, data) =>
  axios.put(`${APIurl}/update-word/${id}`, data);

export const deleteWord = (id) =>
  axios.delete(`${APIurl}/delete-word/${id}`);

export const updateGeneral = (id, data) =>
  axios.put(`${APIurl}/update-general/${id}`, data);

export const deleteGeneral = (id) =>
  axios.delete(`${APIurl}/delete-general/${id}`);

export const getGeneralData = () =>
  axios.get(`${APIurl}/general-data`);

export const getWordData = () =>
  axios.get(`${APIurl}/word-data`);

export const getVideoData = () =>
  axios.get(`${APIurl}/video-data`);

export const saveGeneral = (data) =>
  axios.post(`${APIurl}/save-general`, data);

export const saveWord = (data) =>
  axios.post(`${APIurl}/save-word`, data);

export const saveVideo = (data) =>
  axios.post(`${APIurl}/save-video`, data);

export const getCatRoles = () =>
  axios.get(`${APIurl}/getroles`);

export const getCatInitiatives = () =>
  axios.get(`${APIurl}/getiniciativas`);

export const getCatStates = () =>
  axios.get(`${APIurl}/getestados`);

export const getCatMS = () =>
  axios.get(`${APIurl}/getms`);

export const getCatTECNM = () =>
  axios.get(`${APIurl}/gettecnm`);

export const getCatSchools = () =>
  axios.get(`${APIurl}/getschools`);

export const createSchool = (data) =>
  axios.post(`${APIurl}/schools`, data);

export const deleteSchool = (id) =>
  axios.delete(`${APIurl}/schools/${id}`);

export const getStatsBySchools = (idestado) =>
  axios.get(`${APIurl}/survey/stats/${idestado}`);

export const getStatsBySchoolsAndGender = (idestado) =>
  axios.get(`${APIurl}/survey/stats/gender/${idestado}`);

//se agrega para los reportes de exccel 
export const getReporteEncuesta = (estadoId, nivel) =>
  axios.get(`${APIurl}/reporte-encuesta/${estadoId}/${nivel}`);
