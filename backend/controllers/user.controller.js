const userService = require("../services/user.service");
const responseApi = require("../utils/responseApi");

async function AuthLoginController (req, res) {
  try {
    const { correo, password } = req.body;
    

    if (!correo || !password) {
      return res.status(400).json({ success: false, message: "Correo y contraseña son requeridos" });
    }

    const result = await userService.getAuthLoginService(correo, password);

    if (!result.success) {
      return res.status(401).json(result);
    }

    const resp = {
      token: result.token,
      user: result.user
    }

     return res.status(200).json(responseApi.responseApiData(true, "token obtenido", resp));
  } catch (error) {
    console.error("Error en AuthLoginController:", error);
    return res.status(500).json(responseApi.responseApiData(false, result.message, null));
  }
};

async function resetPasswordController(req, res) {
  const { idusuario, newPassword } = req.body;

  if (!idusuario || !newPassword) {
    return res.status(400).json({
      success: false,
      message: "ID de usuario y nueva contraseña requeridos"
    });
  }

  try {
    const result = await userService.resetPasswordService(idusuario, newPassword);

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.status(200).json(result);

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Error del servidor"
    });
  }
}

module.exports = {
    AuthLoginController,
    resetPasswordController
}

