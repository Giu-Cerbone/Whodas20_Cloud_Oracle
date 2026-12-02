-- =====================================================================
-- WHODAS 2.0 - Aggiunta tipo utente alla registrazione
-- ---------------------------------------------------------------------
-- Aggiunge colonne per il tipo di utente (Autonomo/Intervistatore/Proxy)
-- e i sottotipi specifici per Intervistatore e Proxy
-- =====================================================================

-- 1. Aggiunge colonne alla tabella registered_users
ALTER TABLE registered_users
    ADD COLUMN IF NOT EXISTS user_type VARCHAR(30),
    ADD COLUMN IF NOT EXISTS interviewer_type VARCHAR(100),
    ADD COLUMN IF NOT EXISTS proxy_type VARCHAR(100);

-- 2. Vincolo di integrità per user_type
ALTER TABLE registered_users
    DROP CONSTRAINT IF EXISTS ck_registered_users_user_type;
ALTER TABLE registered_users
    ADD CONSTRAINT ck_registered_users_user_type
    CHECK (user_type IN ('UTENTE_AUTONOMO', 'UTENTE_INTERVISTATORE', 'UTENTE_PROXY'));

-- 3. Indici per query frequenti
CREATE INDEX IF NOT EXISTS idx_registered_users_user_type ON registered_users (user_type);

-- 4. Commenti per documentazione
COMMENT ON COLUMN registered_users.user_type IS 'Tipo di utenza: UTENTE_AUTONOMO, UTENTE_INTERVISTATORE, UTENTE_PROXY';
COMMENT ON COLUMN registered_users.interviewer_type IS 'Tipo di intervistatore (es. Medico INPS, Operatore Patronato, MMG, Psicologo, Assistente Sociale, Altro)';
COMMENT ON COLUMN registered_users.proxy_type IS 'Tipo di proxy (es. Coniuge/Partner, Figlio/Figlia, Genitore, Tutore, Amministratore di Sostegno, Caregiver convivente, Altro)';

-- 5. Verifica
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'registered_users' 
ORDER BY ordinal_position;