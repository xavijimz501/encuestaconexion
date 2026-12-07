const db = require("../config/db");
const crypto = require("crypto");

async function getQuestionsService(nivel) {

    const [rows] = await db.query(`
        SELECT 
            q.id   AS question_id,
            q.texto AS question_text,
            q.tipo AS question_type,
            q.orden,
            q.parent_question_id,
            q.parent_option_id,
            q.parent_operator,
            q.parent_value,

            o.id   AS option_id,
            o.texto AS option_text,
            o.is_exclusive
        FROM questions_ec q
        LEFT JOIN options_ec o ON q.id = o.question_id
        WHERE (q.nivel = 'ambos' OR q.nivel = ?)
        ORDER BY CAST(q.orden AS DECIMAL(10,2)), o.id
    `, [nivel]);

    const questionsMap = {};

    rows.forEach(r => {

        if (!questionsMap[r.question_id]) {
            questionsMap[r.question_id] = {
                id: r.question_id,
                text: r.question_text,
                type: r.question_type,
                order: r.orden,

                parentQuestionId: r.parent_question_id,
                parentOptionId: r.parent_option_id,
                parentOperator: r.parent_operator,
                parentValue: r.parent_value,

                options: []
            };
        }

        if (r.option_id) {
            questionsMap[r.question_id].options.push({
                id: r.option_id,
                text: r.option_text,
                is_exclusive: r.is_exclusive
            });
        }
    });

    for (const question of Object.values(questionsMap)) {

        if (question.type === "select" && question.options.length === 0) {

            const [catalogRows] = await db.query(`
            SELECT id_carrera, nombre_carrera, tipo
            FROM cat_carreras_tecnm
            ORDER BY nombre_carrera
            `);

            question.options = catalogRows.map(row => ({
                id: row.id_carrera,
                text: `${row.tipo} - ${row.nombre_carrera}`,
            }));
        }
    }

    const result = Object.values(questionsMap);

    result.sort((a, b) => parseFloat(a.order) - parseFloat(b.order));

    return result;
}

async function saveSurveyResponseService(surveyId, answers, nivel, estadoId) {
    const conn = await db.getConnection();

    try {
        await conn.beginTransaction();

        const [active] = await conn.query(
            `SELECT s.escuelaId, s.ronda, s.estadoId, s.nivel
             FROM survey_active_ec s
             WHERE s.id = ? AND s.isActive = 1
               AND s.estadoId = ? AND s.nivel = ?`,
            [surveyId, estadoId, nivel]
        );

        if (!active.length) {
            throw new Error("Encuesta activa inválida o cerrada");
        }

        const school_id = active[0].escuelaId;
        const ronda = active[0].ronda;

        const [responseResult] = await conn.query(
            `INSERT INTO responses_ec 
             (survey_id, state_id, nivel, school_id, ronda, session_id, created_at)
             VALUES (?, ?, ?, ?, ?, ?, NOW())`,
            [
                surveyId,
                estadoId,
                nivel,
                school_id,
                ronda,
                null
            ]
        );

        const responseId = responseResult.insertId;

        const values = [];

        answers.forEach(a => {

            // MULTIPLE
            if (a.responses && Array.isArray(a.responses)) {

                a.responses.forEach(r => {

                    values.push([
                        responseId,
                        a.questionId,
                        r.optionId,
                        r.text || null,
                        null
                    ]);

                });

            }

            // SINGLE
            else if (a.optionId) {
                values.push([
                    responseId,
                    a.questionId,
                    a.optionId,
                    null,
                    null
                ]);
            }

            // TEXT
            else if (a.text) {
                values.push([
                    responseId,
                    a.questionId,
                    null,
                    a.text,
                    null
                ]);
            }

            // NUMBER
            else if (a.number) {
                values.push([
                    responseId,
                    a.questionId,
                    null,
                    null,
                    a.number
                ]);
            }

        });

        await conn.query(
            `INSERT INTO answers_ec
            (response_id, question_id, option_id, valor_texto, valor_numero)
            VALUES ?`,
            [values]
        );

        await conn.commit();

        return responseId;

    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
}

async function activeSurveyService(nivel, estadoId, escuelaId, ronda, nombre = null) {
    await db.query(
        "UPDATE survey_active_ec SET isActive = false WHERE nivel = ? AND estadoId = ? AND escuelaId = ?",
        [nivel, estadoId, escuelaId]
    );

    const token = crypto.randomUUID();

    const result = await db.query(
        `INSERT INTO survey_active_ec 
        (nombre, token, nivel, estadoId, escuelaId, ronda, isActive, createdAt)
        VALUES (?, ?, ?, ?, ?, ?, true, NOW())`,
        [
            nombre || `Encuesta ${nivel}`,
            token,
            nivel,
            estadoId,
            escuelaId,
            ronda
        ]
    );
    return {
        id: result.insertId,
        token
    };
}

async function getActiveSurveyService(nivel) {
    const [rows] = await db.query(
        `SELECT * FROM survey_active_ec 
            WHERE nivel = ?
             AND isActive = true 
             LIMIT 1`,
        [nivel]
    );

    return rows;
}

async function closeSurveyService(id) {
    const [rows] = await db.query(
        `UPDATE survey_active_ec SET isActive = false WHERE id = ?`,
        [id]
    );

    return rows;
}

async function getActiveSurveysService() {
    const [rows] = await db.query(
        `SELECT 
            s.id,
            s.nivel,
            s.estadoId,
            e.entidad_federativa AS estado,
            s.isActive
            FROM survey_active_ec s
            JOIN cat_claves_entidades e ON e.id_entidad = s.estadoId
            WHERE s.isActive = 1`,
    );

    return rows;
}

async function getAnswersByQuestionIdService(questionId, stateId, nivel) {
    const [rows] = await db.query(
        `SELECT 
            r.nivel,
            r.state_id,
            q.id AS question_id,
            q.texto AS pregunta,

            CASE
                WHEN a.question_id = 4 THEN cs.nombre_carrera
                WHEN a.valor_texto IS NOT NULL THEN a.valor_texto
                WHEN a.valor_numero IS NOT NULL THEN a.valor_numero
                ELSE o.texto
            END AS label,

            COUNT(*) AS total

        FROM mindbuengob.answers_ec a

        JOIN mindbuengob.responses_ec r
            ON a.response_id = r.id

        JOIN mindbuengob.questions_ec q 
            ON a.question_id = q.id

        LEFT JOIN mindbuengob.options_ec o 
            ON a.option_id = o.id

        LEFT JOIN mindbuengob.cat_carreras_tecnm cs
            ON a.option_id = cs.id_carrera

        WHERE 
            a.question_id = ?
            AND r.state_id = ?
            AND r.nivel = ?

        GROUP BY 
            r.nivel,
            r.state_id,
            q.id,
            q.texto,
            label

        ORDER BY total DESC;`,
        [questionId, stateId, nivel]
    );
    return rows;
}

async function getQuestionsCatService(nivel) {
    const [rows] = await db.query(`
        SELECT 
            q.id,
            q.texto
        FROM mindbuengob.questions_ec q
        WHERE 
            (q.nivel = ? OR q.nivel = 'ambos')
            AND q.tipo <> 'info'
        ORDER BY q.id
    `, [nivel]);

    return rows;
}

async function getResponsesService(stateId, nivel) {

    const [rows] = await db.query(
        "CALL get_responses(?, ?)",
        [nivel, stateId]
    );

    return rows[0];
}

async function getResponsesMultipleService(stateId, nivel) {
    const [rows] = await db.query(
        "CALL get_responses_multiple(?, ?)",
        [nivel, stateId]
    );

    return rows[0];
}

// funciones Ale
// obtener catálogo de escuelas
async function getEscuelasService() {

    const [rows] = await db.query(`
        SELECT
            id,
            id_entidad,
            entidad,
            nombre_instituto,
            nivel
        FROM mindbuengob.cat_schools_ec
        ORDER BY entidad, nombre_instituto
    `);

    return rows;
}


// obtener informe por id
async function getInformeService(idinforme) {

    const [rows] = await db.query(`
        SELECT *
        FROM informe_rally_ec
        WHERE idinforme = ?
    `, [idinforme]);

    return rows[0];
}


// obtener informe por escuela
async function getInformeByEscuelaService(idescuela) {

    const [rows] = await db.query(`
        SELECT *
        FROM informe_rally_ec
        WHERE idescuela = ?
        LIMIT 1
    `, [idescuela]);

    return rows[0];
}


// crear informe
async function createInformeService(data) {

    const [exist] = await db.query(
        "SELECT idinforme FROM informe_rally_ec WHERE idescuela = ?",
        [data.idescuela]
    );

    if (exist.length > 0) {
        throw new Error("La escuela ya tiene un informe registrado");
    }

    const [escuelaRows] = await db.query(`
        SELECT id, id_entidad, nivel
        FROM mindbuengob.cat_schools_ec
        WHERE id = ?
    `, [data.idescuela]);

    if (!escuelaRows.length) {
        throw new Error("Escuela no encontrada");
    }

    const idestado = escuelaRows[0].id_entidad;
    const nivel = escuelaRows[0].nivel;

    const [result] = await db.query(`
        INSERT INTO informe_rally_ec
        (
            idestado,
            idescuela,
            nivel,
            general,
            estacion_1,
            estacion_2,
            estacion_3,
            estacion_4,
            estacion_5,
            contratiempos,
            fecha,
            mejoras
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(),?)
    `,
        [
            idestado,
            data.idescuela,
            nivel,
            data.general,
            data.estacion_1,
            data.estacion_2,
            data.estacion_3,
            data.estacion_4,
            data.estacion_5,
            data.contratiempos,
            data.mejoras
        ]);

    return { idinforme: result.insertId };

}
// actualizar informe
async function updateInformeService(idinforme, data) {

    await db.query(`
        UPDATE informe_rally_ec
        SET
            general = ?,
            estacion_1 = ?,
            estacion_2 = ?,
            estacion_3 = ?,
            estacion_4 = ?,
            estacion_5 = ?,
            contratiempos = ?,
            mejoras = ?
        WHERE idinforme = ?
    `,
        [
            data.general,
            data.estacion_1,
            data.estacion_2,
            data.estacion_3,
            data.estacion_4,
            data.estacion_5,
            data.contratiempos,
            data.mejoras,
            idinforme
        ]);

    return true;
}


// obtener todos los informes
async function getInformesService() {

    const [rows] = await db.query(`
        SELECT 
        i.idinforme,
        i.idescuela,
        e.nombre_instituto,
        e.entidad,
        e.nivel,
        i.general,
        i.estacion_1,
        i.estacion_2,
        i.estacion_3,
        i.estacion_4,
        i.estacion_5,
        i.contratiempos,
        i.mejoras
        FROM informe_rally_ec i
        JOIN mindbuengob.cat_schools_ec e 
            ON e.id = i.idescuela
        ORDER BY i.fecha DESC
    `);

    return rows;
}

module.exports = {
    getQuestionsService,
    saveSurveyResponseService,
    activeSurveyService,
    getActiveSurveyService,
    closeSurveyService,
    getActiveSurveysService,
    getAnswersByQuestionIdService,
    getQuestionsCatService,
    getEscuelasService,
    getInformeService,
    getInformeByEscuelaService,
    createInformeService,
    updateInformeService,
    getInformesService,
    getResponsesService,
    getResponsesMultipleService

}
