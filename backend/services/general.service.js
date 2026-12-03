const db = require("../config/db");

const getCatPalabrasService = async () => {
  const [rows] = await db.query(
    "SELECT id, palabra FROM cat_palabras_ec ORDER BY palabra ASC"
  );
  return rows;
};

const saveCatPalabraService = async (palabra) => {
  const [result] = await db.query(
    "INSERT IGNORE INTO cat_palabras_ec (palabra) VALUES (?)",
    [palabra]
  );
  return result.insertId;
};

async function updateVideoDataService(id, data) {
  const { entidad, rol, r1, r2, r3, r4 } = data;

  await db.query(`
    UPDATE video_answers_ec
    SET estado_id=?, rol_id=?, respuesta1=?, respuesta2=?, respuesta3=?, respuesta4=?
    WHERE id=?
  `, [entidad, rol, r1, r2, r3, r4, id]);
}

async function deleteVideoDataService(id) {
  await db.query(`DELETE FROM video_answers_ec WHERE id=?`, [id]);
}
async function updateWordDataService(id, data) {
  const { entidad, rol, palabra } = data;

  await db.query(`
    UPDATE wordcloud_ec
    SET estado_id=?, rol_id=?, palabra=?
    WHERE id=?
  `, [entidad, rol, palabra, id]);
}

async function deleteWordDataService(id) {
  await db.query(`
    DELETE FROM wordcloud_ec WHERE id=?
  `, [id]);
}

async function updateGeneralDataService(id, data) {
  const { entidad, iniciativa, rol, asistentes } = data;

  await db.query(`
    UPDATE general_data_ec
    SET estado_id=?, iniciativa_id=?, rol_id=?, asistentes=?
    WHERE id=?
  `, [entidad, iniciativa, rol, asistentes, id]);
}

async function deleteGeneralDataService(id) {
  await db.query(`
    DELETE FROM general_data_ec WHERE id=?
  `, [id]);
}

async function getGeneralDataService() {
    const [rows] = await db.query(`
        SELECT * FROM general_data_ec ORDER BY id DESC
    `);
    return rows;
}

async function getWordDataService() {
    const [rows] = await db.query(`
        SELECT * FROM wordcloud_ec ORDER BY id DESC
    `);
    return rows;
}

async function getVideoDataService() {
    const [rows] = await db.query(`
        SELECT * FROM video_answers_ec ORDER BY id DESC
    `);
    return rows;
}

async function saveGeneralService(data) {
    const { entidad, iniciativa, rol, asistentes } = data;

    await db.query(`
        INSERT INTO general_data_ec (estado_id, iniciativa_id, rol_id, asistentes)
        VALUES (?, ?, ?, ?)
    `, [entidad, iniciativa, rol, asistentes]);
}

async function saveWordService(data) {
    const { entidad, rol, palabra } = data;

    await db.query(`
        INSERT INTO wordcloud_ec (estado_id, rol_id, palabra)
        VALUES (?, ?, ?)
    `, [entidad, rol, palabra]);
}

async function saveVideoService(data) {
    const { entidad, rol, r1, r2, r3, r4 } = data;

    await db.query(`
        INSERT INTO video_answers_ec 
        (estado_id, rol_id, respuesta1, respuesta2, respuesta3, respuesta4)
        VALUES (?, ?, ?, ?, ?, ?)
    `, [entidad, rol, r1, r2, r3, r4]);
}


async function catRolesService() {
    const [rows] = await db.query(`
        SELECT id, nombre FROM cat_roles_ec
    `);

    return rows;
}

async function catInitiativesService() {
    const [rows] = await db.query(`
        SELECT * FROM cat_initiatives_ec
    `);

    return rows;
}

async function catStatesService() {
    const [rows] = await db.query(`
            SELECT * FROM cat_claves_entidades
        `);

    return rows;
}

async function catMSService() {
    const [rows] = await db.query(`
            SELECT * FROM cat_carreras_ms WHERE activo = 1
        `);
    return rows;
}

async function catTECNMService() {
    const [rows] = await db.query(`
            SELECT * FROM cat_carreras_tecnm WHERE activo = 1
        `);
    return rows;
}

async function getStatsBySchoolsService(idestado) {

    const [rows] = await db.query(`
        SELECT 
            s.nivel,
            COALESCE(MAX(s.numero_encuestas), 0) as goal,
            COALESCE(COUNT(r.id), 0) as current
        FROM cat_schools_ec s
        LEFT JOIN responses_ec r 
            ON r.school_id = s.id
        WHERE s.id_entidad = ?
        GROUP BY s.nivel
    `, [idestado]);

    const result = {
        media: { goal: 300, current: 0, percentage: 0, remaining: 300 },
        superior: { goal: 300, current: 0, percentage: 0, remaining: 300 }
    };

    rows.forEach(row => {

        const percentage =
            row.goal > 0
                ? Number(((row.current / row.goal) * 100).toFixed(1))
                : 0;
        const remaining = Math.max(row.goal - row.current, 0);

        if (row.nivel === "media") {
            result.media = {
                goal: row.goal,
                current: row.current,
                percentage,
                remaining
            };
        }

        if (row.nivel === "superior") {
            result.superior = {
                goal: row.goal,
                current: row.current,
                percentage,
                remaining
            };
        }
    });

    return result;
}

async function getStatsBySchoolsByGenderService(idestado) {
  // Estructura base con valores por defecto
  const result = {
    media: { goal: 300, total: 0, remaining: 300, percentage: 0, genders: {} },
    superior: { goal: 300, total: 0, remaining: 300, percentage: 0, genders: {} }
  };
  console.log("idestado: ", idestado);

  const [rows] = await db.query(`
    SELECT 
      base.nivel,
      base.sexo,
      COALESCE(base.current, 0) AS current,
      COALESCE(totals.total, 0) AS total,
      COALESCE(base.goal, 300) AS goal
    FROM (
      SELECT 
        s.nivel,
        o.texto AS sexo,
        COUNT(DISTINCT r.id) AS current,
        MAX(s.numero_encuestas) AS goal
      FROM cat_schools_ec s
      LEFT JOIN responses_ec r 
        ON r.school_id = s.id
      LEFT JOIN answers_ec a
        ON a.response_id = r.id AND a.question_id = 1
      LEFT JOIN options_ec o
        ON o.id = a.option_id
      WHERE s.id_entidad = ?
      GROUP BY s.nivel, o.texto
    ) base
    LEFT JOIN (
      SELECT 
        s.nivel,
        COUNT(DISTINCT r.id) AS total
      FROM cat_schools_ec s
      LEFT JOIN responses_ec r 
        ON r.school_id = s.id
      WHERE s.id_entidad = ?
      GROUP BY s.nivel
    ) totals
    ON base.nivel = totals.nivel;
  `, [idestado, idestado]);

  console.log("rows", rows)

  // Llenar resultados
  rows.forEach(row => {
    const level = row.nivel; // "media" o "superior"
    if (!result[level]) return;

    result[level].goal = row.goal ?? 300;
    result[level].total = row.total ?? 0;
    result[level].genders[row.sexo ?? "Desconocido"] = row.current ?? 0;
  });

  // Calcular métricas finales
  Object.keys(result).forEach(level => {
    const goal = result[level].goal;
    const total = result[level].total;

    const remaining = Math.max(goal - total, 0);
    const percentage = goal > 0 ? Number(((total / goal) * 100).toFixed(1)) : 0;

    result[level].remaining = remaining;
    result[level].percentage = percentage;
  });

  return result;
}

async function getReporteEncuestaService(estadoId, nivel) {
    const [rows] = await db.query(
        "CALL sp_reporte_encuesta(?, ?)",
        [estadoId, nivel]
    );

    return Array.isArray(rows?.[0]) ? rows[0] : rows;
}

async function catSchoolsECService() {
    const [rows] = await db.query(`
        SELECT
            id,
            id_entidad,
            clave_plantel,
            id_zona,
            entidad,
            municipio,
            nombre_instituto,
            nivel,
            total_matricula,
            numero_encuestas,
            hombres,
            mujeres,
            createdAt
        FROM cat_schools_ec
        ORDER BY id DESC
    `);
    return rows;
}

async function createSchoolService(data) {
    const {
        id_entidad,
        clave_plantel = null,
        id_zona = null,
        entidad = null,
        municipio = null,
        nombre_instituto,
        nivel,
        total_matricula = null,
        numero_encuestas = null,
        hombres = null,
        mujeres = null,
    } = data;

    let entidadNombre = entidad;
    if (!entidadNombre && id_entidad) {
        const [entidadRows] = await db.query(
            "SELECT entidad_federativa FROM cat_claves_entidades WHERE id_entidad = ? LIMIT 1",
            [id_entidad]
        );
        entidadNombre = entidadRows[0]?.entidad_federativa || null;
    }

    const [result] = await db.query(
        `INSERT INTO cat_schools_ec (
            id_entidad,
            clave_plantel,
            id_zona,
            entidad,
            municipio,
            nombre_instituto,
            nivel,
            total_matricula,
            numero_encuestas,
            hombres,
            mujeres
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
            id_entidad,
            clave_plantel,
            id_zona,
            entidadNombre,
            municipio,
            nombre_instituto,
            nivel,
            total_matricula,
            numero_encuestas,
            hombres,
            mujeres,
        ]
    );

    return { id: result.insertId, entidad: entidadNombre };
}

async function deleteSchoolService(id) {
    await db.query("DELETE FROM cat_schools_ec WHERE id = ?", [id]);
}

module.exports = {
    catStatesService,
    catMSService,
    catTECNMService,
    catSchoolsECService,
    createSchoolService,
    deleteSchoolService,
    getStatsBySchoolsService,
    getStatsBySchoolsByGenderService,
    catInitiativesService,
    catRolesService,
    saveGeneralService,
    saveWordService,
    saveVideoService,
    getGeneralDataService,
    getWordDataService,
    getVideoDataService,
    updateGeneralDataService,
  deleteGeneralDataService,
    updateWordDataService,
  deleteWordDataService,
  updateVideoDataService,
  deleteVideoDataService,
    getCatPalabrasService,
  saveCatPalabraService,
  getReporteEncuestaService
}