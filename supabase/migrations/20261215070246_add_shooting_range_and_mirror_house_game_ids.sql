-- Allow the two currently shipped primary games to persist game records.
-- No rows are rewritten or deleted. Existing game IDs and category boundaries remain intact.

ALTER TABLE public.sd_game_records
  DROP CONSTRAINT IF EXISTS sd_game_category_matches;

ALTER TABLE public.sd_game_records
  DROP CONSTRAINT IF EXISTS sd_game_records_game_id_check;

ALTER TABLE public.sd_game_records
  ADD CONSTRAINT sd_game_records_game_id_check
  CHECK (
    game_id IN (
      'moon',
      'cipher',
      'orbit',
      'shooting-range',
      'mirror-house',
      'constellation',
      'maze',
      'child-connect',
      'child-memory'
    )
  );

ALTER TABLE public.sd_game_records
  ADD CONSTRAINT sd_game_category_matches
  CHECK (
    (category = 'adult' AND game_id IN (
      'moon',
      'cipher',
      'orbit',
      'shooting-range',
      'mirror-house'
    ))
    OR
    (category = 'kids' AND game_id IN (
      'constellation',
      'maze',
      'child-connect',
      'child-memory'
    ))
  );
