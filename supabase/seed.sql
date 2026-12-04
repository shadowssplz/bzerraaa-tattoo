-- Linha única de ajustes com os dados que já sabemos do Lucas
insert into public.settings (id, instagram, cidade) values (1, 'bzrraa_', 'Fortaleza-CE')
on conflict (id) do nothing;
