-- Papierkorb für Funnels: „Löschen“ markiert nur (deleted_at) und schaltet offline (status = 'draft').
-- Der vorherige Status steht in deleted_status, damit „Wiederherstellen“ ihn zurückgibt.
-- Statistik, Versionen, Automationen und Kontakte bleiben so lange erhalten; endgültig weg ist ein Funnel
-- erst, wenn er im Papierkorb gelöscht oder der Papierkorb geleert wird.
alter table public.funnels add column if not exists deleted_at timestamptz;
alter table public.funnels add column if not exists deleted_status text;
