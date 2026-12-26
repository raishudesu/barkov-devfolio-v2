ALTER TABLE gallery ADD COLUMN sort_order integer NOT NULL DEFAULT 0;

-- Set initial sort order based on created_at descending (existing display order)
UPDATE gallery SET sort_order = sub.row_num
FROM (
  SELECT id, ROW_NUMBER() OVER (ORDER BY created_at DESC) - 1 AS row_num
  FROM gallery
) sub
WHERE gallery.id = sub.id;
