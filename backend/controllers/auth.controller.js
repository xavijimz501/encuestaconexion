const userService = require("../services/user.service");

async function AuthLoginController(req, res) {
  try {
    const { correo, password } = req.body;

    if (!correo || !password) {
      return res.status(400).json({
        success: false,
        message: "Correo y contraseña requeridos"
      });
    }

    const result = await userService.getAuthLoginService(correo, password);

    if (!result.success) {
      return res.status(401).json(result);
    }

    return res.status(200).json({
      success: true,
      msg: "Login exitoso",
      data: {
        token: result.token,
        user: result.user
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error del servidor"
    });
  }
}

module.exports = {
  AuthLoginController
};