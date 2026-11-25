const db = require("../config/db");

async function saveGeneralService(data) {
  const sql = `
    INSERT INTO panel_general_ec (
      entidad,
      iniciativa,
      rol,
      asistentes
    ) VALUES (?, ?, ?, ?)
  `;

  const values = [
    data.entidad,
    data.iniciativa,
    data.rol,
    data.asistentes
  ];

  const [result] = await db.execute(sql, values);

  return result;
}

async function getEntidadesService() {
  const sql = `
    SELECT id_entidad, entidad_federativa 
    FROM cat_claves_entidades
    ORDER BY entidad_federativa ASC
  `;

  const [rows] = await db.execute(sql);

  return rows;
}
module.exports = {
  saveGeneralService
};