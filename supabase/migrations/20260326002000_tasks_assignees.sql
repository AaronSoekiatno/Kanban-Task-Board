-- Task assignees via user-scoped tags (e.g. "Bob", "@Aaron")

CREATE TABLE public.assignee_tags (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  name text NOT NULL,
  name_normalized text GENERATED ALWAYS AS (lower(name)) STORED,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Avoid duplicate tags for the same user (case-insensitive).
CREATE UNIQUE INDEX assignee_tags_user_id_name_normalized_key
  ON public.assignee_tags (user_id, name_normalized);

ALTER TABLE public.assignee_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "assignee_tags_select_own"
  ON public.assignee_tags
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "assignee_tags_insert_own"
  ON public.assignee_tags
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "assignee_tags_update_own"
  ON public.assignee_tags
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "assignee_tags_delete_own"
  ON public.assignee_tags
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Add assignee reference to tasks.
ALTER TABLE public.tasks
  ADD COLUMN assignee_tag_id uuid
  REFERENCES public.assignee_tags (id)
  ON DELETE SET NULL;

CREATE INDEX tasks_assignee_tag_id_idx ON public.tasks (assignee_tag_id);

