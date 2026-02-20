-- ============================================================
-- STARTUP MEDIA: Images + Investor access to pitch deck/images
-- ============================================================

-- Allow PowerPoint in pitch-decks bucket
UPDATE storage.buckets
SET allowed_mime_types = ARRAY['application/pdf', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation', 'image/png', 'image/jpeg']
WHERE id = 'pitch-decks';

-- Add images column to startups (stores storage paths)
ALTER TABLE public.startups
ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT '{}';

-- Helper: investor can view startup media if public OR has expressed interest
CREATE OR REPLACE FUNCTION public.investor_can_view_startup_media(
  startup_id_text TEXT,
  investor_uuid UUID
)
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.startups s
    WHERE s.id::text = startup_id_text
    AND (
      s.visibility = 'public'
      OR EXISTS (
        SELECT 1 FROM public.interests i
        WHERE i.startup_id::text = startup_id_text AND i.investor_id = investor_uuid
      )
    )
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Storage RLS: Investors can read pitch decks/images for public startups
CREATE POLICY "Investors can read public startup media"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'pitch-decks'
    AND public.is_investor(auth.uid())
    AND public.investor_can_view_startup_media((storage.foldername(name))[1], auth.uid())
  );
