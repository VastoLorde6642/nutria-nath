-- Ejecutar en Supabase SQL Editor. Datos privados por usuario autenticado.
create table if not exists public.patient_records (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 patient_name text not null, record jsonb not null, created_at timestamptz not null default now()
);
create table if not exists public.menu_library (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 title text not null, meal text not null, description text not null, source_file text, created_at timestamptz not null default now()
);
create table if not exists public.exercise_library (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id) on delete cascade,
 name text not null, instructions text, created_at timestamptz not null default now()
);
alter table public.patient_records enable row level security;
alter table public.menu_library enable row level security;
alter table public.exercise_library enable row level security;
create policy "owner patient records" on public.patient_records for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "owner menu library" on public.menu_library for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
create policy "owner exercise library" on public.exercise_library for all using (auth.uid()=user_id) with check (auth.uid()=user_id);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('patient-files','patient-files',false,52428800,array['application/pdf','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/msword'])
on conflict(id) do nothing;
create policy "private patient file access" on storage.objects for all using (bucket_id='patient-files' and auth.uid()::text=(storage.foldername(name))[1]) with check (bucket_id='patient-files' and auth.uid()::text=(storage.foldername(name))[1]);
