-- =====================================================================
-- WHODAS 2.0 - Migrazione metadata Proxy/Intervistatore
-- ---------------------------------------------------------------------
-- Aggiunge colonne per i metadati del compilatore proxy e dell'intervistatore
-- alla tabella assessments, in allineamento con il vademecum INPS.
-- =====================================================================

-- 1. Colonne per modalità PROXY
-- Chi compila: familiare, caregiver convivente o rappresentante legale
-- Vanno indicati: nome, cognome, CF, legame, estremi decreto nomina
ALTER TABLE assessments
    ADD COLUMN IF NOT EXISTS proxy_first_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS proxy_last_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS proxy_fiscal_code VARCHAR(16),
    ADD COLUMN IF NOT EXISTS proxy_relationship VARCHAR(100),
    ADD COLUMN IF NOT EXISTS proxy_legal_decree VARCHAR(255);

-- 2. Colonne per modalità INTERVISTATORE
-- Chi somministra: medico INPS, operatore patronato, MMG, ecc.
-- Vanno indicati: nome, cognome, qualifica, familiari presenti a supporto
ALTER TABLE assessments
    ADD COLUMN IF NOT EXISTS interviewer_first_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS interviewer_last_name VARCHAR(100),
    ADD COLUMN IF NOT EXISTS interviewer_qualification VARCHAR(100),
    ADD COLUMN IF NOT EXISTS interviewer_family_members TEXT;

-- 3. Indici per performance
CREATE INDEX IF NOT EXISTS idx_assessments_proxy_fiscal_code ON assessments (proxy_fiscal_code);
CREATE INDEX IF NOT EXISTS idx_assessments_interviewer_name ON assessments (interviewer_last_name, interviewer_first_name);

-- 4. Commenti per documentazione
COMMENT ON COLUMN assessments.proxy_first_name IS 'Nome del compilatore proxy (familiare/caregiver/rappresentante legale)';
COMMENT ON COLUMN assessments.proxy_last_name IS 'Cognome del compilatore proxy';
COMMENT ON COLUMN assessments.proxy_fiscal_code IS 'Codice fiscale del compilatore proxy';
COMMENT ON COLUMN assessments.proxy_relationship IS 'Legame con il richiedente (coniuge, figlio, tutore, amministratore di sostegno, ecc.)';
COMMENT ON COLUMN assessments.proxy_legal_decree IS 'Estremi decreto di nomina se figura giuridica (tutore, amministratore di sostegno)';

COMMENT ON COLUMN assessments.interviewer_first_name IS 'Nome dell''intervistatore che ha somministrato il questionario';
COMMENT ON COLUMN assessments.interviewer_last_name IS 'Cognome dell''intervistatore';
COMMENT ON COLUMN assessments.interviewer_qualification IS 'Qualifica dell''intervistatore (medico INPS, operatore patronato, MMG, ecc.)';
COMMENT ON COLUMN assessments.interviewer_family_members IS 'Familiari presenti a supporto durante l''intervista (facoltativo)';