
const express = require("express");
const router = express.Router();

// 👇 PRIMERO se declara
const panelController = require("../controllers/panel.controller");

// 👇 DESPUÉS puedes usarlo
console.log(panelController);

router.post("/panel/general", panelController.saveGeneralController);
router.get("/panel/entidades", panelController.getEntidadesController);

module.exports = router;