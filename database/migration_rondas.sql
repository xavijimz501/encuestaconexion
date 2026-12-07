-- Ejecutar una sola vez sobre una base existente.
-- Las columnas pueden omitirse si ya fueron creadas manualmente.
ALTER TABLE survey_active_ec
  ADD COLUMN ronda INT NOT NULL DEFAULT 1 AFTER escuelaId;

ALTER TABLE responses_ec
  ADD COLUMN ronda INT NOT NULL DEFAULT 1 AFTER school_id,
  ADD INDEX idx_responses_school_ronda (school_id, ronda);

-- Las respuestas históricas quedan identificadas como ronda 1.
UPDATE responses_ec SET ronda = 1 WHERE ronda IS NULL;
