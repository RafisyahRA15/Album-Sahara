-- ============================================================
-- SAHARA LENZ POSE ALBUM — SUPABASE SCHEMA & STORAGE SETUP
-- Jalankan SQL ini di Supabase Dashboard -> SQL Editor -> New Query
-- ============================================================

-- 1. Tabel metadata foto pose
create table if not exists public.pose_photos (
  id uuid primary key default gen_random_uuid(),
  category text not null check (
    category in (
      'solo-cowo',
      'solo-cewe',
      'duo-cewe',
      'pasangan',
      'keluarga-3',
      'keluarga-4',
      'keluarga-5-plus'
    )
  ),
  file_name text not null,
  storage_path text not null,
  public_url text not null,
  caption text default '',
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_pose_photos_category_created
  on public.pose_photos (category, created_at desc);

-- 2. Berikan hak akses tabel ke role authenticated & aktifkan Row Level Security
grant usage on schema public to authenticated;
grant select, insert, delete on table public.pose_photos to authenticated;

alter table public.pose_photos enable row level security;

create policy "Authenticated admin can view pose photos"
  on public.pose_photos for select
  to authenticated
  using (true);

create policy "Authenticated admin can insert pose photos"
  on public.pose_photos for insert
  to authenticated
  with check (true);

create policy "Authenticated admin can delete pose photos"
  on public.pose_photos for delete
  to authenticated
  using (true);

-- 3. Buat Storage Bucket untuk menyimpan file foto permanen
insert into storage.buckets (id, name, public)
values ('pose-albums', 'pose-albums', true)
on conflict (id) do nothing;

-- 4. Policy Storage Bucket (khusus admin yang login bisa upload & hapus)
create policy "Public read access for pose-albums"
  on storage.objects for select
  using (bucket_id = 'pose-albums');

create policy "Authenticated admin can upload to pose-albums"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'pose-albums');

create policy "Authenticated admin can delete from pose-albums"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'pose-albums');
