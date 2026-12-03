-- Row-level security for Scheduler.
--
-- Run this after schema.sql in the Supabase SQL editor.
--
-- Exams are readable by everyone and writable only by the service role.
-- Per-user rows are visible only to their owner.
--
-- If `userid` is a text column instead of uuid, use
-- `auth.uid()::text = userid` in the per-user policies below.

begin;

alter table public.exams enable row level security;
alter table public.exams_update_date enable row level security;
alter table public.course enable row level security;
alter table public.course_codes enable row level security;
alter table public.options enable row level security;

-- Remove policies from older versions of this project.
drop policy if exists "Admin access" on public.exams;
drop policy if exists "Enable read access for all users" on public.exams;
drop policy if exists "Admin access" on public.exams_update_date;
drop policy if exists "Enable read access for all users" on public.exams_update_date;
drop policy if exists "Enable access for authenticated users" on public.course;
drop policy if exists "Enable access for authenticated users" on public.course_codes;
drop policy if exists "Enable access for authenticated users" on public.options;

-- Shared exam data: read-only for clients.
drop policy if exists "Exam data is readable by everyone" on public.exams;
create policy "Exam data is readable by everyone"
    on public.exams
    for select
    to anon, authenticated
    using (true);

drop policy if exists "Exam update time is readable by everyone" on public.exams_update_date;
create policy "Exam update time is readable by everyone"
    on public.exams_update_date
    for select
    to anon, authenticated
    using (true);

revoke insert, update, delete on table public.exams from anon, authenticated;
revoke insert, update, delete on table public.exams_update_date from anon, authenticated;
grant select on table public.exams, public.exams_update_date to anon, authenticated;

-- Per-user data: each row belongs to the signed-in user.
drop policy if exists "Users manage their own courses" on public.course;
create policy "Users manage their own courses"
    on public.course
    for all
    to authenticated
    using (auth.uid() = userid)
    with check (auth.uid() = userid);

drop policy if exists "Users manage their own course codes" on public.course_codes;
create policy "Users manage their own course codes"
    on public.course_codes
    for all
    to authenticated
    using (auth.uid() = userid)
    with check (auth.uid() = userid);

drop policy if exists "Users manage their own options" on public.options;
create policy "Users manage their own options"
    on public.options
    for all
    to authenticated
    using (auth.uid() = userid)
    with check (auth.uid() = userid);

revoke all on table public.course, public.course_codes, public.options from anon;
grant select, insert, update, delete
    on table public.course, public.course_codes, public.options
    to authenticated;

-- service_role bypasses RLS and runs the exam importer.
grant select, insert, update, delete
    on table public.exams, public.exams_update_date
    to service_role;

grant select, insert, update, delete
    on table public.course, public.course_codes, public.options
    to service_role;

commit;
