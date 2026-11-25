const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("../config/db");

async function getAuthLoginService(correo, password) {
  try {

    // 🔍 BUSCAR USUARIO
    const [rows] = await db.query(
      `SELECT * 
       FROM view_usuarios_app_perfiles 
       WHERE correo = ?
       AND abreviatura = 'encuestaconexion'
       LIMIT 1`,
      [correo]
    );

    const [rowsPerfil] = await db.query(
      `SELECT idresetpassword FROM usuarios where correo = ?`,
      [correo]
    );

    if (!rows.length) {
      return { success: false, message: "Usuario no encontrado" };
    }

    const user = rows[0];
    const idresetpassword = rowsPerfil[0].idresetpassword;

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    // console.log("Comparación de contraseñas:", { password, hashed: user.password, isMatch });


    if (!isMatch) {
      return { success: false, message: "Contraseña incorrecta" };
    }

    const token = jwt.sign(
      { user },
      process.env.JWT_SECRET || "secret_key",
      { expiresIn: "1h" }
    );

    return {
      success: true,
      token,
      user: {
        id: user.idusuario,
        nombre: user.nombre,
        mustChangePassword: idresetpassword
      }
    };

  } catch (error) {
    console.error("ERROR LOGIN:", error);
    return { success: false, message: "Error del servidor" };
  }
}

async function resetPasswordService(idusuario, newPassword) {
  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await db.query(
      `UPDATE usuarios 
       SET password = ?, idresetpassword = 1 
       WHERE idusuario = ?`,
      [hashedPassword, idusuario]
    );
    return { success: true, message: "Contraseña actualizada" };
  } catch (error) {
    console.error("ERROR RESET PASSWORD:", error);
    return { success: false, message: "Error del servidor" };
  }
}

module.exports = {
  getAuthLoginService,
  resetPasswordService
};
