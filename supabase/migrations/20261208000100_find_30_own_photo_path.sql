-- The existing owner-only reports SELECT policy also applies to this column.
-- Other students receive visible paths through findit_catalog.
grant select (photo_path) on public.reports to authenticated;
