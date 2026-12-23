-- Cole tudo isto no "SQL Editor" do Supabase e execute.
create table obras (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('quadro','papel')),
  nome text not null,
  tamanho text not null,
  tecnica text not null,
  tags text[] not null default '{}',
  preco numeric(10,2) not null,
  envio text not null check (envio in ('P','M','G')),
  foto text,
  vendido boolean not null default false,
  criado_em timestamptz not null default now()
);
alter table obras enable row level security;
-- qualquer visitante pode ver as obras
create policy "ver obras" on obras for select using (true);
-- só quem fez login (a Rebeca) pode criar, editar e apagar
create policy "criar obras" on obras for insert to authenticated with check (true);
create policy "editar obras" on obras for update to authenticated using (true) with check (true);
create policy "apagar obras" on obras for delete to authenticated using (true);

-- pasta pública de fotos
insert into storage.buckets (id, name, public) values ('fotos', 'fotos', true);
create policy "ver fotos" on storage.objects for select using (bucket_id = 'fotos');
create policy "enviar fotos" on storage.objects for insert to authenticated with check (bucket_id = 'fotos');
create policy "apagar fotos" on storage.objects for delete to authenticated using (bucket_id = 'fotos');
