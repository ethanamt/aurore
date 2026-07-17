-- Run this separately in your Supabase SQL Editor
alter table profiles add column if not exists last_location text;

do $$
begin
  if not exists (
    select 1 from pg_policies where policyname = 'chacun peut modifier son profil'
  ) then
    create policy "chacun peut modifier son profil"
      on profiles for update
      using (auth.uid() = id);
  end if;
end;
$$;
