-- =====================================================================
-- WHODAS 2.0 - Notifiche: priorita' e spedizione programmata
-- ---------------------------------------------------------------------
-- Migrazione idempotente per DB gia' esistenti (011_notifications.sql
-- crea gia' le nuove colonne per installazioni ex novo):
--   * colonna priorita ('BASSA','MEDIA','ALTA','URGENTE', default MEDIA)
--   * stato 'PROGRAMMATO' per le notifiche con data_spedizione futura,
--     spedite automaticamente dal notification-service alla scadenza
-- =====================================================================

ALTER TABLE notifications
    ADD COLUMN IF NOT EXISTS priorita VARCHAR(20) NOT NULL DEFAULT 'MEDIA';

ALTER TABLE notifications
    DROP CONSTRAINT IF EXISTS ck_notifications_priorita;
ALTER TABLE notifications
    ADD CONSTRAINT ck_notifications_priorita
    CHECK (priorita IN ('BASSA', 'MEDIA', 'ALTA', 'URGENTE'));

ALTER TABLE notifications
    DROP CONSTRAINT IF EXISTS ck_notifications_stato;
ALTER TABLE notifications
    ADD CONSTRAINT ck_notifications_stato
    CHECK (stato IN ('SPEDITO', 'LETTO', 'MODIFICATO', 'CANCELLATO', 'PROGRAMMATO'));

CREATE INDEX IF NOT EXISTS idx_notifications_programmate ON notifications (data_spedizione) WHERE stato = 'PROGRAMMATO';
