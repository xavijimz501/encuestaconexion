const { Router } = require("express");
const surveyController = require("../controllers/survey.controller");

const router = Router();

const prefix = '/encuestaconexion/api';

router.post(`${prefix}/survey/:nivel/activate`, surveyController.activeSurveyControlller);
router.get(`${prefix}/survey/active/:nivel`, surveyController.getActiveSurveyController);
router.get(`${prefix}/survey/active`, surveyController.getActiveSurveysController);
router.put(`${prefix}/survey/:id/close`, surveyController.closeSurveyController);
router.get(`${prefix}/survey/:nivel/questions`, surveyController.getQuestionsController);
router.post(`${prefix}/survey/:id/responses`, surveyController.saveReponseController);
router.get(`${prefix}/survey/question/:questionId/answers`, surveyController.getAnswersByQuestionIdController);
router.get(`${prefix}/survey/questions/:nivel`, surveyController.getQuestionsCatController);
router.get(
    `${prefix}/survey/responses`,
    surveyController.getResponsesController
);
router.get(
    `${prefix}/survey/responses/multiple`,
    surveyController.getResponsesMultipleController
);

// rutas ale

// tabla de informes
router.get(`${prefix}/informes`, surveyController.getInformesController);
// obtener informe por id
router.get(`${prefix}/informe/:idinforme`, surveyController.getInformeController);
// obtener informe por escuela
router.get(`${prefix}/informe/escuela/:idescuela`, surveyController.getInformeByEscuelaController);
// crear informe
router.post(`${prefix}/informe`, surveyController.createInformeController);
// actualizar informe
router.put(`${prefix}/informe/:idinforme`, surveyController.updateInformeController);
router.get(`${prefix}/escuelas`, surveyController.getEscuelasController);

module.exports = router;

