grant usage on schema public to authenticated, service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant select on public.lesson_progress to authenticated;

insert into public.profiles (id, full_name, email)
select id, coalesce(raw_user_meta_data->>'full_name', ''), email
from auth.users
where email is not null
on conflict (id) do nothing;
