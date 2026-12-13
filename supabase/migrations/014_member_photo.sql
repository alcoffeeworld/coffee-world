-- 014: member profile photos.
-- A photo is a small square image made in the browser (WebP/JPEG/PNG as a data URL), never an outside link.
-- Each person can set only their own photo (the existing "os_members update" policy); team managers can set anyone's.
-- NOT VALID: rows already saved are left as they are; every new or changed photo is checked.
alter table public.os_members drop constraint if exists os_members_avatar_chk;
alter table public.os_members add constraint os_members_avatar_chk
  check (avatar_url = '' or (avatar_url ~ '^data:image/(webp|jpeg|png);base64,' and length(avatar_url) < 300000)) not valid;
notify pgrst, 'reload schema';
