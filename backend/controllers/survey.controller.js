const surveyService = require("../services/survey.service");
const responseApi = require("../utils/responseApi");
const db = require("../config/db");


async function getQuestionsController(req, res) {
    const { nivel } = req.params;
    try {
        const resp = await surveyService.getQuestionsService(nivel);

        return res.status(200).json(responseApi.responseApiData(true, "resultado obtenido", resp))
    } catch (error) {
        console.error("Error en getQuestionsController", error);
        return res.status(500).json(responseApi.responseApiData(false, "error en getQuestionsController", null));
    }
}

async function saveReponseController(req, res) {
    try {
        const surveyId = req.params.id;
        const { answers, nivel, estadoId  } = req.body;

        if (!nivel) {
            return res.status(400).json({ message: "nivel requerido" });
        }

        const responseId = await surveyService.saveSurveyResponseService(surveyId, answers, nivel, estadoId);


        req.io.emit("new-response", {
            surveyId,
            responseId
        });

        

        return res.status(200).json(responseApi.responseApiData(true, "respuestas guardadas", responseId));
    } catch (error) {
        console.error("Error al guardar las respuestas en el servidor: ", error);
        return res.status(500).json(responseApi.responseApiData(
            false,
            `error al guardar en el servidor: ${error.message}`,
            null
        ));
    }

}

async function activeSurveyControlller(req, res) {
    try {
        const nivel = req.params.nivel;
        const { estadoId, escuelaId, ronda, nombre } = req.body;

        if (!estadoId || !escuelaId || !Number.isInteger(Number(ronda)) || Number(ronda) < 1) {
            return res.status(400).json(responseApi.responseApiData(false, "estadoId, escuelaId y una ronda válida son requeridos", null));
        }

        const response = await surveyService.activeSurveyService(
            nivel,
            estadoId,
            escuelaId,
            Number(ronda),
            nombre
        );

        return res.status(200).json(responseApi.responseApiData(true, "Encuesta generada correctamente", response))
    } catch (error) {
        console.error("Error al activar la encuesta de media: ", error);
        return res.status(500).json(responseApi.responseApiData(false, "error al activar en el servidor", null));
    }
}

async function getActiveSurveyController(req, res) {
    try {
        const nivel = req.params.nivel;

        const resp = await surveyService.getActiveSurveyService(nivel);
        if (resp.length == 0){
            return res.status(200).json(responseApi.responseApiData(true, "no activo", null));
        }

        return res.status(200).json(responseApi.responseApiData(true, "activo", resp));
    } catch (error) {
        console.error("Error en getActiveSurveyController", error);
        return res.status(500).json(responseApi.responseApiData(false, "error en getActiveSurveyController", null));
    }
}

async function closeSurveyController(req, res) {
    try {
        const { id } = req.params;

        await surveyService.closeSurveyService(id);

        return res.status(200).json(responseApi.responseApiData(true, "encuesta cerrada", null));
    } catch (error) {
        console.error("Error en closeSurveyController", error);
        return res.status(500).json(responseApi.responseApiData(false, "error en closeSurveyController", null));
    }
}

async function getActiveSurveysController(req, res) {
    try {
        const resp = await surveyService.getActiveSurveysService();

        return res.status(200).json(responseApi.responseApiData(true, "encuestas obtenidas correctamente", resp));
    } catch (error) {
        console.error("Error en getActiveSurveysController", error);
        return res.status(500).json(responseApi.responseApiData(false, "error en getActiveSurveysController", null));
    }
}

async function getAnswersByQuestionIdController(req, res) {
    try {
        const { questionId } = req.params;
        const { stateId, nivel } = req.query;
        const resp = await surveyService.getAnswersByQuestionIdService(questionId, stateId, nivel);
        return res.status(200).json(responseApi.responseApiData(true, "respuestas obtenidas correctamente", resp));
    } catch (error) {
        console.error("Error en getAnswersByQuestionIdController", error);
        return res.status(500).json(responseApi.responseApiData(false, "error en getAnswersByQuestionIdController", null));
    }
}

async function getQuestionsCatController(req, res) {
    try {
        const nivel = req.params.nivel;
        const resp = await surveyService.getQuestionsCatService(nivel);
        return res.status(200).json(responseApi.responseApiData(true, "preguntas obtenidas correctamente", resp));
    } catch (error) {
        console.error("Error en getQuestionsCatController", error);
        return res.status(500).json(responseApi.responseApiData(false, "error en getQuestionsCatController", null));
    }
}

async function getResponsesController(req, res) {
    try {

        const { stateId, nivel } = req.query;

        const data = await surveyService.getResponsesService(stateId, nivel);

        return res.status(200).json(
            responseApi.responseApiData(
                true,
                "Respuestas obtenidas",
                data
            )
        );

    } catch (error) {

        console.error("Error getResponsesController", error);

        return res.status(500).json(
            responseApi.responseApiData(
                false,
                "Error obteniendo respuestas",
                null
            )
        );
    }
}

async function getResponsesMultipleController(req, res) {
    try {

        const { stateId, nivel } = req.query;

        const data = await surveyService.getResponsesMultipleService(stateId, nivel);

        return res.status(200).json(
            responseApi.responseApiData(
                true,
                "Respuestas obtenidas",
                data
            )
        );

    } catch (error) {

        console.error("Error getResponsesController", error);

        return res.status(500).json(
            responseApi.responseApiData(
                false,
                "Error obteniendo respuestas",
                null
            )
        );
    }
}

// ale
async function getEscuelasController(req, res) {
    try {

        const resp = await surveyService.getEscuelasService();

        return res.status(200).json(
            responseApi.responseApiData(true, "escuelas obtenidas", resp)
        );

    } catch (error) {

        console.error("Error en getEscuelasController", error);

        return res.status(500).json(
            responseApi.responseApiData(false, "error en getEscuelasController", null)
        );
    }
}


async function getInformesController(req, res) {
    try {

        const resp = await surveyService.getInformesService();

        return res.status(200).json(
            responseApi.responseApiData(true, "informes obtenidos", resp)
        );

    } catch (error) {

        console.error("Error en getInformesController", error);

        return res.status(500).json(
            responseApi.responseApiData(false, "error en getInformesController", null)
        );
    }
}


async function getInformeController(req, res) {
    try {

        const { idinforme } = req.params;

        const resp = await surveyService.getInformeService(idinforme);

        return res.status(200).json(
            responseApi.responseApiData(true, "informe obtenido", resp)
        );

    } catch (error) {

        console.error("Error en getInformeController", error);

        return res.status(500).json(
            responseApi.responseApiData(false, "error en getInformeController", null)
        );
    }
}


async function getInformeByEscuelaController(req, res) {
    try {

        const { idescuela } = req.params;

        const resp = await surveyService.getInformeByEscuelaService(idescuela);

        return res.status(200).json(
            responseApi.responseApiData(true, "informe obtenido", resp)
        );

    } catch (error) {

        console.error("Error en getInformeByEscuelaController", error);

        return res.status(500).json(
            responseApi.responseApiData(false, "error en getInformeByEscuelaController", null)
        );
    }
}


async function createInformeController(req, res) {
    try {

        const data = req.body;

        const resp = await surveyService.createInformeService(data);

        return res.status(200).json(
            responseApi.responseApiData(true, "informe creado correctamente", resp)
        );

    } catch (error) {

        console.error("Error en createInformeController", error);

        return res.status(500).json(
            responseApi.responseApiData(false, "error en createInformeController", null)
        );
    }
}


async function updateInformeController(req, res) {
    try {

        const { idinforme } = req.params;
        const data = req.body;

        const resp = await surveyService.updateInformeService(idinforme, data);

        return res.status(200).json(
            responseApi.responseApiData(true, "informe actualizado", resp)
        );

    } catch (error) {

        console.error("Error en updateInformeController", error);

        return res.status(500).json(
            responseApi.responseApiData(false, "error en updateInformeController", null)
        );
    }
}

const {
    getEscuelasService
} = require("../services/survey.service");

async function getEscuelasController(req, res) {

    try {

        const escuelas = await getEscuelasService();

        res.json({
            success: true,
            data: escuelas
        });

    } catch (error) {

        console.error("Error en getEscuelasController", error);

        res.status(500).json({
            success: false,
            message: "Error obteniendo escuelas"
        });

    }
}


module.exports = {
    getQuestionsController,
    saveReponseController,
    activeSurveyControlller,
    getActiveSurveyController,
    closeSurveyController,
    getActiveSurveysController,
    getAnswersByQuestionIdController,
    getQuestionsCatController,
    getEscuelasController,
    getInformeController,
    getInformeByEscuelaController,
    createInformeController,
    updateInformeController,
    getInformesController,
    getResponsesController,
    getResponsesMultipleController
}
