-- Coffee OS · 020 · Company details printed on quotations and proforma invoices
-- One jsonb column on the workspace: name, address, phone, email, website, registration and tax numbers,
-- bank details for transfers, and default terms. Members read it (already allowed); only manage_settings updates it
-- (existing policy "os_workspaces update"). Safe to run more than once.

alter table public.os_workspaces add column if not exists profile jsonb not null default '{}'::jsonb;

notify pgrst, 'reload schema';
