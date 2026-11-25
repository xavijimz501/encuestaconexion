import axios from "axios";
import { APIurl } from "../utils/conexion.js";

export const getQuestions = (nivel) =>
  axios.get(`${APIurl}/survey/${nivel}/questions`);

export const saveResponses = (surveyId, answers, estadoId, nivel) =>
  axios.post(`${APIurl}/survey/${surveyId}/responses`, {
    answers,
    estadoId: estadoId,
    nivel: nivel
  });

export const activateSurvey = async (nivel, payload) => {
  return axios.post(`${APIurl}/survey/${nivel}/activate`, payload);
};

export const getActiveSurvey = async (nivel) => {
  return axios.get(`${APIurl}/survey/active/${nivel}`);
};

export const closeSurvey = async (id) => {
  return axios.put(`${APIurl}/survey/${id}/close`);
};

export const getActiveSurveys = () =>
  axios.get(`${APIurl}/survey/active`);

export const getQuestionStats = async ({ stateId, nivel, questionId }) => {
  return axios.get(`${APIurl}/survey/question/${questionId}/answers`, {
    params: {
      stateId,
      nivel
    }
  });
};

export const getQuiestionsByNivel = (nivel) =>
  axios.get(`${APIurl}/survey/questions/${nivel}`);

export const getFullResponses = ({ stateId, nivel }) => {
  return axios.get(`${APIurl}/survey/responses`, {
    params: {
      stateId,
      nivel
    }
  });
};

export const getFullResponsesMultiple = ({ stateId, nivel }) => {
  return axios.get(`${APIurl}/survey/responses/multiple`, {
    params: {
      stateId,
      nivel
    }
  });
};

// rutas Ale
// catálogo de escuelas
export const getEscuelas = () =>
  axios.get(`${APIurl}/escuelas`);


// obtener tabla de informes
export const getInformes = () =>
  axios.get(`${APIurl}/informes`);


// obtener informe por id
export const getInforme = (idinforme) =>
  axios.get(`${APIurl}/informe/${idinforme}`);


// crear informe
export const createInforme = (data) =>
  axios.post(`${APIurl}/informe`, data);


// actualizar informe
export const updateInforme = (idinforme, data) =>
  axios.put(`${APIurl}/informe/${idinforme}`, data);
