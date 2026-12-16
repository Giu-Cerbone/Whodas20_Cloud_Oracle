-- =====================================================================
-- WHODAS 2.0 - Fix item_responses.domain to allow NULL
-- ---------------------------------------------------------------------
-- La colonna domain deve essere nullable per supportare risposte 
-- speciali come 'worksOrStudies' che non appartengono a un dominio
-- =====================================================================

ALTER TABLE item_responses
    ALTER COLUMN domain DROP NOT NULL;

-- Verifica
COMMENT ON COLUMN item_responses.domain IS 'Codice dominio (es. MOBILITY, SELF_CARE). NULL per item speciali come worksOrStudies';