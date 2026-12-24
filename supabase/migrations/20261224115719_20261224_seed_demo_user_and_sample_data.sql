/*
# Seed demo data for FieldCore (1 user, 2 orgs, 3 projects)

1. Purpose
- Insert clearly fictional sample data so the app can be reviewed with realistic content.
- No real company names, person names, or site names are used.

2. Seeded data
- 1 auth user: demo@fieldcore.example (email confirmed, profile display name デモ職人). The password is set here with crypt() and is not hardcoded in any application code or file.
- `organizations`: 2 (サンプル建設 / テスト工業).
- `organization_members`: 2 (demo user as owner of each org).
- `projects`: 3 (テスト現場A / テスト現場B / テスト現場C).
- `project_members`: 3 (demo user as manager of each project).
- `folders`: 9 (写真 / 図面 / 書類 per project).
- `media_assets`: 9 (2 photos + 1 drawing PDF per project).
- `project_artifacts`: 3 (1 notice per project).
- `artifact_attachments`: 1 (notice on 現場A linked to its drawing).

3. Security changes
- None. No RLS, policy, or grant changes. This migration only inserts rows.

4. Important notes
- All rows use fixed UUIDs so re-running is idempotent and child rows reference parents deterministically.
- Media rows point at storage paths that may not have backing files; they are metadata samples only.
*/

-- demo user id: addf09a3-8ceb-4f97-9763-143fb019fd35

INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
VALUES (
  '00000000-0000-0000-0000-000000000000',
  'addf09a3-8ceb-4f97-9763-143fb019fd35',
  'authenticated', 'authenticated', 'demo@fieldcore.example',
  crypt('FieldCoreDemo2026!', gen_salt('bf', 10)),
  now(),
  '{"provider":"email","providers":["email"]}'::jsonb,
  '{"display_name":"デモ職人"}'::jsonb,
  now(), now()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO auth.identities (user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
VALUES (
  'addf09a3-8ceb-4f97-9763-143fb019fd35', 'email', 'email',
  jsonb_build_object('sub', 'addf09a3-8ceb-4f97-9763-143fb019fd35', 'email', 'demo@fieldcore.example', 'email_verified', true),
  now(), now(), now()
) ON CONFLICT DO NOTHING;

INSERT INTO public.profiles (id, display_name) VALUES ('addf09a3-8ceb-4f97-9763-143fb019fd35', 'デモ職人') ON CONFLICT (id) DO NOTHING;

INSERT INTO public.organizations (id, name, org_code, created_by) VALUES
  ('11111111-1111-4111-8111-111111111111', 'サンプル建設', 'ORG-SAMPLE-01', 'addf09a3-8ceb-4f97-9763-143fb019fd35'),
  ('22222222-2222-4222-8222-222222222222', 'テスト工業', 'ORG-TEST-02', 'addf09a3-8ceb-4f97-9763-143fb019fd35')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.organization_members (org_id, user_id, role) VALUES
  ('11111111-1111-4111-8111-111111111111', 'addf09a3-8ceb-4f97-9763-143fb019fd35', 'owner'),
  ('22222222-2222-4222-8222-222222222222', 'addf09a3-8ceb-4f97-9763-143fb019fd35', 'owner')
ON CONFLICT (org_id, user_id) DO NOTHING;

INSERT INTO public.projects (id, org_id, project_code, name, status, location, started_on, created_by) VALUES
  ('aaaaaaaa-0000-4000-8000-00000000000a', '11111111-1111-4111-8111-111111111111', 'PRJ-A', 'テスト現場A', 'active', '東京都サンプル区見本町 1-2-3', '2026-10-01', 'addf09a3-8ceb-4f97-9763-143fb019fd35'),
  ('aaaaaaaa-0000-4000-8000-00000000000b', '11111111-1111-4111-8111-111111111111', 'PRJ-B', 'テスト現場B', 'active', '神奈川県ダミー市試作町 4-5-6', '2026-11-15', 'addf09a3-8ceb-4f97-9763-143fb019fd35'),
  ('aaaaaaaa-0000-4000-8000-00000000000c', '22222222-2222-4222-8222-222222222222', 'PRJ-C', 'テスト現場C', 'planning', '埼玉県例県仮町 7-8-9', '2027-01-10', 'addf09a3-8ceb-4f97-9763-143fb019fd35')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.project_members (project_id, user_id, role, added_by) VALUES
  ('aaaaaaaa-0000-4000-8000-00000000000a', 'addf09a3-8ceb-4f97-9763-143fb019fd35', 'manager', 'addf09a3-8ceb-4f97-9763-143fb019fd35'),
  ('aaaaaaaa-0000-4000-8000-00000000000b', 'addf09a3-8ceb-4f97-9763-143fb019fd35', 'manager', 'addf09a3-8ceb-4f97-9763-143fb019fd35'),
  ('aaaaaaaa-0000-4000-8000-00000000000c', 'addf09a3-8ceb-4f97-9763-143fb019fd35', 'manager', 'addf09a3-8ceb-4f97-9763-143fb019fd35')
ON CONFLICT (project_id, user_id) DO NOTHING;

INSERT INTO public.folders (id, project_id, name, kind, created_by) VALUES
  ('bbbbbbbb-0000-4000-8000-0000000000a1', 'aaaaaaaa-0000-4000-8000-00000000000a', '現場写真', 'photo', 'addf09a3-8ceb-4f97-9763-143fb019fd35'),
  ('bbbbbbbb-0000-4000-8000-0000000000a2', 'aaaaaaaa-0000-4000-8000-00000000000a', '図面', 'drawing', 'addf09a3-8ceb-4f97-9763-143fb019fd35'),
  ('bbbbbbbb-0000-4000-8000-0000000000a3', 'aaaaaaaa-0000-4000-8000-00000000000a', '共有資料', 'document', 'addf09a3-8ceb-4f97-9763-143fb019fd35'),
  ('bbbbbbbb-0000-4000-8000-0000000000b1', 'aaaaaaaa-0000-4000-8000-00000000000b', '現場写真', 'photo', 'addf09a3-8ceb-4f97-9763-143fb019fd35'),
  ('bbbbbbbb-0000-4000-8000-0000000000b2', 'aaaaaaaa-0000-4000-8000-00000000000b', '図面', 'drawing', 'addf09a3-8ceb-4f97-9763-143fb019fd35'),
  ('bbbbbbbb-0000-4000-8000-0000000000b3', 'aaaaaaaa-0000-4000-8000-00000000000b', '共有資料', 'document', 'addf09a3-8ceb-4f97-9763-143fb019fd35'),
  ('bbbbbbbb-0000-4000-8000-0000000000c1', 'aaaaaaaa-0000-4000-8000-00000000000c', '現場写真', 'photo', 'addf09a3-8ceb-4f97-9763-143fb019fd35'),
  ('bbbbbbbb-0000-4000-8000-0000000000c2', 'aaaaaaaa-0000-4000-8000-00000000000c', '図面', 'drawing', 'addf09a3-8ceb-4f97-9763-143fb019fd35'),
  ('bbbbbbbb-0000-4000-8000-0000000000c3', 'aaaaaaaa-0000-4000-8000-00000000000c', '共有資料', 'document', 'addf09a3-8ceb-4f97-9763-143fb019fd35')
ON CONFLICT (project_id, parent_id, name) DO NOTHING;

INSERT INTO public.media_assets (id, project_id, folder_id, storage_path, file_name, mime_type, byte_size, capture_at, captured_by, upload_status, uploaded_at) VALUES
  ('cccccccc-0000-4000-8000-0000000000a1', 'aaaaaaaa-0000-4000-8000-00000000000a', 'bbbbbbbb-0000-4000-8000-0000000000a1', 'aaaaaaaa-0000-4000-8000-00000000000a/addf09a3-8ceb-4f97-9763-143fb019fd35/cccccccc-0000-4000-8000-0000000000a1/sample-photo-a1.jpg', 'サンプル写真A1.jpg', 'image/jpeg', 204800, '2026-12-20T09:00:00+09:00', 'addf09a3-8ceb-4f97-9763-143fb019fd35', 'complete', '2026-12-20T09:05:00+09:00'),
  ('cccccccc-0000-4000-8000-0000000000a2', 'aaaaaaaa-0000-4000-8000-00000000000a', 'bbbbbbbb-0000-4000-8000-0000000000a1', 'aaaaaaaa-0000-4000-8000-00000000000a/addf09a3-8ceb-4f97-9763-143fb019fd35/cccccccc-0000-4000-8000-0000000000a2/sample-photo-a2.jpg', 'サンプル写真A2.jpg', 'image/jpeg', 185344, '2026-12-21T14:30:00+09:00', 'addf09a3-8ceb-4f97-9763-143fb019fd35', 'complete', '2026-12-21T14:35:00+09:00'),
  ('cccccccc-0000-4000-8000-0000000000a3', 'aaaaaaaa-0000-4000-8000-00000000000a', 'bbbbbbbb-0000-4000-8000-0000000000a2', 'aaaaaaaa-0000-4000-8000-00000000000a/addf09a3-8ceb-4f97-9763-143fb019fd35/cccccccc-0000-4000-8000-0000000000a3/sample-drawing-a1.pdf', 'サンプル図面A1.pdf', 'application/pdf', 512000, '2026-12-19T10:00:00+09:00', 'addf09a3-8ceb-4f97-9763-143fb019fd35', 'complete', '2026-12-19T10:05:00+09:00'),
  ('cccccccc-0000-4000-8000-0000000000b1', 'aaaaaaaa-0000-4000-8000-00000000000b', 'bbbbbbbb-0000-4000-8000-0000000000b1', 'aaaaaaaa-0000-4000-8000-00000000000b/addf09a3-8ceb-4f97-9763-143fb019fd35/cccccccc-0000-4000-8000-0000000000b1/sample-photo-b1.jpg', 'サンプル写真B1.jpg', 'image/jpeg', 199680, '2026-12-22T08:45:00+09:00', 'addf09a3-8ceb-4f97-9763-143fb019fd35', 'complete', '2026-12-22T08:50:00+09:00'),
  ('cccccccc-0000-4000-8000-0000000000b2', 'aaaaaaaa-0000-4000-8000-00000000000b', 'bbbbbbbb-0000-4000-8000-0000000000b1', 'aaaaaaaa-0000-4000-8000-00000000000b/addf09a3-8ceb-4f97-9763-143fb019fd35/cccccccc-0000-4000-8000-0000000000b2/sample-photo-b2.jpg', 'サンプル写真B2.jpg', 'image/jpeg', 220160, '2026-12-22T11:20:00+09:00', 'addf09a3-8ceb-4f97-9763-143fb019fd35', 'complete', '2026-12-22T11:25:00+09:00'),
  ('cccccccc-0000-4000-8000-0000000000b3', 'aaaaaaaa-0000-4000-8000-00000000000b', 'bbbbbbbb-0000-4000-8000-0000000000b2', 'aaaaaaaa-0000-4000-8000-00000000000b/addf09a3-8ceb-4f97-9763-143fb019fd35/cccccccc-0000-4000-8000-0000000000b3/sample-drawing-b1.pdf', 'サンプル図面B1.pdf', 'application/pdf', 498688, '2026-12-18T15:00:00+09:00', 'addf09a3-8ceb-4f97-9763-143fb019fd35', 'complete', '2026-12-18T15:05:00+09:00'),
  ('cccccccc-0000-4000-8000-0000000000c1', 'aaaaaaaa-0000-4000-8000-00000000000c', 'bbbbbbbb-0000-4000-8000-0000000000c1', 'aaaaaaaa-0000-4000-8000-00000000000c/addf09a3-8ceb-4f97-9763-143fb019fd35/cccccccc-0000-4000-8000-0000000000c1/sample-photo-c1.jpg', 'サンプル写真C1.jpg', 'image/jpeg', 176128, '2026-12-23T16:10:00+09:00', 'addf09a3-8ceb-4f97-9763-143fb019fd35', 'complete', '2026-12-23T16:15:00+09:00'),
  ('cccccccc-0000-4000-8000-0000000000c2', 'aaaaaaaa-0000-4000-8000-00000000000c', 'bbbbbbbb-0000-4000-8000-0000000000c1', 'aaaaaaaa-0000-4000-8000-00000000000c/addf09a3-8ceb-4f97-9763-143fb019fd35/cccccccc-0000-4000-8000-0000000000c2/sample-photo-c2.jpg', 'サンプル写真C2.jpg', 'image/jpeg', 232960, '2026-12-23T17:40:00+09:00', 'addf09a3-8ceb-4f97-9763-143fb019fd35', 'complete', '2026-12-23T17:45:00+09:00'),
  ('cccccccc-0000-4000-8000-0000000000c3', 'aaaaaaaa-0000-4000-8000-00000000000c', 'bbbbbbbb-0000-4000-8000-0000000000c2', 'aaaaaaaa-0000-4000-8000-00000000000c/addf09a3-8ceb-4f97-9763-143fb019fd35/cccccccc-0000-4000-8000-0000000000c3/sample-drawing-c1.pdf', 'サンプル図面C1.pdf', 'application/pdf', 525312, '2026-12-17T09:30:00+09:00', 'addf09a3-8ceb-4f97-9763-143fb019fd35', 'complete', '2026-12-17T09:35:00+09:00')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.project_artifacts (id, org_id, project_id, type, title, body, status, created_by) VALUES
  ('dddddddd-0000-4000-8000-00000000000a', '11111111-1111-4111-8111-111111111111', 'aaaaaaaa-0000-4000-8000-00000000000a', 'notice', 'テスト現場Aからのお知らせ', 'これはサンプルの連絡データです。現場Aの作業開始時刻が朝8時に変わりました。', 'open', 'addf09a3-8ceb-4f97-9763-143fb019fd35'),
  ('dddddddd-0000-4000-8000-00000000000b', '11111111-1111-4111-8111-111111111111', 'aaaaaaaa-0000-4000-8000-00000000000b', 'notice', 'テスト現場Bからのお知らせ', 'これはサンプルの連絡データです。搬入は北側ゲートからお願いします。', 'open', 'addf09a3-8ceb-4f97-9763-143fb019fd35'),
  ('dddddddd-0000-4000-8000-00000000000c', '22222222-2222-4222-8222-222222222222', 'aaaaaaaa-0000-4000-8000-00000000000c', 'notice', 'テスト現場Cからのお知らせ', 'これはサンプルの連絡データです。着工前の事前協議の日程を後日お知らせします。', 'open', 'addf09a3-8ceb-4f97-9763-143fb019fd35')
ON CONFLICT (project_id, type, title) DO NOTHING;

INSERT INTO public.artifact_attachments (id, artifact_id, media_asset_id) VALUES
  ('eeeeeeee-0000-4000-8000-000000000001', 'dddddddd-0000-4000-8000-00000000000a', 'cccccccc-0000-4000-8000-0000000000a3')
ON CONFLICT (artifact_id, media_asset_id) DO NOTHING;
