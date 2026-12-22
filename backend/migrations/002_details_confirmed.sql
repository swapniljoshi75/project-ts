-- Sign-up is now two steps: confirm the details Google shared (name, date of
-- birth, gender), then pick a username. This marks the first step done.
alter table users add column details_confirmed_at timestamptz;

-- Profiles finished before this step existed count as confirmed.
update users set details_confirmed_at = profile_completed_at where profile_completed_at is not null;
