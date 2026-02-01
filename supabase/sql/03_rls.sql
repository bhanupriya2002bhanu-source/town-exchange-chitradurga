alter table public.profiles enable row level security;
alter table public.listings enable row level security;
alter table public.properties enable row level security;
alter table public.farm_posts enable row level security;

create policy "profiles_select_own" on public.profiles
for select using (auth.uid() = id);

create policy "profiles_update_own" on public.profiles
for update using (auth.uid() = id);

create policy "listings_select_approved_or_own" on public.listings
for select using (status='approved' or auth.uid()=user_id);

create policy "listings_insert_own" on public.listings
for insert with check (auth.uid()=user_id);

create policy "listings_update_own" on public.listings
for update using (auth.uid()=user_id);

create policy "listings_delete_own" on public.listings
for delete using (auth.uid()=user_id);

create policy "properties_select_approved_or_own" on public.properties
for select using (status='approved' or auth.uid()=user_id);

create policy "properties_insert_own" on public.properties
for insert with check (auth.uid()=user_id);

create policy "properties_update_own" on public.properties
for update using (auth.uid()=user_id);

create policy "properties_delete_own" on public.properties
for delete using (auth.uid()=user_id);

create policy "farm_select_approved_or_own" on public.farm_posts
for select using (status='approved' or auth.uid()=user_id);

create policy "farm_insert_own" on public.farm_posts
for insert with check (auth.uid()=user_id);

create policy "farm_update_own" on public.farm_posts
for update using (auth.uid()=user_id);

create policy "farm_delete_own" on public.farm_posts
for delete using (auth.uid()=user_id);
