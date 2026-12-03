const { Router } = require("express");

const generalController = require("../controllers/general.controller");

const router = Router();

const prefix = "/encuestaconexion/api";

router.get(`${prefix}/getestados`, generalController.getCatStatesController);
router.get(`${prefix}/getms`, generalController.getCatMSController);
router.get(`${prefix}/gettecnm`, generalController.getCatTECNMController);
router.get(`${prefix}/getschools`, generalController.getCatSchoolsECController);
router.post(`${prefix}/schools`, generalController.createSchoolController);
router.delete(`${prefix}/schools/:id`, generalController.deleteSchoolController);
router.get(
  `${prefix}/survey/stats/:idestado`,
  generalController.getStatsBySchoolsController,
);
router.get(
  `${prefix}/survey/stats/gender/:idestado`,
  generalController.getStatsBySchoolsByGenderController,
);
router.get(
  `${prefix}/getiniciativas`,
  generalController.getCatInitiativesController,
);
router.get(`${prefix}/getroles`, generalController.getCatRolesController);
router.post(`${prefix}/save-general`, generalController.saveGeneralController);
router.post(`${prefix}/save-word`, generalController.saveWordController);
router.post(`${prefix}/save-video`, generalController.saveVideoController);
router.get(
  `${prefix}/general-data`,
  generalController.getGeneralDataController,
);
router.get(`${prefix}/word-data`, generalController.getWordDataController);
router.get(`${prefix}/video-data`, generalController.getVideoDataController);
router.put(
  `${prefix}/update-general/:id`,
  generalController.updateGeneralController,
);
router.delete(
  `${prefix}/delete-general/:id`,
  generalController.deleteGeneralController,
);
router.put(`${prefix}/update-word/:id`, generalController.updateWordController);
router.delete(
  `${prefix}/delete-word/:id`,
  generalController.deleteWordController,
);
router.put(
  `${prefix}/update-video/:id`,
  generalController.updateVideoController,
);
router.delete(
  `${prefix}/delete-video/:id`,
  generalController.deleteVideoController,
);
router.get(`${prefix}/registros`, generalController.getRegistrosController);
// router.post(`${prefix}/login`, generalController.loginController);
router.get(`${prefix}/cat-palabras`, generalController.getCatPalabras);
router.post(`${prefix}/cat-palabras`, generalController.saveCatPalabra);

router.get(
  `${prefix}/reporte-encuesta/:estadoId/:nivel`,
  generalController.getReporteEncuestaController,
);
module.exports = router;
