-- ============================================================
-- STORAGE BUCKET FOR PITCH DECKS
-- Private bucket: signed URLs for private decks
-- ============================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'pitch-decks',
  'pitch-decks',
  false,
  10485760, -- 10MB
  ARRAY['application/pdf', 'image/png', 'image/jpeg']
)
ON CONFLICT (id) DO NOTHING;

-- Storage RLS: Only founders can upload to their startup folder
-- Path format: {startup_id}/{filename}
CREATE POLICY "Founders can upload pitch decks for own startups"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'pitch-decks'
    AND public.is_founder(auth.uid())
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM public.startups WHERE founder_id = auth.uid()
    )
  );

-- Storage RLS: Founders can read own startup decks; investors/community read public only via signed URL
CREATE POLICY "Founders can read own startup pitch decks"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'pitch-decks'
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM public.startups WHERE founder_id = auth.uid()
    )
  );

CREATE POLICY "Admins can read all pitch decks"
  ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'pitch-decks' AND public.is_admin(auth.uid()));

-- Storage RLS: Founders can update/delete own startup decks
CREATE POLICY "Founders can update own pitch decks"
  ON storage.objects FOR UPDATE TO authenticated
  USING (
    bucket_id = 'pitch-decks'
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM public.startups WHERE founder_id = auth.uid()
    )
  );

CREATE POLICY "Founders can delete own pitch decks"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'pitch-decks'
    AND (storage.foldername(name))[1] IN (
      SELECT id::text FROM public.startups WHERE founder_id = auth.uid()
    )
  );

-- ============================================================
-- AUTH TRIGGER: Create users row on signup
-- ============================================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'full_name',
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, users.full_name),
    avatar_url = COALESCE(EXCLUDED.avatar_url, users.avatar_url);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger on auth.users insert
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();
