const { Router } = require("express");
const userController = require("../controllers/user.controller");

const router = Router();

const prefix = '/encuestaconexion/api';

router.post(`${prefix}/login`, userController.AuthLoginController);
router.post(`${prefix}/reset-password`, userController.resetPasswordController);

module.exports = router;