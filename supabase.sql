-- Leaderboard database notes. The game needs no changes to run.

-- Row level security is on, with one policy to read and one to insert
-- (name 1-10 characters, score 0-100000). Visitors may insert only name and score.
-- To review the policies:
select policyname, cmd, qual, with_check from pg_policies where schemaname = 'public' and tablename = 'scores';

-- An empty "daily" column was added for a daily challenge that has since been removed.
-- Nothing uses it. To drop it:
-- alter table public.scores drop column daily;
