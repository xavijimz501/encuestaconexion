const db = require("../config/db");

async function saveAnswer(questionId, optionId) {
  await db.query(
    "INSERT INTO answers_ec (question_id, option_id) VALUES (?, ?)",
    [questionId, optionId]
  );
}

async function getStats(questionId) {
  const [rows] = await db.query(`
    SELECT option_id, COUNT(*) total
    FROM answers_ec
    WHERE question_id = ?
    GROUP BY option_id
  `, [questionId]);

  return rows;
}

module.exports = {
  saveAnswer,
  getStats,
};
