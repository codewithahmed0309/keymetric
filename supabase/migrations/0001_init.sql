create table profiles(id uuid primary key references auth.users on delete cascade, full_name text not null, email text not null, created_at timestamptz default now());
create table admin_users(id uuid primary key default gen_random_uuid(), user_id uuid unique not null references profiles, role text not null default 'admin', created_at timestamptz default now());
create table settings(id int primary key default 1 check(id=1), exam_seconds int not null default 300 check(exam_seconds>0), min_wpm int not null default 20, min_accuracy numeric not null default 90);
insert into settings default values;
create table lessons(id int primary key, lesson_number int unique not null, title text not null, description text, difficulty text, content jsonb not null default '[]', is_published boolean default true);
create table lesson_progress(id uuid primary key default gen_random_uuid(), student_id uuid not null references profiles, lesson_id int not null check(lesson_id between 1 and 20), completed boolean default false, exercises int[] not null default '{}', best_wpm int default 0, best_accuracy numeric default 0, completed_at timestamptz, unique(student_id,lesson_id));
create table practice_sessions(id uuid primary key default gen_random_uuid(), student_id uuid not null references profiles, lesson_id int, wpm int, accuracy numeric, errors int, duration int, created_at timestamptz default now());
create table exam_attempts(id uuid primary key default gen_random_uuid(), student_id uuid not null references profiles, passage int not null, wpm int, accuracy numeric, errors int, duration int, passed boolean, started_at timestamptz not null default now(), completed_at timestamptz);
create table payment_orders(id uuid primary key default gen_random_uuid(), student_id uuid not null references profiles, exam_attempt_id uuid not null references exam_attempts, amount int not null check(amount=1900), currency text not null default 'INR', razorpay_order_id text unique not null, status text not null default 'created', created_at timestamptz default now());
create unique index one_order on payment_orders(exam_attempt_id);
create table payment_transactions(id uuid primary key default gen_random_uuid(), payment_order_id uuid not null references payment_orders, razorpay_payment_id text unique not null, payment_signature_verified boolean not null, status text not null, created_at timestamptz default now());
create table certificates(id uuid primary key default gen_random_uuid(), student_id uuid unique not null references profiles, exam_attempt_id uuid unique not null references exam_attempts, payment_order_id uuid not null references payment_orders, certificate_number text unique not null, issued_at timestamptz default now(), status text not null default 'valid' check(status in('valid','revoked')), file_path text);
create index on exam_attempts(student_id);
create index on practice_sessions(student_id);

create function is_admin() returns boolean language sql security definer set search_path=public as $$ select exists(select 1 from admin_users where user_id=auth.uid()) $$;
do $$ declare t text; begin
  foreach t in array array['profiles','admin_users','settings','lessons','lesson_progress','practice_sessions','exam_attempts','payment_orders','payment_transactions','certificates'] loop
    execute format('alter table %I enable row level security',t);
    execute format('create policy admin_read on %I for select using (is_admin())',t);
  end loop;
  foreach t in array array['lesson_progress','practice_sessions','exam_attempts','payment_orders','certificates'] loop
    execute format('create policy own_read on %I for select using (student_id=auth.uid())',t);
  end loop;
end $$;
create policy own_profile on profiles for select using(id=auth.uid());
create policy read_settings on settings for select using(true);
create policy admin_settings on settings for update using(is_admin());
create policy read_lessons on lessons for select using(is_published);
create policy admin_lessons on lessons for all using(is_admin());

create function new_user() returns trigger language plpgsql security definer set search_path=public as $$ begin
  insert into profiles(id,full_name,email) values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''),new.email); return new; end $$;
create trigger on_signup after insert on auth.users for each row execute function new_user();

-- Called only by server functions, after Razorpay has been checked. Safe to repeat.
create function fulfil_payment(p_order text, p_payment text) returns text language plpgsql security definer set search_path=public as $$
declare o payment_orders; n text; begin
  select * into o from payment_orders where razorpay_order_id=p_order for update;
  if not found then raise exception 'unknown order'; end if;
  if not exists(select 1 from exam_attempts where id=o.exam_attempt_id and student_id=o.student_id and passed) then raise exception 'not eligible'; end if;
  insert into payment_transactions(payment_order_id,razorpay_payment_id,payment_signature_verified,status) values(o.id,p_payment,true,'captured') on conflict(razorpay_payment_id) do nothing;
  update payment_orders set status='paid' where id=o.id;
  insert into certificates(student_id,exam_attempt_id,payment_order_id,certificate_number)
    values(o.student_id,o.exam_attempt_id,o.id,'KM-'||upper(substr(replace(gen_random_uuid()::text,'-',''),1,16))) on conflict(student_id) do nothing;
  select certificate_number into n from certificates where student_id=o.student_id; return n;
end $$;
revoke execute on function fulfil_payment(text,text) from public, anon, authenticated;
grant execute on function fulfil_payment(text,text) to service_role;

create function verify_certificate(p_number text) returns table(student_name text, certificate_number text, wpm int, accuracy numeric, exam_date timestamptz, status text, issuer text)
language sql security definer set search_path=public as $$
  select p.full_name,c.certificate_number,e.wpm,e.accuracy,e.completed_at,c.status,'KeyMetric' from certificates c join profiles p on p.id=c.student_id join exam_attempts e on e.id=c.exam_attempt_id where c.certificate_number=p_number $$;
