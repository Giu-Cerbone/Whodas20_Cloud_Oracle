-- =====================================================================
-- WHODAS 2.0 - Fix item_responses foreign key cascade delete
-- ---------------------------------------------------------------------
-- Aggiunge ON DELETE CASCADE alla FK per eliminare automaticamente
-- le risposte quando viene eliminato l'assessment
-- =====================================================================

ALTER TABLE item_responses
    DROP CONSTRAINT IF EXISTS fk_item_responses_assessment;

ALTER TABLE item_responses
    ADD CONSTRAINT fk_item_responses_assessment
    FOREIGN KEY (assessment_id) REFERENCES assessments(id) ON DELETE CASCADE;