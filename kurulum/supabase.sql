-- Kongre giriş kaydı: Supabase kurulumu
-- Supabase projesinde SQL Editor'e yapıştırıp bir kez çalıştırın.
-- Bölge olarak Avrupa (ör. Frankfurt) seçin.
--
-- Bu tabloda yalnız kayıt kodu, saat, oturum ve masa adı bulunur.
-- Ad, kurum, e-posta ve telefon buraya gelmez, yalnız organizatörün laptopunda durur.

create table if not exists public.okutmalar (
  id      bigint generated always as identity primary key,
  uid     text not null unique,                 -- her okutmanın tekil kimliği, iki kez gelirse yok sayılır
  kod     text not null,                        -- kayıt kodu, ör. YK0003
  zaman   timestamptz not null,                 -- okutulduğu an (telefonun saati)
  oturum  text not null,                        -- sabah, ogle
  masa    text,                                 -- Masa 1, Panel, Yerinde kayıt
  alindi  timestamptz not null default now()    -- sunucuya ulaştığı an
);

alter table public.okutmalar enable row level security;

-- Yeni projelerde tablolar adres üzerinden kendiliğinden açılmıyor: yalnız okuma ve ekleme izni verilir.
revoke all on public.okutmalar from anon, authenticated;
grant select, insert on public.okutmalar to anon;

-- Telefonlar ve panel anon anahtarıyla okur ve yazar. Güncelleme ve silme kapalı:
-- bir okutma yazıldıktan sonra değiştirilemez, geri alma panelde yapılır.
drop policy if exists "okutma okunur" on public.okutmalar;
create policy "okutma okunur" on public.okutmalar
  for select to anon using (true);

drop policy if exists "okutma yazilir" on public.okutmalar;
create policy "okutma yazilir" on public.okutmalar
  for insert to anon
  with check (char_length(kod) between 1 and 19 and char_length(uid) between 1 and 63 and oturum in ('sabah', 'ogle'));

-- Etkinlikten sonra, Excel teslim edildikten sonra:
--   drop table public.okutmalar;
-- ya da projenin tamamı Supabase panelinden silinir (Settings > General > Delete project).
